import { Resend } from "resend";

type EmailInput = {
  to?: string | null;
  subject: string;
  html: string;
  text: string;
};

export type EmailResult =
  | { status: "sent"; id: string }
  | { status: "skipped"; reason: string }
  | { status: "failed"; reason: string };

export async function sendEmail(
  input: EmailInput
): Promise<EmailResult> {
  if (process.env.EMAIL_ENABLED !== "true") {
    return {
      status: "skipped",
      reason: "Email delivery is disabled",
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const mode = process.env.EMAIL_MODE ?? "test";

  if (mode !== "test" && mode !== "production") {
    return {
      status: "failed",
      reason: "Invalid email mode",
    };
  }

  const recipient =
    mode === "production"
      ? input.to?.trim()
      : process.env.EMAIL_TEST_RECIPIENT?.trim();

  if (!recipient) {
    return {
      status: "skipped",
      reason: "Recipient email is missing",
    };
  }

  if (!apiKey || !from) {
    return {
      status: "failed",
      reason: "Email configuration is incomplete",
    };
  }

  if (
    mode === "production" &&
    from.includes("onboarding@resend.dev")
  ) {
    return {
      status: "failed",
      reason: "A verified sender domain is required",
    };
  }

  try {
    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from,
      to: [recipient],
      subject:
        mode === "test"
          ? `[TEST] ${input.subject}`
          : input.subject,
      html: input.html,
      text: input.text,
    });

    if (error || !data?.id) {
      return {
        status: "failed",
        reason: error?.message ?? "Email submission failed",
      };
    }

    return {
      status: "sent",
      id: data.id,
    };
  } catch (error) {
    return {
      status: "failed",
      reason:
        error instanceof Error
          ? error.message
          : "Unable to send email",
    };
  }
}