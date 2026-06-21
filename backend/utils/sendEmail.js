const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendBookingConfirmation = async (user, booking, transport) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log('Email not configured. Skipping confirmation email.');
    return;
  }

  const mailOptions = {
    from: `"Smart Transport" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: `Booking Confirmed - ${booking.bookingId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Booking Confirmed!</h2>
        <p>Dear ${user.name},</p>
        <p>Your booking has been confirmed successfully.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Booking ID</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${booking.bookingId}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Transport</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${transport.name} (${transport.transportType})</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Route</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${transport.source} → ${transport.destination}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Date</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${new Date(booking.journeyDate).toLocaleDateString()}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Amount</strong></td><td style="padding: 8px; border: 1px solid #ddd;">₹${booking.totalAmount}</td></tr>
        </table>
        <p>Thank you for choosing Smart Transport!</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Confirmation email sent to ${user.email}`);
  } catch (error) {
    console.error('Email send failed:', error.message);
  }
};

module.exports = { sendBookingConfirmation };
