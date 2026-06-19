const http = require('http');
const app = require('./src/app');

const PORT = 3001;
let server;

// Helper to make HTTP requests
const makeRequest = (method, path, body = null) => {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (body) {
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsedData = data ? JSON.parse(data) : null;
          resolve({ statusCode: res.statusCode, body: parsedData });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(postData);
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('--- Starting API Tests ---');
  let createdUserId = null;

  try {
    // 1. Get All Users (Initially empty)
    console.log('1. Testing GET /api/users (initial)...');
    const res1 = await makeRequest('GET', '/api/users');
    console.log(`Status: ${res1.statusCode}`);
    console.log('Body:', res1.body);
    if (res1.statusCode !== 200 || !Array.isArray(res1.body) || res1.body.length !== 0) {
      throw new Error('Initial GET users test failed');
    }

    // 2. Create User
    console.log('\n2. Testing POST /api/users (valid)...');
    const newUser = { name: 'Alice Smith', email: 'alice@example.com', age: 25 };
    const res2 = await makeRequest('POST', '/api/users', newUser);
    console.log(`Status: ${res2.statusCode}`);
    console.log('Body:', res2.body);
    if (res2.statusCode !== 201 || !res2.body.id || res2.body.name !== 'Alice Smith') {
      throw new Error('Create user test failed');
    }
    createdUserId = res2.body.id;

    // 3. Create User - Validation failures
    console.log('\n3. Testing POST /api/users (invalid email)...');
    const res3 = await makeRequest('POST', '/api/users', { name: 'Bob', email: 'not-an-email', age: 30 });
    console.log(`Status: ${res3.statusCode}`);
    console.log('Body:', res3.body);
    if (res3.statusCode !== 400 || !res3.body.error.details.includes('A valid email address is required')) {
      throw new Error('Validation for email format failed to reject properly');
    }

    console.log('\n4. Testing POST /api/users (invalid age)...');
    const res4 = await makeRequest('POST', '/api/users', { name: 'Bob', email: 'bob@example.com', age: -5 });
    console.log(`Status: ${res4.statusCode}`);
    console.log('Body:', res4.body);
    if (res4.statusCode !== 400 || !res4.body.error.details.includes('Age must be a positive number')) {
      throw new Error('Validation for negative age failed to reject properly');
    }

    // 4. Get User by ID
    console.log(`\n5. Testing GET /api/users/${createdUserId}...`);
    const res5 = await makeRequest('GET', `/api/users/${createdUserId}`);
    console.log(`Status: ${res5.statusCode}`);
    console.log('Body:', res5.body);
    if (res5.statusCode !== 200 || res5.body.id !== createdUserId) {
      throw new Error('Get user by ID failed');
    }

    // 5. Update User
    console.log(`\n6. Testing PUT /api/users/${createdUserId}...`);
    const updatedPayload = { name: 'Alice Jones', email: 'alice.jones@example.com', age: 26 };
    const res6 = await makeRequest('PUT', `/api/users/${createdUserId}`, updatedPayload);
    console.log(`Status: ${res6.statusCode}`);
    console.log('Body:', res6.body);
    if (res6.statusCode !== 200 || res6.body.name !== 'Alice Jones' || res6.body.email !== 'alice.jones@example.com' || res6.body.age !== 26) {
      throw new Error('Update user failed');
    }

    // 6. Delete User
    console.log(`\n7. Testing DELETE /api/users/${createdUserId}...`);
    const res7 = await makeRequest('DELETE', `/api/users/${createdUserId}`);
    console.log(`Status: ${res7.statusCode}`);
    console.log('Body:', res7.body);
    if (res7.statusCode !== 200 || res7.body.success !== true) {
      throw new Error('Delete user failed');
    }

    // 7. Get User by ID (should be 404 now)
    console.log(`\n8. Testing GET /api/users/${createdUserId} (after delete)...`);
    const res8 = await makeRequest('GET', `/api/users/${createdUserId}`);
    console.log(`Status: ${res8.statusCode}`);
    console.log('Body:', res8.body);
    if (res8.statusCode !== 404) {
      throw new Error('Get user after delete should return 404');
    }

    console.log('\n--- All API Tests Passed Successfully! ---');
    server.close(() => process.exit(0));
  } catch (error) {
    console.error('\nTest Failed:', error.message);
    if (server) {
      server.close(() => process.exit(1));
    } else {
      process.exit(1);
    }
  }
};

// Start temporary test server
server = app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
  runTests();
});
