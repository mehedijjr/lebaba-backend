import { errorResponse } from "../utils/responseHandler.js";
import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    const JWT_SECRET = process.env.JWT_SECRET_KEY;

    if (!JWT_SECRET) {
      return errorResponse(res, 500, "JWT Secret is missing");
    }

    const token = req.cookies?.token;

    if (!token) {
      return errorResponse(res, 401, "Unauthorized Access!");
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    req.userId = decoded.userId;
    req.role = decoded.role;

    next();
  } catch (error) {
    return errorResponse(res, 401, "Invalid Token", error.message);
  }
};
