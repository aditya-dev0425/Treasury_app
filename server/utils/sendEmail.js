// Sends a 6-digit verification OTP email via Brevo's HTTPS API (works on Render free tier)
const sendOtpEmail = async ({ to, name, otp }) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: {
        name: "Treasury AKGEC",
        email: process.env.BREVO_SENDER_EMAIL,
      },
      to: [{ email: to, name }],
      subject: "Verify your AKGEC email — Treasury OTP",
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1C1917;">
          <h2 style="color: #C2410C;">Welcome to Treasury, ${name}!</h2>
          <p>Use the 6-digit code below to verify your AKGEC student email:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #FAF8F5; border: 1px solid #E7E2DA; border-radius: 8px; display: inline-block; margin: 12px 0;">
            ${otp}
          </div>
          <p style="font-size: 13px; color: #57534E;">This code expires in <strong>10 minutes</strong>. If you didn't sign up for Treasury, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  // fetch() only throws on network failure, NOT on 400/401/500 API errors — so we check response.ok manually
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Failed to send OTP email (${response.status}): ${errorBody}`);
  }
};

export default sendOtpEmail;