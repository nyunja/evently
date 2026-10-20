
const API_URL = 'http://localhost:5000/api';
const TEST_USER = {
  email: 'tester@evently.com',
  password: 'password123'
};
const EVENT_ID = 226;

async function runTests() {
  console.log('🚀 Starting Automated Booking Verification...');

  try {
    // 0. Login
    console.log('\n--- Step 0: Login ---');
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(TEST_USER)
    });
    const { accessToken } = await loginRes.json() as any;
    if (!accessToken) throw new Error('Login failed');
    console.log('✅ Login successful');

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    };

    // 1. Successful Booking
    console.log('\n--- Test 1: Successful Booking ---');
    const bookingPayload = {
      eventId: EVENT_ID,
      quantity: 1,
      selectedSeats: ['T1'],
      extras: ['Popcorn'],
      totalPrice: 55 // 50 (ticket) + 5 (popcorn)
    };

    const res1 = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(bookingPayload)
    });

    if (res1.status === 201) {
      console.log('✅ Success: Booking created');
    } else {
      const err = await res1.json();
      console.error('❌ Failure:', err);
    }

    // 2. Capacity Limit / Double Booking Seat
    console.log('\n--- Test 2: Double Booking Same Seat (Failure expected) ---');
    const res2 = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(bookingPayload) // Same seat T1
    });

    if (res2.status === 400) {
      const err = await res2.json() as any;
      console.log('✅ Success: Correctly rejected double booking:', err.error);
    } else {
      console.error('❌ Failure: Should have rejected double booking, status:', res2.status);
    }

    // 3. Concurrency Control
    console.log('\n--- Test 3: Concurrency Control (Race Condition) ---');
    console.log('Firing 2 simultaneous requests for seat T3...');
    
    const racePayload = {
      eventId: EVENT_ID,
      quantity: 1,
      selectedSeats: ['T3'],
      extras: [],
      totalPrice: 50
    };

    const [raceRes1, raceRes2] = await Promise.all([
      fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(racePayload)
      }),
      fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(racePayload)
      })
    ]);

    const status1 = raceRes1.status;
    const status2 = raceRes2.status;

    console.log(`Request 1 status: ${status1}`);
    console.log(`Request 2 status: ${status2}`);

    if ((status1 === 201 && status2 === 400) || (status1 === 400 && status2 === 201)) {
      console.log('✅ Success: Atomic transaction prevented race condition. Only one succeeded.');
    } else if (status1 === 201 && status2 === 201) {
      console.error('❌ FAILURE: Race condition occurred! Both bookings succeeded for the same seat.');
    } else {
      console.error('❌ Unexpected result:', { status1, status2 });
    }

    console.log('\n--- Tests Completed ---');

  } catch (error) {
    console.error('💥 Test execution failed:', error);
  }
}

runTests();
