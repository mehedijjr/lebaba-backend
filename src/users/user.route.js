import express from "express";
import {
  deleteUser,
  editUserProfile,
  getAllUsers,
  updateUserRole,
  userLoggedIn,
  userLogout,
  userRegister,
} from "./user.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.js";

const router = express.Router();

// register route
router.post("/register", userRegister);

// login route
router.post("/login", userLoggedIn);

// logout route
router.post("/logout", userLogout);

// get all users  || (token varify and admin) can see this route
router.get("/users", verifyToken, verifyAdmin, getAllUsers);

// delete user route  || (only admin)
router.delete("/users/:id", verifyToken, verifyAdmin, deleteUser);

// update user role (by admin)
router.put("/users/:id", verifyToken, verifyAdmin, updateUserRole);

// edit user profile (by user)
router.patch("/edit-profile/:id", verifyToken, editUserProfile);

export default router;
