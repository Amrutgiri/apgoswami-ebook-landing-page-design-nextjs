import PDFDocument from "pdfkit";

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function formatCurrency(amount) {
  if (typeof amount !== "number") return "—";
  return `₹${amount.toFixed(2)}`;
}

export function generateInvoicePDF(order, brand = {}) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      const companyName = brand.name || "The Focused Reader";
      const companyAddress =
        brand.address || "221B Market Street, Suite 12\nSan Francisco, CA";
      const primaryColor = brand.primaryColor || "#0f172a";

      doc.fontSize(22).fillColor(primaryColor).text(companyName);
      doc.fontSize(10).fillColor("#475569").text(companyAddress);

      doc.moveDown(1.5);
      doc.fontSize(18).fillColor(primaryColor).text("Invoice", { align: "right" });
      doc
        .fontSize(10)
        .fillColor("#475569")
        .text(`Invoice #: ${order?.invoiceNumber || order?.razorpayOrderId || "—"}`, {
          align: "right",
        })
        .text(`Date: ${formatDate(order?.createdAt)}`, { align: "right" });

      doc.moveDown(2);
      doc.fontSize(12).fillColor("#0f172a").text("Bill To:");
      doc
        .fontSize(11)
        .fillColor("#475569")
        .text(order?.name || "Customer")
        .text(order?.email || "—");

      doc.moveDown(1.5);
      doc.fontSize(12).fillColor("#0f172a").text("Item");

      doc
        .moveTo(50, doc.y + 8)
        .lineTo(545, doc.y + 8)
        .strokeColor("#e2e8f0")
        .stroke();

      doc.moveDown(1);
      doc.fontSize(11).fillColor("#0f172a").text("Ebook");
      doc
        .fontSize(10)
        .fillColor("#475569")
        .text("The Focused Reader - Ebook", { continued: false });

      doc.moveDown(1);
      doc
        .fontSize(11)
        .fillColor("#0f172a")
        .text(`Amount Paid: ${formatCurrency(order?.amount)}`);

      doc
        .fontSize(10)
        .fillColor("#475569")
        .text(`Payment ID: ${order?.razorpayPaymentId || "—"}`);

      doc.moveDown(3);
      doc
        .fontSize(9)
        .fillColor("#94a3b8")
        .text(
          "Thank you for your purchase. If you have questions about this invoice, reply to support@focusedreader.com.",
          {
            align: "center",
          }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
