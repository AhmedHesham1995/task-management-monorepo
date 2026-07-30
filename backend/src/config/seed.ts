import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User';
import Project from '../models/Project';
import Task from '../models/Task';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskboard';

const seedDatabase = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGO_URI);

    console.log('Clearing existing database contents...');
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});

    console.log('Creating Admin account...');
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@taskboard.com',
      password: 'password123',
      role: 'admin',
    });

    console.log('Creating Member accounts...');
    const member1 = await User.create({
      name: 'John Member',
      email: 'member1@taskboard.com',
      password: 'password123',
      role: 'member',
    });

    const member2 = await User.create({
      name: 'Jane Member',
      email: 'member2@taskboard.com',
      password: 'password123',
      role: 'member',
    });

    console.log('Creating sample Projects...');
    const project1 = await Project.create({
      title: 'Apollo Launch Initiative',
      description: 'Core project to orchestrate and deploy Apollo spaceship systems.',
      owner: adminUser._id,
      members: [adminUser._id, member1._id, member2._id],
    });

    const project2 = await Project.create({
      title: 'Voyager Probing Project',
      description: 'Deep-space communication software systems maintenance.',
      owner: member1._id,
      members: [member1._id, member2._id],
    });

    console.log('Creating sample Tasks...');
    await Task.create({
      title: 'Fix fuel tank leakage sensors',
      description: 'Examine sensory input telemetry and repair physical fuel lines.',
      status: 'To Do',
      priority: 'high',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      creator: adminUser._id,
      assignee: member1._id,
      project: project1._id,
    });

    await Task.create({
      title: 'Write navigation subsystem specs',
      description: 'Publish documentation for space trajectory calculations.',
      status: 'In Progress',
      priority: 'medium',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      creator: adminUser._id,
      assignee: member2._id,
      project: project1._id,
    });

    await Task.create({
      title: 'Verify antenna alignment calibration',
      description: 'Ensure earth communication dish matches targeted azimuth.',
      status: 'Done',
      priority: 'low',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // yesterday
      creator: member1._id,
      assignee: member1._id,
      project: project1._id,
    });

    await Task.create({
      title: 'Update telemetry dashboard config',
      description: 'Rebuild dashboard visualization panels for primary probe feeds.',
      status: 'To Do',
      priority: 'medium',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      creator: member1._id,
      assignee: member2._id,
      project: project2._id,
    });

    console.log('Database successfully seeded!');
    console.log('\n--- Seed Credentials ---');
    console.log('Admin:   email: admin@taskboard.com   password: password123');
    console.log('Member1: email: member1@taskboard.com password: password123');
    console.log('Member2: email: member2@taskboard.com password: password123');
    console.log('------------------------\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
};

seedDatabase();
