import { Resend } from "resend";

let resendClient;

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY || process.env.OTP_RESEND_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY or OTP_RESEND_KEY must be configured to send email");
  }

  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export function getResendFrom() {
  const from = process.env.RESEND_FROM_EMAIL;
  if (!from) {
    throw new Error("RESEND_FROM_EMAIL must be configured to send email");
  }
  return from;
}
