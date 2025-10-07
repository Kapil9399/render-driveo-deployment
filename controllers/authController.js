import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { sendOTP } from "../utils/sendOTP.js";

const otpStore = {}; // temp store

//  SIGNUP
export const signup = async (req, res) => {
  const { name, email, phone, role } = req.body;
  try {
    const existing = await User.findOne({ phone });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const user = await User.create({ name, email, phone, role });
    res.status(201).json({ message: "Signup successful", user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// REQUEST OTP
export const requestOtp = async (req, res) => {
  const { phone } = req.body;
  const user = await User.findOne({ phone });
  if (!user) return res.status(404).json({ message: "User not found" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  console.log(otp);
  otpStore[otp] = phone;;

  const sent = await sendOTP(phone, otp);
  if (!sent) return res.status(500).json({ message: "Failed to send OTP" });

  res.json({ success: true, message: "OTP sent to your mobile" });
  
};

// VERIFY OTP → LOGIN
export const verifyOtp = async (req, res) => {
  const { otp } = req.body;

  const phone = otpStore[otp];
  
     if (!phone) return res.status(400).json({ message: "Invalid or expired OTP" });

     const user = await User.findOne({ phone });
     if (!user) return res.status(404).json({ message: "User not found" });
    
    // Generate JWT
    const token = jwt.sign(
      { id: user._id, phone: user.phone, role: user.role },
      process.env.JWT_SECRET,
       { expiresIn: process.env.JWT_EXPIRE || "1d" }
    );

    //  Set JWT in HttpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // https only in prod
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    // Remove used OTP
    delete otpStore[phone];

     return res.json({
      success: true,
      message: "Login successful",
      token,
      user: { name: user.name, email: user.email, phone: user.phone },
    });
   
  
};


// Logout function
export const logout = (req, res) => {
  // Cookie remove karna
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  res.json({ success: true, message: "Logged out successfully" });
};



