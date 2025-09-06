import "dotenv/config";
import nodemailer from "nodemailer";

export async function nodemailerSender(email: string, token: string) {
  const transporter = nodemailer.createTransport({
    service:"gmail",
    auth: { 
      user: process.env.USER_EMAIL!,
      pass: process.env.USER_PASSWORD!,
    },
  });

  const verificationUrl = `http://localhost:3000/api/v1/auth/verify?token=${token}`;

  const info = await transporter.sendMail({
    from: `"Exness Contest" <${process.env.USER_EMAIL!}>`,
    to: email,
    subject: "Exness Contest Verification Link",
    text: `Your verification link is: ${verificationUrl}`,
    html: `<p>The verification link is:</p>
           <a href="${verificationUrl}">${verificationUrl}</a>`,
  });

  console.log("Message sent: %s", info.messageId);
}