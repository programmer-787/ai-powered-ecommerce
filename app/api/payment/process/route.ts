import { NextRequest, NextResponse } from "next/server";
import { easypaisaService } from "@/lib/payments/easypaisa/service";
import { createPaymentRecord, getPaymentByReference, updatePaymentStatus } from "@/lib/payments/payments";
import { createOrder } from "@/lib/firebase/orders";
import type { Order, OrderItem, ShippingAddress } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      items,
      shippingAddress,
      paymentMethod,
      email,
      subtotal,
      tax,
      shipping,
      total,
    } = body;

    if (!items || !shippingAddress || !email || !total) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Generate unique reference number
    const referenceNumber = `EP-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create order in Firestore first (pending status)
    const orderData: Omit<Order, "id" | "createdAt" | "updatedAt"> = {
      userId: body.userId,
      email,
      items: items as OrderItem[],
      subtotal,
      tax,
      shipping,
      total,
      shippingAddress: shippingAddress as ShippingAddress,
      paymentMethod: paymentMethod as "card" | "paypal" | "apple_pay" | "easypaisa",
      status: "pending",
    };

    const orderId = await createOrder(orderData);

    // Handle Easypaisa payment
    if (paymentMethod === "easypaisa") {
      try {
        // Initialize Easypaisa payment
        const paymentResponse = await easypaisaService.initiatePayment({
          amount: total.toFixed(2),
          currency: "PKR",
          productId: orderId,
          productTitle: `Order #${orderId.slice(-8).toUpperCase()}`,
          returnUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/payment/easypaisa/success?ref=${referenceNumber}`,
          webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/payment/easypaisa/webhook`,
          referenceNumber,
          storeId: process.env.EASYPAISA_SANDBOX_STORE_ID || "",
          additionalInfo: {
            firstName: shippingAddress.firstName,
            lastName: shippingAddress.lastName,
            phone: shippingAddress.phone,
            email,
            address: shippingAddress.address1,
            city: shippingAddress.city,
            country: shippingAddress.country,
          },
        });

        // Create payment record
        await createPaymentRecord({
          orderId,
          userId: body.userId,
          method: "easypaisa",
          amount: total,
          currency: "PKR",
          status: "pending",
          referenceNumber,
          easypaisaData: {
            checkoutUrl: paymentResponse.data?.checkoutUrl,
            statusMessage: paymentResponse.statusMessage,
          },
        });

        return NextResponse.json({
          success: true,
          orderId,
          referenceNumber,
          paymentUrl: paymentResponse.data?.checkoutUrl,
          message: "Please complete payment on Easypaisa",
        });
      } catch (error) {
        console.error("Easypaisa payment error:", error);
        
        // Create failed payment record
        await createPaymentRecord({
          orderId,
          userId: body.userId,
          method: "easypaisa",
          amount: total,
          currency: "PKR",
          status: "failed",
          referenceNumber,
        });

        return NextResponse.json(
          { error: "Failed to initialize Easypaisa payment. Please try another payment method." },
          { status: 500 }
        );
      }
    }

    // For other payment methods (card, paypal, apple_pay)
    // In production, integrate with respective payment gateways
    await createPaymentRecord({
      orderId,
      userId: body.userId,
      method: paymentMethod as "card" | "paypal" | "apple_pay",
      amount: total,
      currency: "USD",
      status: "pending",
      referenceNumber,
    });

    return NextResponse.json({
      success: true,
      orderId,
      referenceNumber,
      message: "Order created successfully",
    });
  } catch (error) {
    console.error("Payment processing error:", error);
    return NextResponse.json(
      { error: "Failed to process payment" },
      { status: 500 }
    );
  }
}
