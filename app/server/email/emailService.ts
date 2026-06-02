import { Resend } from "resend";

import type { PrismaClient } from "@/generated/prisma/client";
import {
  otpEmailTemplate,
  rewardCompletedEmailTemplate,
  stampAddedEmailTemplate,
} from "@/server/email/templates";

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

const globalForMailbox = globalThis as typeof globalThis & {
  loyaltyTestMailbox?: Map<string, string>;
};
const testMailbox = globalForMailbox.loyaltyTestMailbox ??= new Map<string, string>();

export function isTestMailboxEnabled() {
  return process.env.E2E_MAILBOX_ENABLED === "true"
    && process.env.NODE_ENV !== "production";
}

export function clearTestMailbox() {
  testMailbox.clear();
}

export function readLatestOtp(email: string) {
  return testMailbox.get(email.trim().toLowerCase()) ?? null;
}

function getEmailFrom() {
  return process.env.EMAIL_FROM ?? "Loyalty App <no-reply@example.com>";
}

export function createEmailClient() {
  if (isTestMailboxEnabled()) {
    return {
      emails: {
        send: async () => undefined,
      },
    };
  }
  return new Resend(process.env.RESEND_API_KEY);
}

async function sendEmail(
  prisma: EmailPrisma,
  emailClient: EmailClient,
  customer: EmailCustomer,
  type: "OTP" | "REWARD_COMPLETED" | "STAMP_ADDED",
  template: { html: string; subject: string },
) {
  const notification = await prisma.notification.create({
    data: {
      customerId: customer.id,
      locale: customer.locale,
      recipient: customer.email,
      status: "PENDING",
      type,
    },
  });

  try {
    if (!isTestMailboxEnabled()) {
      await emailClient.emails.send({
        from: getEmailFrom(),
        html: template.html,
        subject: template.subject,
        to: customer.email,
      });
    }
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

export async function sendOtpEmail(
  prisma: EmailPrisma,
  emailClient: EmailClient,
  customer: EmailCustomer,
  code: string,
) {
  if (isTestMailboxEnabled()) {
    testMailbox.set(customer.email.trim().toLowerCase(), code);
  }
  return sendEmail(prisma, emailClient, customer, "OTP", otpEmailTemplate({
    code,
    fullName: customer.fullName,
    locale: customer.locale,
  }));
}

export async function sendStampAddedEmail(
  prisma: EmailPrisma,
  emailClient: EmailClient,
  customer: EmailCustomer,
) {
  return sendEmail(prisma, emailClient, customer, "STAMP_ADDED", stampAddedEmailTemplate(customer));
}

export async function sendRewardCompletedEmail(
  prisma: EmailPrisma,
  emailClient: EmailClient,
  customer: EmailCustomer,
  rewardText: string,
) {
  return sendEmail(prisma, emailClient, customer, "REWARD_COMPLETED", rewardCompletedEmailTemplate({
    ...customer,
    rewardText,
  }));
}
