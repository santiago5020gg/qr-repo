type OtpTemplateInput = {
  code: string;
  fullName: string;
  locale: string;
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
