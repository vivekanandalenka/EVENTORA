import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOTPEmail = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "EVENTORA OTP Verification",
      html: `
        <h2>EVENTORA Email Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for a limited time.</p>
      `,
    });

    console.log("OTP email sent successfully");
  } catch (error) {
    console.log("Email sending error:", error.message);
    throw error;
  }
};