import { jsPDF } from "jspdf";
import type { Order } from "./types";
import { formatDate } from "./format";

export function downloadOrderInvoicePdf(order: Order) {
  const doc = new jsPDF();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text("SobujBox", 20, 20);
  doc.setFontSize(10);
  doc.setTextColor(56, 189, 248);
  doc.text("FARM-TO-HOME HARVEST PRE-ORDER INVOICE", 20, 28);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Transaction ID: ${order.tranId}`, 20, 52);
  doc.text(`Order Date: ${formatDate(order.createdAt)}`, 20, 60);
  doc.text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 140, 52);
  doc.text(`Order Status: ${order.status.toUpperCase()}`, 140, 60);

  doc.setDrawColor(226, 232, 240);
  doc.line(20, 68, 190, 68);

  doc.setFontSize(11);
  doc.text("Buyer Details:", 20, 78);
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(order.buyerName, 20, 86);
  doc.text(order.buyerEmail, 20, 93);
  doc.text(order.buyerPhone, 20, 100);
  doc.text(`${order.deliveryAddress}, ${order.deliveryDistrict}`, 20, 107);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text("Item", 20, 125);
  doc.text("Qty", 120, 125);
  doc.text("Rate", 145, 125);
  doc.text("Total", 170, 125);
  doc.line(20, 129, 190, 129);

  doc.setFontSize(10);
  doc.text(order.batchTitle.slice(0, 46), 20, 138);
  doc.text(`${order.quantityKg} kg`, 120, 138);
  doc.text(`BDT ${order.pricePerKg}`, 145, 138);
  doc.text(`BDT ${order.quantityKg * order.pricePerKg}`, 170, 138);

  doc.text("Flat Delivery Charge", 20, 148);
  doc.text(`BDT ${order.deliveryCharge}`, 170, 148);

  doc.line(20, 156, 190, 156);
  doc.setFontSize(12);
  doc.setTextColor(249, 115, 22);
  doc.text("Total Paid:", 120, 166);
  doc.text(`BDT ${order.totalAmount}`, 170, 166);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Thank you for supporting verified Bangladesh farmer cooperatives.", 20, 190);
  doc.text(`Farm Cooperative: ${order.farmName} | Harvest Date: ${formatDate(order.harvestDate)}`, 20, 197);

  doc.save(`SobujBox-Invoice-${order.tranId}.pdf`);
}
