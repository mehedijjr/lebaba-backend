import generateToken from "../middlewares/generateToken.js";
import { errorResponse, successResponse } from "../utils/responseHandler.js";
import User from "./user.model.js";
import bcrypt from "bcrypt";

// register user controller
export const userRegister = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate fields
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    // Hash password
    const hashPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      username,
      email,
      password: hashPassword,
    });

    await user.save();

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// login user controller
export const userLoggedIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password firld are required!",
      });
    }

    // Find user
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    // Check user
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    // match password
    const matchPassword = await bcrypt.compare(password, user.password);
    if (!matchPassword) {
      return res.status(401).json({
        message: "Invalid password!",
      });
    }

    // jwt token use
    const token = await generateToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
    });

    // Success response
    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        token: token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error!",
    });
  }
};

// logout user controller
export const userLogout = async (_req, res) => {
  try {
    res.clearCookie("token");
    successResponse(res, 200, "Logged Out successful");
  } catch (error) {
    console.log("Error logout: ", error);
    errorResponse(res, 500, "Logout failed!", error);
  }
};

// getAllUsers controller
export const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find({}, "email role").sort();
    successResponse(res, 200, "All users fetch successful", users);
  } catch (error) {
    console.log("Error to get all users: ", error);
    errorResponse(res, 500, "Failed to fetch all users!", error);
  }
};

// deleteUser controller
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id).select("_id username email");

    if (!user) {
      return errorResponse(res, 404, "User not found!");
    }

    successResponse(res, 200, "User deleted Successful", user);
  } catch (error) {
    errorResponse(res, 500, "Failed to delete user", error);
  }
};

// updateUserRole controller
export const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};

  if (!role) {
    return errorResponse(res, 400, "Role is required!");
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true },
    );

    if (!updatedUser) {
      return errorResponse(res, 404, "User not found!");
    }

    successResponse(res, 200, "User updated successfully", {
      id: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } catch (error) {
    errorResponse(res, 500, "Failed to update user role!", error);
  }
};
// editUserProfile controller
export const editUserProfile = async (req, res) => {
  const { id } = req.params;

  const { username, profileImage, bio, profession } = req.body;
  try {
    const updateFields = {
      username,
      profileImage,
      bio,
      profession,
    };
    const updateUser = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
    });

    if (!updateUser) {
      return errorResponse(res, 404, "User not found!");
    }

    successResponse(res, 200, "User profile updated successfully", updateUser);
  } catch (error) {
    errorResponse(res, 500, "Failed to update user profile!", error);
  }
};
