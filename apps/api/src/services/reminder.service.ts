import { pool } from "../db/pool.js";
import { sendEmail } from "./email.service.js";
import {
  appointmentEmailTemplate,
} from "./emailTemplates.js";

let isRunning = false;

export async function processAppointmentReminders() {
  if (isRunning) {
    console.log("Reminder processing already running");
    return;
  }

  if (process.env.EMAIL_ENABLED !== "true") {
    return;
  }

  isRunning = true;

  try {
    const settingsResult = await pool.query(`
      SELECT
        hospital_name AS "hospitalName",
        timezone,
        email_notifications AS "emailNotifications",
        appointment_reminders AS "appointmentReminders"
      FROM hospital_settings
      WHERE id = 1
    `);

    const settings = settingsResult.rows[0];

    if (
      !settings ||
      !settings.emailNotifications ||
      !settings.appointmentReminders
    ) {
      console.log("Appointment reminders disabled");
      return;
    }

    const appointments = await pool.query(`
      SELECT a.id
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      WHERE a.status = 'Scheduled'
        AND a.reminder_sent_at IS NULL
        AND a.appointment_date > NOW()
        AND a.appointment_date <= NOW() + INTERVAL '24 hours'
        AND p.email IS NOT NULL
        AND TRIM(p.email) <> ''
      ORDER BY a.appointment_date ASC
      LIMIT 50
    `);

    console.log(
      `Pending reminders: ${appointments.rows.length}`
    );

    for (const candidate of appointments.rows) {
      const client = await pool.connect();

      try {
        await client.query("BEGIN");

        const result = await client.query(
          `SELECT
            a.id,
            a.appointment_date AS "appointmentDate",
            p.name AS "patientName",
            p.email AS "patientEmail",
            d.name AS "doctorName"
          FROM appointments a
          JOIN patients p ON p.id = a.patient_id
          JOIN doctors d ON d.id = a.doctor_id
          WHERE a.id = $1
            AND a.status = 'Scheduled'
            AND a.reminder_sent_at IS NULL
            AND a.appointment_date > NOW()
            AND a.appointment_date <= NOW() + INTERVAL '24 hours'
            AND p.email IS NOT NULL
            AND TRIM(p.email) <> ''
          FOR UPDATE OF a SKIP LOCKED`,
          [candidate.id]
        );

        const appointment = result.rows[0];

        if (!appointment) {
          await client.query("ROLLBACK");
          continue;
        }

        const template = appointmentEmailTemplate({
          hospitalName: settings.hospitalName,
          patientName: appointment.patientName,
          doctorName: appointment.doctorName,
          appointmentDate: new Date(
            appointment.appointmentDate
          ).toISOString(),
          timezone: settings.timezone,
          event: "reminder",
        });

        const emailResult = await sendEmail({
          ...template,
          to: appointment.patientEmail,
        });

        if (emailResult.status === "sent") {
          await client.query(
            `UPDATE appointments
             SET reminder_sent_at = NOW()
             WHERE id = $1`,
            [appointment.id]
          );

          await client.query("COMMIT");

          console.log(
            "Appointment reminder accepted:",
            appointment.id
          );
        } else {
          await client.query("ROLLBACK");

          console.warn(
            "Reminder not sent:",
            emailResult.reason
          );
        }
      } catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);

        console.error(
          "Individual reminder failed:",
          error
        );
      } finally {
        client.release();
      }
    }
  } catch (error) {
    console.error(
      "Reminder processing failed:",
      error
    );
  } finally {
    isRunning = false;
  }
}