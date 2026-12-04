import { pool } from "../db/pool.js";

import { sendEmail } from "./email.service.js";

import {
  appointmentEmailTemplate,
} from "./emailTemplates.js";

type NotificationEvent =
  | "booked"
  | "updated"
  | "cancelled"
  | "reminder";

type AppointmentNotification = {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string | Date;
};

export async function notifyAppointment(
  appointment: AppointmentNotification,
  event: NotificationEvent
): Promise<void> {
  try {
    if (process.env.EMAIL_ENABLED !== "true") {
      return;
    }

    const result = await pool.query(`
      SELECT
        hospital_name AS "hospitalName",
        timezone,
        email_notifications AS "emailNotifications",
        appointment_reminders AS "appointmentReminders"
      FROM hospital_settings
      WHERE id = 1
    `);

    const settings = result.rows[0];

    if (!settings) {
      console.log(
        "Notification skipped: settings not found"
      );
      return;
    }

    if (!settings.emailNotifications) {
      console.log(
        "Notification skipped: emails disabled"
      );
      return;
    }

    if (
      event === "reminder" &&
      !settings.appointmentReminders
    ) {
      console.log(
        "Notification skipped: reminders disabled"
      );
      return;
    }

    // Retrieve the patient's registered email.
    const patientResult = await pool.query(
      `SELECT email
       FROM patients
       WHERE id = $1`,
      [appointment.patientId]
    );

    const patientEmail =
      patientResult.rows[0]?.email;

    if (!patientEmail) {
      console.log(
        "Notification skipped: patient email missing"
      );
      return;
    }

    const template = appointmentEmailTemplate({
      hospitalName: settings.hospitalName,
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      appointmentDate: new Date(
        appointment.appointmentDate
      ).toISOString(),
      timezone: settings.timezone,
      event,
    });

    const emailResult = await sendEmail({
      ...template,
      to: patientEmail,
    });

    if (emailResult.status === "sent") {
      console.log(
        `Appointment notification accepted: ${event}`,
        emailResult.id
      );
    } else {
      console.warn(
        `Appointment notification ${emailResult.status}:`,
        emailResult.reason
      );
    }
  } catch (error) {
    console.error(
      "Appointment notification failed:",
      error
    );
  }
}