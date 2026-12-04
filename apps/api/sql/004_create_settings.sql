CREATE TABLE IF NOT EXISTS hospital_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    hospital_name VARCHAR(150) NOT NULL DEFAULT 'MediCore Hospital',
    email VARCHAR(255) NOT NULL DEFAULT 'admin@medicore.example',
    phone VARCHAR(30) NOT NULL DEFAULT '07123456789',
    address TEXT NOT NULL DEFAULT 'London, United Kingdom',
    timezone VARCHAR(100) NOT NULL DEFAULT 'Europe/London',
    email_notifications BOOLEAN NOT NULL DEFAULT true,
    appointment_reminders BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO hospital_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;