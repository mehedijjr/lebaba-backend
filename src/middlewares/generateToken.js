import User from "../users/user.model.js";
import jwt from "jsonwebtoken";

const generateToken = async (userId) => {
  const JWT_SECRET = process.env.JWT_SECRET_KEY;

  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET_KEY is missing in environment variables");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found!");
  }

  const token = jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  return token;
};

export default generateToken;
