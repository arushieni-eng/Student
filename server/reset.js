// Run this ONCE from the server folder:
//   node reset-passwords.js
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

dotenv.config();

const userSchema = new mongoose.Schema({ name:String, email:{ type:String, unique:true }, password:String, role:String });
const User = mongoose.models.User || mongoose.model("User", userSchema);

const users = [
  { name:"Admin",   email:"admin@gmail.com",   password:"admin123",   role:"admin"   },
  { name:"Teacher", email:"teacher@gmail.com", password:"teacher123", role:"teacher" },
  { name:"Student", email:"student@gmail.com", password:"student123", role:"student" },
];

await mongoose.connect(process.env.MONGO_URI);
console.log("✅ Connected to MongoDB");

for (const u of users) {
  const hashed = await bcrypt.hash(u.password, 10);
  const result = await User.findOneAndUpdate(
    { email: u.email },
    { password: hashed, name: u.name, role: u.role },
    { upsert: true, new: true }
  );
  console.log(`✅ Reset: ${result.email} / ${u.password}`);
}

await mongoose.disconnect();
console.log("Done! Now restart the server and try logging in.");