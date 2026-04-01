import { NextRequest, NextResponse } from "next/server";
import { getPaymentByReference, updatePaymentStatus } from "@/lib/payments/payments";
import { updateOrderStatus } from "@/lib/firebase/orders";

/**
 * Easypaisa Webhook Handler
 * Called by Easypaisa when payment status changes
 */
export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature (implement signature verification in production)
    const signature = request.headers.get("x-easypaisa-signature");
    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    const body = await request.json();
    const { transactionId, referenceNumber, status, amount, timestamp } = body;

    // Find payment record
    const payment = await getPaymentByReference(referenceNumber);
    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    // Update payment status based on Easypaisa response
    let newStatus: "completed" | "failed" | "pending" = "pending";
    if (status === "SUCCESS") {
      newStatus = "completed";
    } else if (status === "FAILED") {
      newStatus = "failed";
    }

    await updatePaymentStatus(payment.id, newStatus, {
      transactionId,
      easypaisaData: {
        ...payment.easypaisaData,
        statusMessage: status,
      },
    });

    // Update order status
    if (newStatus === "completed") {
      await updateOrderStatus(payment.orderId, "processing");
    } else if (newStatus === "failed") {
      await updateOrderStatus(payment.orderId, "cancelled");
    }

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  // For webhook verification
  return NextResponse.json({ status: "ok" });
}
