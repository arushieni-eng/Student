// seed.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const { default: User } = await import('./models/User.js');

// Delete old broken users first
await User.deleteMany({ email: { $in: ['admin@example.com', 'teacher@example.com', 'student@example.com'] }});

// Create fresh with properly hashed passwords
await User.create([
  { name: 'Admin',   email: 'admin@example.com',   password: await bcrypt.hash('admin123', 10),   role: 'admin' },
  { name: 'Teacher', email: 'teacher@example.com', password: await bcrypt.hash('teacher123', 10), role: 'teacher' },
  { name: 'Student', email: 'student@example.com', password: await bcrypt.hash('student123', 10), role: 'student' },
]);

console.log('✅ Users seeded successfully');
await mongoose.disconnect();