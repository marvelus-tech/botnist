import { Resend } from "resend";

export async function sendDemoEmail(params: {
  intendedTo: string;
  subject: string;
  body: string;
}): Promise<{ resendId: string | null; redirectedTo: string }> {
  const demoTo = process.env.DEMO_EMAIL_TO;
  if (!demoTo) {
    throw new Error("DEMO_EMAIL_TO is required in demo mode");
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { resendId: null, redirectedTo: demoTo };
  }

  const resend = new Resend(apiKey);
  const from =
    process.env.RESEND_FROM_EMAIL ?? "MockProd Demo <onboarding@resend.dev>";

  const wrappedBody = `[DEMO MODE — intended recipient: ${params.intendedTo}]

${params.body}`;

  const { data, error } = await resend.emails.send({
    from,
    to: demoTo,
    subject: `[Demo] ${params.subject}`,
    text: wrappedBody,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { resendId: data?.id ?? null, redirectedTo: demoTo };
}