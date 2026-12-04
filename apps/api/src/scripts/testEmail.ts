import "dotenv/config";

import { sendEmail } from "../services/email.service.js";

import {
  appointmentEmailTemplate,
} from "../services/emailTemplates.js";

async function main() {
  console.log("Starting MediCore email test...");

  console.log(
    "Email enabled:",
    process.env.EMAIL_ENABLED
  );

  console.log(
    "API key configured:",
    Boolean(process.env.RESEND_API_KEY)
  );

  console.log(
    "Sender configured:",
    Boolean(process.env.EMAIL_FROM)
  );

  console.log(
    "Recipient configured:",
    Boolean(process.env.EMAIL_TEST_RECIPIENT)
  );

  const template = appointmentEmailTemplate({
    hospitalName: "MediCore London Hospital",
    patientName: "Test Patient",
    doctorName: "Dr. Smith",
    appointmentDate: new Date(
      Date.now() + 86400000
    ).toISOString(),
    timezone: "Europe/London",
    event: "booked",
  });

  console.log("Sending test email...");

  const result = await sendEmail(template);

  console.log("Email result:", result);

  if (result.status !== "sent") {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Email test failed:", error);
  process.exitCode = 1;
});