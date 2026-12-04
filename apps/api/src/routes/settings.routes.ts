import { Router } from "express";
import { pool } from "../db/pool.js";

const router = Router();

const settingsFields = `
  hospital_name AS "hospitalName",
  email,
  phone,
  address,
  timezone,
  email_notifications AS "emailNotifications",
  appointment_reminders AS "appointmentReminders",
  updated_at AS "updatedAt"
`;

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT ${settingsFields}
      FROM hospital_settings
      WHERE id = 1
    `);

    if (!result.rows.length) {
      res.status(404).json({
        message: "Settings not found",
      });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Unable to fetch settings:", error);

    res.status(500).json({
      message: "Unable to fetch settings",
    });
  }
});

router.put("/", async (req, res) => {
  try {
    const {
      hospitalName,
      email,
      phone,
      address,
      timezone,
      emailNotifications,
      appointmentReminders,
    } = req.body ?? {};

    if (
      typeof hospitalName !== "string" ||
      !hospitalName.trim() ||
      hospitalName.length > 150 ||
      typeof email !== "string" ||
      email.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof phone !== "string" ||
      !/^\+?[0-9 ]{10,16}$/.test(phone) ||
      typeof address !== "string" ||
      !address.trim() ||
      address.length > 2000 ||
      !["Europe/London", "Asia/Kolkata", "UTC"].includes(timezone) ||
      typeof emailNotifications !== "boolean" ||
      typeof appointmentReminders !== "boolean"
    ) {
      res.status(400).json({
        message: "Invalid settings information",
      });
      return;
    }

    const result = await pool.query(
      `
      UPDATE hospital_settings
      SET
        hospital_name = $1,
        email = $2,
        phone = $3,
        address = $4,
        timezone = $5,
        email_notifications = $6,
        appointment_reminders = $7,
        updated_at = NOW()
      WHERE id = 1
      RETURNING ${settingsFields}
      `,
      [
        hospitalName.trim(),
        email.trim(),
        phone.trim(),
        address.trim(),
        timezone,
        emailNotifications,
        appointmentReminders,
      ]
    );

    if (!result.rows.length) {
      res.status(404).json({
        message: "Settings not found",
      });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Unable to update settings:", error);

    res.status(500).json({
      message: "Unable to update settings",
    });
  }
});

export default router;