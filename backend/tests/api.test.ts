import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import User from '../src/models/User';
import Project from '../src/models/Project';
import Task from '../src/models/Task';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/taskboard_test';

beforeAll(async () => {
  // Connect to the test database
  await mongoose.connect(TEST_MONGO_URI);
});

beforeEach(async () => {
  // Clear the database collections before each test to have isolation
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});
});

afterAll(async () => {
  // Clean up and disconnect
  await mongoose.connection.db?.dropDatabase();
  await mongoose.disconnect();
});

describe('Task Management API Integration Tests', () => {
  const adminCredentials = {
    name: 'Admin User',
    email: 'admin_test@taskboard.com',
    password: 'password123',
    role: 'admin',
  };

  const memberCredentials = {
    name: 'Member User',
    email: 'member_test@taskboard.com',
    password: 'password123',
    role: 'member',
  };

  // Test 1: User Registration
  test('1. Should register a new user successfully', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(memberCredentials);

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(memberCredentials.email);
    expect(res.body.user.role).toBe('member');
    expect(res.headers['set-cookie']).toBeDefined(); // HttpOnly cookies set!
  });

  // Test 2: Registration Validation Error
  test('2. Should reject registration with invalid email or missing fields', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Invalid User',
        email: 'not-an-email',
        password: '123', // less than 6 chars
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.status).toBe('error');
    expect(res.body.message).toContain('valid email');
  });

  // Test 3: User Login
  test('3. Should authenticate registered user and return cookies', async () => {
    // Pre-create user
    await User.create(adminCredentials);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: adminCredentials.email,
        password: adminCredentials.password,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.user.role).toBe('admin');
    expect(res.headers['set-cookie']).toBeDefined();
  });

  // Test 4: Access Protect Guard
  test('4. Should block unauthorized requests to protected routes', async () => {
    const res = await request(app).get('/api/v1/projects');

    expect(res.statusCode).toBe(401);
    expect(res.body.status).toBe('error');
    expect(res.body.message).toContain('logged in');
  });

  // Test 5: Project Creation & Member Authorization
  test('5. Should allow authenticated user to create a project', async () => {
    // Register and login
    await request(app).post('/api/v1/auth/register').send(adminCredentials);
    
    // Perform login to retrieve cookies
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: adminCredentials.email,
        password: adminCredentials.password,
      });

    const cookies = loginRes.headers['set-cookie'];

    const projectRes = await request(app)
      .post('/api/v1/projects')
      .set('Cookie', cookies)
      .send({
        title: 'Project Phoenix',
        description: 'Testing Phoenix module deployment framework.',
      });

    expect(projectRes.statusCode).toBe(201);
    expect(projectRes.body.status).toBe('success');
    expect(projectRes.body.data.project.title).toBe('Project Phoenix');
  });

  // Test 6: Member Restrictions
  test('6. Should prevent members from accessing projects they are not assigned to', async () => {
    // Register & Login Owner
    await request(app).post('/api/v1/auth/register').send(adminCredentials);
    const ownerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminCredentials.email, password: adminCredentials.password });
    const ownerCookies = ownerLogin.headers['set-cookie'];

    // Create Project by Admin (no members)
    const projectRes = await request(app)
      .post('/api/v1/projects')
      .set('Cookie', ownerCookies)
      .send({
        title: 'Private Mission',
        description: 'Confidential space research tasks.',
      });
    const projectId = projectRes.body.data.project._id;

    // Register & Login Member
    await request(app).post('/api/v1/auth/register').send(memberCredentials);
    const memberLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: memberCredentials.email, password: memberCredentials.password });
    const memberCookies = memberLogin.headers['set-cookie'];

    // Try accessing the private project as the member
    const accessRes = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Cookie', memberCookies);

    expect(accessRes.statusCode).toBe(403);
    expect(accessRes.body.message).toContain('access to this project');
  });
});
