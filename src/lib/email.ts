import nodemailer from "nodemailer";

// Email configuration with better error handling
function createTransporter() {
  console.log("Creating email transporter with config:", {
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    user: process.env.EMAIL_USER,
    hasPassword: !!process.env.EMAIL_PASS,
  });

  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS
  ) {
    console.error(
      "Missing email configuration. Please check your .env.local file:"
    );
    console.error("Required: EMAIL_HOST, EMAIL_USER, EMAIL_PASS");
    throw new Error("Email configuration is incomplete");
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT || "587"),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    debug: true, // Enable debug logs
    logger: true, // Enable logger
  });
}

// Lazy load transporter
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
}

// Email templates
export const emailTemplates = {
  emailVerification: (name: string, verificationUrl: string) => ({
    subject: "E-posta Adresinizi Doğrulayın",
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <h2 style="color: #333;">Merhaba ${name}!</h2>
        <p>Hesabınızı oluşturduğunuz için teşekkür ederiz. E-posta adresinizi doğrulamak için aşağıdaki butona tıklayın:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            E-posta Adresimi Doğrula
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Bu link 24 saat geçerlidir. Eğer siz bu işlemi yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.
        </p>
        <p style="color: #666; font-size: 14px;">
          Link çalışmıyorsa aşağıdaki URL'i tarayıcınıza kopyalayın:<br>
          ${verificationUrl}
        </p>
      </div>
    `,
  }),

  passwordReset: (name: string, resetUrl: string) => ({
    subject: "Şifre Sıfırlama Talebi",
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <h2 style="color: #333;">Merhaba ${name}!</h2>
        <p>Şifre sıfırlama talebiniz alınmıştır. Yeni şifre belirlemek için aşağıdaki butona tıklayın:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Şifremi Sıfırla
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Bu link 1 saat geçerlidir. Eğer siz bu işlemi yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.
        </p>
        <p style="color: #666; font-size: 14px;">
          Link çalışmıyorsa aşağıdaki URL'i tarayıcınıza kopyalayın:<br>
          ${resetUrl}
        </p>
      </div>
    `,
  }),

  otpVerification: (name: string, otp: string) => ({
    subject: "Doğrulama Kodu",
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <h2 style="color: #333;">Merhaba ${name}!</h2>
        <p>Hesabınızı doğrulamak için aşağıdaki kodu kullanın:</p>
        <div style="text-align: center; margin: 30px 0;">
          <div style="background-color: #f8f9fa; border: 2px dashed #007bff; padding: 20px; border-radius: 10px; display: inline-block;">
            <span style="font-size: 32px; font-weight: bold; color: #007bff; letter-spacing: 8px;">${otp}</span>
          </div>
        </div>
        <p style="color: #666; font-size: 14px;">
          Bu kod 10 dakika geçerlidir. Eğer siz bu işlemi yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.
        </p>
      </div>
    `,
  }),

  orderConfirmation: (name: string, orderNumber: string, orderUrl: string) => ({
    subject: `Siparişiniz Alındı - ${orderNumber}`,
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="color: #007bff; margin: 0;">NextTicaret</h1>
          <h2 style="color: #333; margin: 10px 0 0 0;">Sipariş Onayı</h2>
        </div>

        <div style="margin-bottom: 30px;">
          <h3 style="color: #333;">Sayın ${name},</h3>
          <p>Siparişiniz başarıyla alınmıştır! Sipariş numaranız: <strong>${orderNumber}</strong></p>
        </div>

        <div style="background-color: #d4edda; border: 1px solid #c3e6cb; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
          <h3 style="margin: 0 0 15px 0; color: #155724;">✅ Siparişiniz Onaylandı</h3>
          <p style="margin: 0; color: #155724;">
            Siparişiniz işleme alınmıştır ve en kısa sürede hazırlanacaktır.
          </p>
        </div>

        <div style="text-align: center; margin-bottom: 30px;">
          <a href="${orderUrl}" 
             style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Siparişimi Görüntüle
          </a>
        </div>

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
          <p style="color: #666; margin: 0;">
            Teşekkür ederiz! Siparişinizle ilgili güncellemeler e-posta ile bildirilecektir.
          </p>
        </div>
      </div>
    `,
  }),
};

// Send email function
export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<boolean> {
  try {
    console.log("Attempting to send email to:", to);
    console.log("Subject:", subject);

    const info = await getTransporter().sendMail({
      from: `"${process.env.EMAIL_FROM_NAME || "NextTicaret"}" <${
        process.env.EMAIL_FROM || process.env.EMAIL_USER
      }>`,
      to,
      subject,
      html,
    });

    console.log("Email sent successfully:", info.messageId);
    console.log("Preview URL:", nodemailer.getTestMessageUrl(info));
    return true;
  } catch (error: any) {
    console.error("Error sending email:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      command: error.command,
    });
    return false;
  }
}

// Convenience functions
export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string
): Promise<boolean> {
  const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/verify-email?token=${token}`;
  const template = emailTemplates.emailVerification(name, verificationUrl);
  return await sendEmail(email, template.subject, template.html);
}

export async function sendPasswordResetEmail(
  email: string,
  name: string,
  token: string
): Promise<boolean> {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;
  const template = emailTemplates.passwordReset(name, resetUrl);
  return await sendEmail(email, template.subject, template.html);
}

export async function sendOTPEmail(
  email: string,
  name: string,
  otp: string
): Promise<boolean> {
  const template = emailTemplates.otpVerification(name, otp);
  return await sendEmail(email, template.subject, template.html);
}
