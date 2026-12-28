import {
  subscriptionProcessor,
  trialProcessor,
  uploadCleanup,
} from "../../handlers/cronHandlers.js";

const jobs = {
  subscriptionProcessor,
  trialProcessor,
  uploadCleanup,
};

export async function handler(event, context) {
  const job = jobs[event?.job];
  if (!job) {
    throw new Error(`Unsupported cron job: ${event?.job ?? "missing job"}`);
  }

  return job(event, context);
}
