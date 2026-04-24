const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');

// Configure your email transport
const transporter = nodemailer.createTransport({
  service: 'gmail', // Defaults to gmail, but adjust if necessary
  auth: {
    user: process.env.EMAIL_USER || 'your_email@gmail.com', // Add these to your .env file
    pass: process.env.EMAIL_PASS || 'your_app_password'
  }
});

const sendFeeReceiptEmail = async (student, fee, paymentDetails) => {
  return new Promise((resolve, reject) => {
    try {
      if (!student.email) {
        console.log("No email address found for student, skipping receipt email.");
        return resolve(false);
      }

      // 1. Generate PDF
      const doc = new PDFDocument({ margin: 50 });
      let buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', async () => {
        const pdfData = Buffer.concat(buffers);

        // 2. Prepare HTML email body
        const html = `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #1e3a8a;">Fee Payment Successful</h2>
            <p>Dear <b>${student.name}</b>,</p>
            <p>We have successfully received your payment of <b>₹${paymentDetails.amount}</b> towards your tuition fees.</p>
            <ul>
              <li><b>Payment ID:</b> ${paymentDetails.paymentId}</li>
              <li><b>Date:</b> ${paymentDetails.date}</li>
              <li><b>Method:</b> ${paymentDetails.method || 'Online'}</li>
            </ul>
            <p>Please find attached the official PDF receipt for this transaction.</p>
            <br/>
            <p>Regards,<br><b>Perfect Group Tuition</b></p>
          </div>
        `;

        // 3. Send Email
        const mailOptions = {
          from: process.env.EMAIL_USER || 'no-reply@perfecttuition.com',
          to: student.email,
          subject: 'Fee Payment Receipt - Perfect Group Tuition',
          html: html,
          attachments: [
            {
              filename: `Fee_Receipt_${student.rollNo || '000'}_${paymentDetails.paymentId}.pdf`,
              content: pdfData
            }
          ]
        };

        try {
          const info = await transporter.sendMail(mailOptions);
          console.log("Receipt email sent successfully: " + info.response);
          resolve(info);
        } catch (error) {
          console.error("Error sending receipt email:", error);
          resolve(false); // We resolve rather than reject so we don't crash the payment process
        }
      });

      // Build PDF content
      doc.fontSize(22).fillColor('#1e3a8a').text('Perfect Group Tuition', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(14).fillColor('#475569').text('Official Fee Payment Receipt', { align: 'center' });
      doc.moveDown(2);
      
      doc.fillColor('#000').fontSize(12);
      
      const y1 = doc.y;
      doc.text(`Receipt Date: ${paymentDetails.date}`, 50, y1);
      doc.text(`Payment ID: ${paymentDetails.paymentId}`, 50, y1 + 15);
      doc.text(`Student Name: ${student.name}`, 50, y1 + 40);
      doc.text(`Standard: Std ${student.standard}`, 50, y1 + 55);
      doc.text(`Batch: ${student.batch || 'N/A'}`, 50, y1 + 70);

      doc.moveDown(3);
      doc.strokeColor('#cbd5e1').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(1.5);
      
      doc.fontSize(14).text(`Payment Amount Received: Rs. ${paymentDetails.amount}`, { align: 'right' });
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#475569').text(`Total Course Fee: Rs. ${fee.totalAmount}`, { align: 'right' });
      doc.text(`Remaining Due: Rs. ${fee.dueAmount}`, { align: 'right' });
      
      doc.moveDown(1.5);
      doc.strokeColor('#cbd5e1').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(3);

      doc.fontSize(10).fillColor('gray').text('This is a system-generated receipt and does not require a physical signature.', { align: 'center' });

      doc.end();
    } catch (error) {
      console.error("PDF generation error: ", error);
      resolve(false);
    }
  });
};

module.exports = { sendFeeReceiptEmail };
