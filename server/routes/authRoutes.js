import express from "express";
import { register, login, getMe, updateProfile, changePassword, getAllUsers, deleteUser } from "../controllers/authController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login",            login);
router.post("/register",         protect, register);   // now requires auth so we know if admin created
router.get("/me",                protect, getMe);
router.put("/profile",           protect, updateProfile);
router.put("/change-password",   protect, changePassword);
router.get("/users",             protect, adminOnly, getAllUsers);
router.delete("/users/:id",      protect, adminOnly, deleteUser);

export default router;