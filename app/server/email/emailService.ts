import { Resend } from "resend";

import type { PrismaClient } from "@/generated/prisma/client";
import { otpEmailTemplate } from "@/server/email/templates";

type EmailPrisma = Pick<PrismaClient, "notification">;

type EmailCustomer = {
  email: string;
  fullName: string;
  id: string;
  locale: string;
};

type EmailClient = {
  emails: {
    send: (input: {
      from: string;
      html: string;
      subject: string;
      to: string;
    }) => Promise<unknown>;
  };
};

function getEmailFrom() {
  return process.env.EMAIL_FROM ?? "Loyalty App <no-reply@example.com>";
}

export function createEmailClient() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendOtpEmail(
  prisma: EmailPrisma,
  emailClient: EmailClient,
  customer: EmailCustomer,
  code: string,
) {
  const notification = await prisma.notification.create({
    data: {
      customerId: customer.id,
      locale: customer.locale,
      recipient: customer.email,
      status: "PENDING",
      type: "OTP",
    },
  });
  const template = otpEmailTemplate({
    code,
    fullName: customer.fullName,
    locale: customer.locale,
  });

  try {
    await emailClient.emails.send({
      from: getEmailFrom(),
      html: template.html,
      subject: template.subject,
      to: customer.email,
    });
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: "SENT" },
    });
  } catch (error) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        error: error instanceof Error ? error.message : "Unknown email error",
        status: "FAILED",
      },
    });
    throw error;
  }
}
