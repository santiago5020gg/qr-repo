type OtpTemplateInput = {
  code: string;
  fullName: string;
  locale: string;
};

type LoyaltyTemplateInput = {
  fullName: string;
  locale: string;
  rewardText?: string;
};

export function otpEmailTemplate({
  code,
  fullName,
  locale,
}: OtpTemplateInput) {
  if (locale === "en") {
    return {
      subject: "Your loyalty card verification code",
      html: `<p>Hello ${fullName},</p><p>Your verification code is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>`,
    };
  }

  return {
    subject: "Tu código de verificación para la tarjeta de lealtad",
    html: `<p>Hola ${fullName},</p><p>Tu código de verificación es <strong>${code}</strong>.</p><p>Vence en 10 minutos.</p>`,
  };
}

export function stampAddedEmailTemplate({
  fullName,
  locale,
}: LoyaltyTemplateInput) {
  if (locale === "en") {
    return {
      subject: "You received a new loyalty stamp",
      html: `<p>Hello ${fullName},</p><p>You received a new stamp on your loyalty card.</p>`,
    };
  }

  return {
    subject: "Recibiste un nuevo sello de lealtad",
    html: `<p>Hola ${fullName},</p><p>Recibiste un nuevo sello en tu tarjeta de lealtad.</p>`,
  };
}

export function rewardCompletedEmailTemplate({
  fullName,
  locale,
  rewardText,
}: LoyaltyTemplateInput) {
  if (locale === "en") {
    return {
      subject: "Your loyalty reward is ready",
      html: `<p>Hello ${fullName},</p><p>You completed your card and earned: <strong>${rewardText}</strong>.</p>`,
    };
  }

  return {
    subject: "Tu premio de lealtad está listo",
    html: `<p>Hola ${fullName},</p><p>Completaste tu tarjeta y ganaste: <strong>${rewardText}</strong>.</p>`,
  };
}
