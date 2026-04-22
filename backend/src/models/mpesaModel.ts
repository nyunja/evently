import db from '../config/db.js';

export interface MpesaTransaction {
  id?: number;
  user_id: number;
  amount: number;
  phone_number: string;
  checkout_request_id: string;
  merchant_request_id?: string;
  status?: string;
}

export const createTransaction = async (data: MpesaTransaction) => {
  const result = await db.query(
    `INSERT INTO mpesa_transactions (user_id, amount, phone_number, checkout_request_id, status)
     VALUES ($1, $2, $3, $4, 'pending')
     RETURNING *`,
    [data.user_id, data.amount, data.phone_number, data.checkout_request_id]
  );
  return result.rows[0];
};

export const getTransactionByCheckoutRequestId = async (checkoutRequestId: string) => {
  const result = await db.query(
    'SELECT * FROM mpesa_transactions WHERE checkout_request_id = $1',
    [checkoutRequestId]
  );
  return result.rows[0];
};

export const updateTransactionStatus = async (
  checkoutRequestId: string, 
  status: string, 
  merchantRequestId: string
) => {
  const result = await db.query(
    `UPDATE mpesa_transactions 
     SET status = $1, merchant_request_id = $2, updated_at = CURRENT_TIMESTAMP 
     WHERE checkout_request_id = $3 
     RETURNING *`,
    [status, merchantRequestId, checkoutRequestId]
  );
  return result.rows[0];
};
