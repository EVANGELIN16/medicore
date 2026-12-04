import "dotenv/config";

import { pool } from "../db/pool.js";

import {
  processAppointmentReminders,
} from "../services/reminder.service.js";

async function main() {
  console.log("Starting appointment reminder test...");

  try {
    await processAppointmentReminders();

    console.log("Reminder processing completed");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Reminder test failed:", error);
  process.exitCode = 1;
});