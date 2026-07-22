import jsPDF from "jspdf";
import { Order } from "@/lib/data/orders";

export function generateInvoice(order: Order) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // ========== COLORS ==========
  const neonPurple: [number, number, number] = [176, 38, 255];
  const neonBlue: [number, number, number] = [0, 212, 255];
  const darkBg: [number, number, number] = [10, 10, 26];
  const cardBg: [number, number, number] = [18, 18, 40];
  const textWhite: [number, number, number] = [255, 255, 255];
  const textGray: [number, number, number] = [156, 163, 175];
  const textDimGray: [number, number, number] = [107, 114, 128];
  const greenAccent: [number, number, number] = [34, 197, 94];
  const yellowAccent: [number, number, number] = [250, 204, 21];
  const redAccent: [number, number, number] = [239, 68, 68];

  // ========== FULL PAGE DARK BACKGROUND ==========
  doc.setFillColor(...darkBg);
  doc.rect(0, 0, pageWidth, doc.internal.pageSize.getHeight(), "F");

  // ========== TOP GRADIENT HEADER BAR ==========
  const headerHeight = 45;
  for (let i = 0; i < headerHeight; i++) {
    const ratio = i / headerHeight;
    const r = Math.round(neonPurple[0] * (1 - ratio) + neonBlue[0] * ratio);
    const g = Math.round(neonPurple[1] * (1 - ratio) + neonBlue[1] * ratio);
    const b = Math.round(neonPurple[2] * (1 - ratio) + neonBlue[2] * ratio);
    doc.setFillColor(r, g, b);
    doc.rect(0, y + i * 0.3, pageWidth, 0.4, "F");
  }
  // Overlay to darken the gradient a bit
  doc.setFillColor(0, 0, 0);
  doc.setGState(doc.GState({ opacity: 0.3 }));
  doc.rect(0, y, pageWidth, headerHeight * 0.3, "F");
  doc.setGState(doc.GState({ opacity: 1.0 }));

  // ========== LOGO / BRAND ==========
  doc.setFontSize(26);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...textWhite);
  doc.text("EduNova", margin + 2, y + 9);

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(200, 200, 220);
  doc.text("WHERE STUDENT IDEAS BECOME REALITY", margin + 2, y + 14);

  // ========== INVOICE TITLE (right aligned) ==========
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...textWhite);
  doc.text("INVOICE", pageWidth - margin - 2, y + 9, { align: "right" });

  y += headerHeight * 0.3 + 8;

  // ========== INVOICE META ==========
  const invoiceId = `INV-${order.id.replace("ORD-", "")}`;
  const purchaseDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const deliveryDate =
    order.status === "approved"
      ? new Date(order.updatedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "Pending";

  // Info card background
  doc.setFillColor(...cardBg);
  doc.roundedRect(margin, y, contentWidth, 28, 3, 3, "F");

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...textDimGray);

  const col1 = margin + 6;
  const col2 = margin + contentWidth * 0.28;
  const col3 = margin + contentWidth * 0.56;
  const col4 = margin + contentWidth * 0.78;

  doc.text("INVOICE ID", col1, y + 7);
  doc.text("ORDER ID", col2, y + 7);
  doc.text("PURCHASE DATE", col3, y + 7);
  doc.text("DELIVERY DATE", col4, y + 7);

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...textWhite);
  doc.text(invoiceId, col1, y + 13);
  doc.text(order.id, col2, y + 13);
  doc.text(purchaseDate, col3, y + 13);

  // Delivery status with color
  if (order.status === "approved") {
    doc.setTextColor(...greenAccent);
    doc.text(deliveryDate, col4, y + 13);
  } else {
    doc.setTextColor(...yellowAccent);
    doc.text("Pending Approval", col4, y + 13);
  }

  // Status badge
  doc.setFontSize(7);
  const statusConfig: Record<string, { label: string; color: [number, number, number] }> = {
    approved: { label: "✓ PAID & DELIVERED", color: greenAccent },
    pending: { label: "⏳ PENDING APPROVAL", color: yellowAccent },
    rejected: { label: "✗ PAYMENT REJECTED", color: redAccent },
  };
  const sc = statusConfig[order.status] || statusConfig.pending;
  doc.setTextColor(...sc.color);
  doc.setFont("helvetica", "bold");
  doc.text(sc.label, col1, y + 22);

  // Platform
  doc.setTextColor(...textDimGray);
  doc.setFont("helvetica", "normal");
  doc.text("Platform: EduNova — Premium Engineering Marketplace", col2, y + 22);

  y += 36;

  // ========== BILL TO / FROM ==========
  doc.setFillColor(...cardBg);
  doc.roundedRect(margin, y, contentWidth * 0.48, 32, 3, 3, "F");
  doc.roundedRect(margin + contentWidth * 0.52, y, contentWidth * 0.48, 32, 3, 3, "F");

  // Bill To
  doc.setFontSize(7);
  doc.setTextColor(...neonBlue);
  doc.setFont("helvetica", "bold");
  doc.text("BILL TO", margin + 6, y + 7);

  doc.setFontSize(10);
  doc.setTextColor(...textWhite);
  doc.text(order.userName, margin + 6, y + 14);

  doc.setFontSize(8);
  doc.setTextColor(...textGray);
  doc.text(order.userEmail, margin + 6, y + 20);
  doc.text(`User ID: ${order.userId}`, margin + 6, y + 26);

  // From
  const fromX = margin + contentWidth * 0.52 + 6;
  doc.setFontSize(7);
  doc.setTextColor(...neonPurple);
  doc.setFont("helvetica", "bold");
  doc.text("FROM", fromX, y + 7);

  doc.setFontSize(10);
  doc.setTextColor(...textWhite);
  doc.text("EduNova Team", fromX, y + 14);

  doc.setFontSize(8);
  doc.setTextColor(...textGray);
  doc.text("team@edunova.com", fromX, y + 20);
  doc.text("Curated Engineering Marketplace", fromX, y + 26);

  y += 40;

  // ========== PROJECT DETAILS TABLE ==========
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...textWhite);
  doc.text("Project Details", margin, y);
  y += 6;

  // Table header
  const tableHeaderHeight = 8;
  // Gradient-like header
  for (let i = 0; i < tableHeaderHeight; i++) {
    const ratio = i / tableHeaderHeight;
    const alpha = 0.15 - ratio * 0.05;
    doc.setFillColor(neonPurple[0], neonPurple[1], neonPurple[2]);
    doc.setGState(doc.GState({ opacity: alpha + 0.1 }));
    doc.rect(margin, y + i, contentWidth, 1, "F");
  }
  doc.setGState(doc.GState({ opacity: 1.0 }));

  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(200, 200, 230);
  doc.text("ITEM", margin + 4, y + 5.5);
  doc.text("CATEGORY", margin + contentWidth * 0.55, y + 5.5);
  doc.text("QTY", margin + contentWidth * 0.73, y + 5.5);
  doc.text("AMOUNT", margin + contentWidth * 0.85, y + 5.5);

  y += tableHeaderHeight + 1;

  // Table row
  doc.setFillColor(...cardBg);
  doc.rect(margin, y, contentWidth, 12, "F");

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...textWhite);
  doc.text(order.projectTitle, margin + 4, y + 5);

  let itemDesc = "Curated by EduNova";
  if (order.orderType === "advance_payment") itemDesc = "Custom Project - 25% Advance Payment";
  if (order.orderType === "final_payment") itemDesc = "Custom Project - 75% Final Payment";

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...textGray);
  doc.text(itemDesc, margin + 4, y + 9.5);

  doc.setFontSize(8);
  doc.setTextColor(...textWhite);
  doc.text(order.projectCategory.toUpperCase(), margin + contentWidth * 0.55, y + 7);
  doc.text("1", margin + contentWidth * 0.73, y + 7);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...neonPurple);
  doc.text(`₹${order.amount.toLocaleString("en-IN")}`, margin + contentWidth * 0.85, y + 7);

  y += 14;

  // Divider line
  doc.setDrawColor(50, 50, 80);
  doc.setLineWidth(0.3);
  doc.line(margin, y, margin + contentWidth, y);
  y += 4;

  // ========== BILLING SUMMARY ==========
  const summaryX = margin + contentWidth * 0.6;
  const summaryValX = margin + contentWidth - 4;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...textGray);
  doc.text("Subtotal", summaryX, y);
  doc.setTextColor(...textWhite);
  doc.text(`₹${order.amount.toLocaleString("en-IN")}`, summaryValX, y, { align: "right" });
  y += 5;

  doc.setTextColor(...textGray);
  doc.text("Platform Fee", summaryX, y);
  doc.setTextColor(...greenAccent);
  doc.text("₹0.00", summaryValX, y, { align: "right" });
  y += 5;

  doc.setTextColor(...textGray);
  doc.text("Tax (GST)", summaryX, y);
  doc.setTextColor(...textWhite);
  doc.text("Included", summaryValX, y, { align: "right" });
  y += 6;

  // Total line
  doc.setDrawColor(neonPurple[0], neonPurple[1], neonPurple[2]);
  doc.setLineWidth(0.5);
  doc.line(summaryX, y, summaryValX, y);
  y += 5;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...neonPurple);
  doc.text("TOTAL PAID", summaryX, y);
  doc.setFontSize(14);
  doc.text(`₹${order.amount.toLocaleString("en-IN")}`, summaryValX, y, { align: "right" });
  y += 10;
  
  if (order.orderType === "advance_payment") {
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...yellowAccent);
    doc.text(`Remaining Balance: ₹${(order.amount * 3).toLocaleString("en-IN")} (75%)`, summaryX, y);
    y += 6;
  }

  // Payment method
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...textDimGray);
  doc.text(`Payment Method: ${order.paymentMethod || "UPI"} / Manual Transfer`, summaryX, y);
  y += 4;
  doc.text(`UTR / Transaction No: ${order.utrNumber || "N/A"}`, summaryX, y);
  y += 4;
  doc.text(
    `Payment Status: ${order.status === "approved" ? "Verified ✓" : order.status === "pending" ? "Awaiting Verification" : "Rejected"}`,
    summaryX,
    y
  );

  y += 14;

  // ========== DELIVERY SECTION ==========
  doc.setFillColor(...cardBg);
  doc.roundedRect(margin, y, contentWidth, 30, 3, 3, "F");

  doc.setFontSize(8);
  doc.setTextColor(...neonBlue);
  doc.setFont("helvetica", "bold");
  doc.text("DELIVERY & ACCESS", margin + 6, y + 7);

  doc.setFontSize(8);
  doc.setTextColor(...textGray);
  doc.setFont("helvetica", "normal");

  if (order.status === "approved") {
    doc.setTextColor(...greenAccent);
    doc.text("✓ Download access granted. You can download your project from the EduNova dashboard.", margin + 6, y + 14);
    doc.setTextColor(...textGray);
    doc.text("This invoice serves as your proof of purchase and delivery confirmation.", margin + 6, y + 20);
    doc.text("For any issues, contact team@edunova.com with your Invoice ID.", margin + 6, y + 26);
  } else if (order.status === "pending") {
    doc.setTextColor(...yellowAccent);
    doc.text("⏳ Your payment is being verified by the EduNova team. Download will be unlocked after approval.", margin + 6, y + 14);
    doc.setTextColor(...textGray);
    doc.text("Typical verification time: 1-24 hours. Contact team@edunova.com for urgent requests.", margin + 6, y + 20);
    doc.text("Do NOT share your payment screenshot with others.", margin + 6, y + 26);
  } else {
    doc.setTextColor(...redAccent);
    doc.text("✗ Payment rejected. Please retry with a valid payment or contact support.", margin + 6, y + 14);
    doc.setTextColor(...textGray);
    doc.text("Email: team@edunova.com — Subject: Payment Issue — Order: " + order.id, margin + 6, y + 20);
    doc.text("Attach your original payment screenshot for faster resolution.", margin + 6, y + 26);
  }

  y += 38;

  // ========== SUPPORT / CONTACT SECTION ==========
  doc.setFillColor(20, 20, 45);
  doc.roundedRect(margin, y, contentWidth, 20, 2, 2, "F");
  
  doc.setFontSize(8);
  doc.setTextColor(...neonBlue);
  doc.setFont("helvetica", "bold");
  doc.text("NEED HELP?", margin + 4, y + 6);
  
  doc.setFontSize(7);
  doc.setTextColor(...textWhite);
  doc.setFont("helvetica", "normal");
  doc.text("Email us at support@edunova.com for delivery questions or project support.", margin + 4, y + 12);
  doc.text("For custom project modifications or milestone updates, please refer to your dashboard.", margin + 4, y + 16);

  y += 28;

  // ========== FOOTER ==========
  doc.setDrawColor(50, 50, 80);
  doc.setLineWidth(0.2);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  doc.setFontSize(7);
  doc.setTextColor(...textDimGray);
  doc.setFont("helvetica", "normal");
  doc.text("This is a computer-generated invoice. No signature is required.", margin, y);
  y += 4;
  doc.text("EduNova — Premium Engineering Project Marketplace | www.edunova.com", margin, y);
  y += 4;
  doc.text(`Generated on: ${new Date().toLocaleString("en-IN")}`, margin, y);

  // ========== SAVE ==========
  const cleanName = order.userName.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_");
  const filename = `EduNova_Invoice_${cleanName}_${invoiceId}.pdf`;
  
  // Extract blob and send to secure backend download API for proper headers
  const blob = doc.output("blob");
  
  import("@/lib/downloadUtils").then(({ secureApiDownload }) => {
    secureApiDownload(blob, filename, "pdf");
  });
}
