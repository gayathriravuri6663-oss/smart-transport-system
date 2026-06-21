const PDFDocument = require('pdfkit');

const generateTicketPDF = (booking, transport, user) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(22).fillColor('#2563eb').text('Smart Transport', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(14).fillColor('#666').text('E-Ticket / Booking Confirmation', { align: 'center' });
    doc.moveDown(1);

    doc.strokeColor('#2563eb').lineWidth(2).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1);

    doc.fontSize(12).fillColor('#000');
    doc.text(`Booking ID: ${booking.bookingId}`, { continued: false });
    doc.text(`Status: ${booking.status}`);
    doc.text(`Payment: ${booking.paymentStatus}`);
    doc.moveDown(0.5);

    doc.fontSize(14).fillColor('#2563eb').text('Journey Details');
    doc.fontSize(11).fillColor('#000');
    doc.text(`Transport: ${transport.name} (${transport.transportType})`);
    doc.text(`Route: ${transport.source} → ${transport.destination}`);
    doc.text(`Departure: ${transport.departureTime} | Arrival: ${transport.arrivalTime}`);
    doc.text(`Duration: ${transport.duration}`);
    doc.text(`Date: ${new Date(booking.journeyDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`);
    doc.moveDown(0.5);

    doc.fontSize(14).fillColor('#2563eb').text('Passenger Details');
    doc.fontSize(11).fillColor('#000');
    booking.passengerDetails.forEach((p, i) => {
      doc.text(`${i + 1}. ${p.name} | Age: ${p.age} | ${p.gender} | ${p.phone}`);
    });
    doc.moveDown(0.5);

    doc.fontSize(14).fillColor('#2563eb').text('Payment Summary');
    doc.fontSize(11).fillColor('#000');
    doc.text(`Passengers: ${booking.passengerCount}`);
    doc.text(`Total Amount: ₹${booking.totalAmount}`);
    doc.moveDown(1);

    doc.fontSize(10).fillColor('#999').text('This is a computer-generated ticket. No signature required.', { align: 'center' });
    doc.text(`Booked by: ${user.name} (${user.email})`, { align: 'center' });

    doc.end();
  });
};

module.exports = { generateTicketPDF };
