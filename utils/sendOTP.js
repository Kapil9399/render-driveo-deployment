import dotenv from "dotenv";
dotenv.config(); 

import twilio from "twilio";

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export const sendOTP = async (phone, otp) => {
  try {
    console.log("Sending OTP to:", phone);
    const message = await client.messages.create({
      body: `Your OTP code is: ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    });
    console.log("OTP sent successfully", message.sid);
    return true;
  } catch (err) {
    console.error("Error sending OTP", err);
    return false;
  }
};
