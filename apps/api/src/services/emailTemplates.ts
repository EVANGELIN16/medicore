type AppointmentEmailInput = {
  hospitalName: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  timezone: string;
  event: "booked" | "updated" | "cancelled" | "reminder";
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function appointmentEmailTemplate(
  input: AppointmentEmailInput
) {
  const titles = {
    booked: "Appointment Confirmed",
    updated: "Appointment Updated",
    cancelled: "Appointment Cancelled",
    reminder: "Appointment Reminder",
  };

  const descriptions = {
    booked: "Your appointment has been successfully booked.",
    updated: "Your appointment details have been updated.",
    cancelled: "Your appointment has been cancelled.",
    reminder: "This is a reminder of your upcoming appointment.",
  };

  const title = titles[input.event];
  const description = descriptions[input.event];

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: input.timezone,
  }).format(new Date(input.appointmentDate));

  const hospital = escapeHtml(input.hospitalName);
  const patient = escapeHtml(input.patientName);
  const doctor = escapeHtml(input.doctorName);
  const date = escapeHtml(formattedDate);

  const color =
    input.event === "cancelled" ? "#dc2626" : "#1677ff";

  return {
    subject: `MediCore - ${title}`,

    text: `
${title}

Dear ${input.patientName},

${description}

Hospital: ${input.hospitalName}
Doctor: ${input.doctorName}
Appointment: ${formattedDate}
Timezone: ${input.timezone}

This is a MediCore demonstration email.
    `.trim(),

    html: `
      <div style="
        background:#f5f7fb;
        padding:24px;
        font-family:Arial,sans-serif;
        color:#1f2937;
      ">
        <div style="
          max-width:600px;
          margin:auto;
          background:white;
          border-radius:12px;
          overflow:hidden;
          border:1px solid #e5e7eb;
        ">
          <div style="
            background:#1677ff;
            color:white;
            padding:28px;
          ">
            <h1 style="margin:0;">MediCore</h1>
            <p style="margin-bottom:0;">
              Hospital Management System
            </p>
          </div>

          <div style="padding:28px;">
            <h2 style="color:${color};">
              ${title}
            </h2>

            <p>Dear ${patient},</p>
            <p>${description}</p>

            <div style="
              background:#f5f7fb;
              border-radius:8px;
              padding:20px;
              margin:24px 0;
            ">
              <p><strong>Hospital:</strong> ${hospital}</p>
              <p><strong>Doctor:</strong> ${doctor}</p>
              <p><strong>Appointment:</strong> ${date}</p>
              <p>
                <strong>Timezone:</strong>
                ${escapeHtml(input.timezone)}
              </p>
            </div>

            <p>Thank you for choosing ${hospital}.</p>
            <p>Kind regards,<br>MediCore Team</p>
          </div>

          <div style="
            background:#f5f7fb;
            padding:20px;
            text-align:center;
            font-size:12px;
            color:#6b7280;
          ">
            This is an automated demonstration email.
            Please do not reply.
          </div>
        </div>
      </div>
    `,
  };
}