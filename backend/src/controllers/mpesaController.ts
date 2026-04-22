import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import * as mpesaModel from '../models/mpesaModel.js';
import * as userModel from '../models/userModel.js';
import db from '../config/db.js';

// Configuration
const CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY || 'YOUR_CONSUMER_KEY';
const CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET || 'YOUR_CONSUMER_SECRET';
const BUSINESS_CODE = process.env.MPESA_BUSINESS_CODE || '174379'; // Sandbox Till Number
const PASSKEY = process.env.MPESA_PASSKEY || 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919';
const CALLBACK_URL = process.env.MPESA_CALLBACK_URL || 'https://your-public-domain.com/api/mpesa/callback';

const AUTH_URL = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
const STK_PUSH_URL = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest';

// Token Caching
let cachedAccessToken: string | null = null;
let tokenExpiryTime: number = 0;

const getAccessToken = async (): Promise<string> => {
  if (cachedAccessToken && Date.now() < tokenExpiryTime) {
    return cachedAccessToken;
  }

  const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64');
  try {
    const response = await axios.get(AUTH_URL, {
      headers: {
        Authorization: `Basic ${auth}`,
      },
      timeout: 10000,
    });

    cachedAccessToken = response.data.access_token;
    // Cache until 5 minutes before expiry (expiry is usually 3599 seconds)
    tokenExpiryTime = Date.now() + (parseInt(response.data.expires_in) - 300) * 1000;
    
    return cachedAccessToken as string;
  } catch (error) {
    console.error('Failed to get M-Pesa access token:', error);
    throw new Error('Authentication with M-Pesa failed');
  }
};

export const initiateSTKPush = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // @ts-ignore (Assuming authMiddleware adds user to req)
    const userId = req.user?.userId;
    const { amount, phoneNumber } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!amount || !phoneNumber) {
      return res.status(400).json({ error: 'Amount and phone number are required' });
    }

    // Format phone number to 254... if necessary
    let formattedPhone = phoneNumber.trim();
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1);
    } else if (formattedPhone.startsWith('+')) {
      formattedPhone = formattedPhone.substring(1);
    }

    const token = await getAccessToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
    const password = Buffer.from(`${BUSINESS_CODE}${PASSKEY}${timestamp}`).toString('base64');

    const payload = {
      BusinessShortCode: BUSINESS_CODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount.toString(),
      PartyA: formattedPhone,
      PartyB: BUSINESS_CODE,
      PhoneNumber: formattedPhone,
      CallBackURL: CALLBACK_URL,
      AccountReference: `TopUp_User_${userId}`,
      TransactionDesc: `Wallet TopUp for User ${userId}`,
    };

    const response = await axios.post(STK_PUSH_URL, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    const { CheckoutRequestID } = response.data;

    // Save pending transaction to DB
    await mpesaModel.createTransaction({
      user_id: userId,
      amount: parseFloat(amount),
      phone_number: formattedPhone,
      checkout_request_id: CheckoutRequestID,
    });

    res.status(200).json({
      message: 'STK Push initiated successfully. Please check your phone to enter your PIN.',
      checkoutRequestId: CheckoutRequestID,
    });
  } catch (error: any) {
    console.error('STK Push Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to initiate M-Pesa payment' });
  }
};

export const mpesaCallback = async (req: Request, res: Response) => {
  // 1. Fast Acknowledgement
  res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });

  // 2. Process Webhook Asynchronously
  try {
    const callbackData = req.body;
    const stkCallback = callbackData?.Body?.stkCallback;

    if (!stkCallback) {
      console.warn('Invalid M-Pesa callback format received');
      return;
    }

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc } = stkCallback;
    
    // Check if we already processed this (Idempotency)
    const existingTx = await mpesaModel.getTransactionByCheckoutRequestId(CheckoutRequestID);
    if (!existingTx) {
      console.warn(`Received callback for unknown CheckoutRequestID: ${CheckoutRequestID}`);
      return;
    }

    if (existingTx.status !== 'pending') {
      console.warn(`CheckoutRequestID ${CheckoutRequestID} already processed with status: ${existingTx.status}`);
      return;
    }

    if (ResultCode === 0) {
      // Payment Successful
      let amount = 0;
      let receiptNumber = '';

      const items = stkCallback.CallbackMetadata?.Item || [];
      for (const item of items) {
        if (item.Name === 'Amount') amount = item.Value;
        if (item.Name === 'MpesaReceiptNumber') receiptNumber = item.Value;
      }

      console.log(`✅ PAYMENT SUCCESSFUL! Receipt: ${receiptNumber}, Amount: ${amount}, CheckoutRequestID: ${CheckoutRequestID}`);

      // Transaction to update status and add to user balance
      const client = await db.pool.connect();
      try {
        await client.query('BEGIN');
        
        // Update transaction status
        await client.query(
          `UPDATE mpesa_transactions SET status = 'completed', merchant_request_id = $1, updated_at = CURRENT_TIMESTAMP WHERE checkout_request_id = $2`,
          [MerchantRequestID, CheckoutRequestID]
        );

        // Increment user balance
        await client.query(
          `UPDATE users SET balance = balance + $1 WHERE id = $2`,
          [existingTx.amount, existingTx.user_id]
        );

        await client.query('COMMIT');
      } catch (dbError) {
        await client.query('ROLLBACK');
        console.error('Database error during successful M-Pesa callback processing:', dbError);
      } finally {
        client.release();
      }

    } else {
      // Payment Failed or Cancelled
      console.log(`❌ PAYMENT FAILED! Reason: ${ResultDesc}, CheckoutRequestID: ${CheckoutRequestID}`);
      await mpesaModel.updateTransactionStatus(CheckoutRequestID, 'failed', MerchantRequestID);
    }
  } catch (error) {
    console.error('Error processing M-Pesa callback:', error);
  }
};
