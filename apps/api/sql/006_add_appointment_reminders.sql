ALTER TABLE appointments
ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_appointments_pending_reminders
ON appointments (appointment_date)
WHERE status = 'Scheduled'
AND reminder_sent_at IS NULL;