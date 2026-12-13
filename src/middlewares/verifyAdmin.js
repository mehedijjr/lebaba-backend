import { errorResponse } from "../utils/responseHandler.js";

export const verifyAdmin = (req, res, next) => {
  if (req.role !== "admin") {
    return errorResponse(res, 403, "Access denied!");
  }

  next();
};
