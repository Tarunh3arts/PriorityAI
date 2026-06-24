import test from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:4000/api';
const HEALTH_URL = 'http://localhost:4000/health';

// Generate a random email to avoid collision on multiple runs
const testEmail = `test_${Math.floor(Math.random() * 1000000)}@example.com`;
const testPassword = 'Password123';
const testName = 'Test User';
let authToken: string = '';
let testTaskId: string = '';

test('AI Work Command Center Integration Tests', async (t) => {
  // 1. Health check
  await t.test('Backend Health Check', async () => {
    const res = await fetch(HEALTH_URL);
    assert.strictEqual(res.status, 200, 'Health check should return 200');
    const data = await res.json();
    assert.strictEqual(data.status, 'ok', 'Status should be ok');
  });

  // 2. Auth: Register
  await t.test('User Registration', async () => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: testName,
        email: testEmail,
        password: testPassword,
      }),
    });
    assert.strictEqual(res.status, 201, 'Registration should return 201');
    const data = await res.json();
    assert.ok(data.token, 'Response should contain a JWT token');
    assert.ok(data.user, 'Response should contain user info');
    assert.strictEqual(data.user.email, testEmail, 'User email should match');
  });

  // 3. Auth: Login with incorrect password
  await t.test('User Login Failure (Wrong Password)', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'WrongPassword',
      }),
    });
    assert.strictEqual(res.status, 401, 'Wrong password should return 401 Unauthorized');
  });

  // 4. Auth: Login successfully
  await t.test('User Login Success', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });
    assert.strictEqual(res.status, 200, 'Successful login should return 200');
    const data = await res.json();
    assert.ok(data.token, 'Login response should contain a JWT token');
    authToken = data.token;
  });

  // 5. Auth Middleware: Access protected route without token
  await t.test('Protected Route Access Denied Without Token', async () => {
    const res = await fetch(`${BASE_URL}/tasks`);
    assert.strictEqual(res.status, 401, 'Accessing tasks without token should return 401');
  });

  // 6. Auth Middleware: Access protected route with invalid token
  await t.test('Protected Route Access Denied With Invalid Token', async () => {
    const res = await fetch(`${BASE_URL}/tasks`, {
      headers: { 'Authorization': 'Bearer invalid_token_value' },
    });
    assert.strictEqual(res.status, 401, 'Accessing tasks with invalid token should return 401');
  });

  // 7. Integrations: Connect and Sync
  await t.test('Connect Jira Integration', async () => {
    const res = await fetch(`${BASE_URL}/integrations/connect/jira`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
    });
    assert.strictEqual(res.status, 200, 'Connecting Jira should return 200');
    const data = await res.json();
    assert.strictEqual(data.provider, 'jira', 'Connected provider should be Jira');
    assert.strictEqual(data.status, 'active', 'Integration status should be active');
  });

  await t.test('Sync All Connected Services', async () => {
    const res = await fetch(`${BASE_URL}/sync/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
    });
    assert.strictEqual(res.status, 200, 'Sync should return 200');
    const data = await res.json();
    assert.ok(Array.isArray(data), 'Sync should return an array of sync results');
    assert.ok(data.length > 0, 'Jira sync results should be returned');
    const jiraResult = data.find((r: any) => r.provider === 'jira');
    assert.ok(jiraResult, 'Jira sync result should exist');
    assert.ok(jiraResult.created >= 0, 'Synced items count should be a non-negative number');
  });

  // 8. Tasks: Get tasks list
  await t.test('Fetch Tasks List', async () => {
    const res = await fetch(`${BASE_URL}/tasks`, {
      headers: { 'Authorization': `Bearer ${authToken}` },
    });
    assert.strictEqual(res.status, 200, 'Fetching tasks should return 200');
    const tasks = await res.json();
    assert.ok(Array.isArray(tasks), 'Tasks response should be an array');
    assert.ok(tasks.length > 0, 'There should be synced tasks in the list');
  });

  // 9. Tasks: Create manual task and invoke AI priority scoring
  await t.test('Create Task with AI Prioritization', async () => {
    const res = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: 'Critical bug in dashboard chart display',
        description: 'ASAP! The line chart on analytics is throwing a JS error and blocking the weekly demo.',
        due_date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        priority_label: 'high',
      }),
    });
    assert.strictEqual(res.status, 201, 'Task creation should return 201');
    const task = await res.json();
    assert.strictEqual(task.title, 'Critical bug in dashboard chart display', 'Task title should match');
    assert.strictEqual(task.source, 'manual', 'Manual task source should be manual');
    assert.ok(task.ai_score, 'AI score should have been generated');
    assert.ok(task.priority_score > 0, 'Priority score should be computed');
    testTaskId = task.id;
  });

  // 10. Brief: Get Daily Brief
  await t.test('Retrieve Daily Brief Summary', async () => {
    const res = await fetch(`${BASE_URL}/brief/daily`, {
      headers: { 'Authorization': `Bearer ${authToken}` },
    });
    assert.strictEqual(res.status, 200, 'Fetching daily brief should return 200');
    const brief = await res.json();
    assert.ok(brief.greeting, 'Brief should contain a greeting');
    assert.ok(brief.summary, 'Brief should contain an AI-generated summary');
    assert.ok(Array.isArray(brief.top_priorities), 'Brief should contain top priorities list');
  });

  // 11. Tasks: Update status
  await t.test('Update Task Status', async () => {
    const res = await fetch(`${BASE_URL}/tasks/${testTaskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status: 'in_progress' }),
    });
    assert.strictEqual(res.status, 200, 'Updating task status should return 200');
    const task = await res.json();
    assert.strictEqual(task.status, 'in_progress', 'Task status should be updated to in_progress');
  });
});
