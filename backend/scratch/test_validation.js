async function testEndpoint(name, url, method, body, expectedStatus, token = null) {
  console.log(`\n--- Test: ${name} ---`);
  try {
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const options = {
      method: method,
      headers: headers
    };
    if (body) {
      options.body = JSON.stringify(body);
    }
    const res = await fetch(url, options);
    console.log(`Status: ${res.status} (Expected: ${expectedStatus})`);
    const json = await res.json();
    console.log('Response:', JSON.stringify(json, null, 2));
    
    if (res.status === expectedStatus) {
      console.log(`✅ ${name} PASSED`);
      return { ok: true, data: json };
    } else {
      console.error(`❌ ${name} FAILED: Expected status ${expectedStatus}, got ${res.status}`);
      return { ok: false, data: json };
    }
  } catch (error) {
    console.error(`❌ ${name} ERROR:`, error.message);
    return { ok: false, error: error.message };
  }
}

async function runAll() {
  const host = 'http://localhost:5001';
  let overallPassed = true;

  // Test 1: Register with invalid fields (e.g. short password, bad email)
  const t1 = await testEndpoint(
    'Register with bad inputs',
    `${host}/api/auth/register`,
    'POST',
    {
      name: 'A',
      email: 'not-an-email',
      password: '123'
    },
    400
  );
  overallPassed = overallPassed && t1.ok;

  // Test 2: Event endpoint with non-numeric ID
  const t2 = await testEndpoint(
    'Get Event with malformed ID',
    `${host}/api/events/notaninteger`,
    'GET',
    null,
    400
  );
  overallPassed = overallPassed && t2.ok;

  // Test 3: Recommended Events with invalid limit query
  const t3 = await testEndpoint(
    'Get Recommended Events with bad query limit',
    `${host}/api/events/1/recommended?limit=abc`,
    'GET',
    null,
    400
  );
  overallPassed = overallPassed && t3.ok;

  // Register a valid user to obtain a token
  const email = `val_test_${Date.now()}@example.com`;
  const registerResult = await testEndpoint(
    'Register valid user to get token',
    `${host}/api/auth/register`,
    'POST',
    {
      name: 'Test User',
      email: email,
      password: 'securepassword123'
    },
    201
  );
  
  if (registerResult.ok && registerResult.data && registerResult.data.accessToken) {
    const token = registerResult.data.accessToken;

    // Test 4: Topup with negative amount (authenticated)
    const t4 = await testEndpoint(
      'Topup with invalid negative amount (authenticated)',
      `${host}/api/users/topup`,
      'POST',
      {
        amount: -100
      },
      400,
      token
    );
    overallPassed = overallPassed && t4.ok;

    // Test 5: Topup with valid positive amount
    const t5 = await testEndpoint(
      'Topup with valid positive amount (authenticated)',
      `${host}/api/users/topup`,
      'POST',
      {
        amount: 250
      },
      200,
      token
    );
    overallPassed = overallPassed && t5.ok;
  } else {
    console.error('❌ Skipping authenticated tests because registration failed');
    overallPassed = false;
  }

  if (overallPassed) {
    console.log('\n🎉 ALL SCRATCH VALIDATION TESTS PASSED!');
    process.exit(0);
  } else {
    console.error('\n⚠️ SOME TESTS FAILED.');
    process.exit(1);
  }
}

// Wait a bit for the server to spin up
setTimeout(runAll, 1000);
