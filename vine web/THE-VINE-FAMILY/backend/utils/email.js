const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'The Vine Family <silvesteropondo6@gmail.com>',
      to: options.email,
      subject: options.subject,
      html: options.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (err) {
    console.error('Email error:', err.message);
    throw err;
  }
};

// Welcome email for new members
const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0d0515, #1a0a2e); padding: 40px; border-radius: 20px; color: #fff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #C084FC; font-family: Georgia, serif; font-size: 28px;">🌿 Welcome to The Vine Family!</h1>
      </div>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        Dear <strong style="color: #C084FC;">${user.name}</strong>,
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        We are thrilled to welcome you to <strong>The Vine Family 🌿</strong> — a Christ-centered fellowship 
        within the Christian Union of The Cooperative University of Kenya.
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        "I am the vine; you are the branches. If you remain in me and I in you, you will bear much fruit." — John 15:5
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        You are now part of a family rooted in Christ, growing together, and bearing fruit for His glory.
      </p>
      <div style="text-align: center; margin-top: 32px; padding: 20px; background: rgba(255,255,255,0.05); border-radius: 12px;">
        <p style="color: #C084FC; font-style: italic; font-size: 14px;">#RootedInChrist #FruitfulInLife</p>
      </div>
      <p style="margin-top: 24px; font-size: 14px; color: rgba(255,255,255,0.4); text-align: center;">
        © 2026 The Vine Family — Cooperative University of Kenya Christian Union
      </p>
    </div>
  `;

  return sendEmail({ email: user.email, subject: 'Welcome to The Vine Family 🌿', html });
};

// Contact form auto-reply
const sendContactReply = async (contact) => {
  const html = `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0d0515, #1a0a2e); padding: 40px; border-radius: 20px; color: #fff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #C084FC; font-family: Georgia, serif; font-size: 24px;">🌿 Thank You for Reaching Out!</h1>
      </div>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        Dear <strong style="color: #C084FC;">${contact.name}</strong>,
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        Thank you for contacting <strong>The Vine Family 🌿</strong>. We have received your message and will get back to you as soon as possible.
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        May God bless you richly. Stay rooted in Christ!
      </p>
      <div style="text-align: center; margin-top: 32px; padding: 20px; background: rgba(255,255,255,0.05); border-radius: 12px;">
        <p style="color: #C084FC; font-style: italic; font-size: 14px;">"I am the vine; you are the branches." — John 15:5</p>
      </div>
    </div>
  `;

  return sendEmail({ email: contact.email, subject: 'Thank you for contacting The Vine Family 🌿', html });
};

// Prayer request confirmation
const sendPrayerConfirmation = async (prayer) => {
  const html = `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0d0515, #1a0a2e); padding: 40px; border-radius: 20px; color: #fff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #C084FC; font-family: Georgia, serif; font-size: 24px;">🙏 Prayer Request Received</h1>
      </div>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        Dear <strong style="color: #C084FC;">${prayer.name || 'Beloved'}</strong>,
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        Your prayer request has been received by <strong>The Vine Family 🌿</strong>. Our family will be praying for you.
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        "Therefore I tell you, whatever you ask for in prayer, believe that you have received it, and it will be yours." — Mark 11:24
      </p>
      <p style="font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.8);">
        May the peace of God, which transcends all understanding, guard your heart and mind in Christ Jesus.
      </p>
    </div>
  `;

  return sendEmail({ 
    email: prayer.email || process.env.EMAIL_USER, 
    subject: 'Prayer Request Received 🙏', 
    html 
  });
};

module.exports = { sendEmail, sendWelcomeEmail, sendContactReply, sendPrayerConfirmation };
