import express from "express";
import {
  signup,
  requestOtp,
  verifyOtp,
  logout,
} from "../controllers/authController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";


const router = express.Router();

router.post("/signup", signup);
router.post("/request-otp", requestOtp);
router.post("/verify-otp", verifyOtp);
router.post("/logout", logout);


router.get("/profile", verifyToken, (req, res) => {
  res.json({ message: "Access granted", user: req.user });
});
export default router;
