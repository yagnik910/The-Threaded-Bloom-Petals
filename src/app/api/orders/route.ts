import { NextRequest, NextResponse } from "next/server";
import { BRAND } from "@/config/brand";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  checkFirstGlowEligibility,
  getOrCreateVisitorId,
  getVisitorIdFromCookie,
  getVisitorMetaFromCookie,
  setVisitorMetaCookie,
} from "@/lib/visitor-auth";
import {
  createOrder,
  findOrderSecure,
  findOrdersByVisitorId,
  getVisitorPrivateState,
  listCoupons,
  listOrders,
  sanitizeOrderForViewer,
  saveVisitorPrivateState,
  updateOrderStatus,
} from "@/lib/store";
import type { OrderRecord, OrderStatus } from "@/types";

async function sendOrderConfirmationEmail(order: OrderRecord) {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey || !order.email) return;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ORDER_FROM_EMAIL || "orders@thethreadedpetals.in",
        to: order.email,
        subject: `Order Confirmed · ${order.orderNumber} (${BRAND.name})`,
        html: `
          <div style="font-family: Georgia, serif; background:#FBF5EC; color:#241B18; padding:32px; border-radius:16px;">
            <h1 style="margin:0 0 8px;">Thank you, ${order.customerName}!</h1>
            <p style="font-family: sans-serif; color:#4F3F39;">Your handcrafted order <strong>${order.orderNumber}</strong> is confirmed for <strong>${order.deliveryDate}</strong> (${order.deliverySlot}).</p>
            <p style="font-family: sans-serif;">Total: <strong>₹${order.total}</strong> (${order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid via Razorpay"})</p>
            ${order.giftMessage ? `<blockquote style="border-left:3px solid #C97A7E; padding-left:12px; font-style:italic;">"${order.giftMessage}"</blockquote>` : ""}
            <p style="font-family: sans-serif; font-size:13px; color:#786660;">With warmth,<br/>${BRAND.name} Studio, ${BRAND.city}</p>
          </div>
        `,
      }),
    });
  } catch {
    // Do not block checkout if email service is unreachable
  }
}

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function GET(req: NextRequest) {
  const mine = req.nextUrl.searchParams.get("mine") === "true";
  if (mine) {
    const visitorId = await getVisitorIdFromCookie();
    if (!visitorId) {
      return NextResponse.json({ orders: [] }, { headers: PRIVATE_HEADERS });
    }
    const orders = await findOrdersByVisitorId(visitorId);
    return NextResponse.json(
      { orders: orders.map((o) => sanitizeOrderForViewer(o, true)) },
      { headers: PRIVATE_HEADERS }
    );
  }

  const orderNumber = req.nextUrl.searchParams.get("orderNumber");
  const phone = req.nextUrl.searchParams.get("phone") || "";
  if (orderNumber) {
    const visitorId = await getVisitorIdFromCookie();
    const isAdmin = await isAdminAuthenticated();
    if (isAdmin) {
      const all = await listOrders();
      return NextResponse.json(
        {
          orders: all
            .filter(
              (o) => o.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase()
            )
            .map((o) => sanitizeOrderForViewer(o, true)),
        },
        { headers: PRIVATE_HEADERS }
      );
    }
    const orders = await findOrderSecure(orderNumber, phone, visitorId);
    return NextResponse.json(
      {
        orders: orders.map((o) =>
          sanitizeOrderForViewer(o, Boolean(visitorId && o.visitorId === visitorId))
        ),
      },
      { headers: PRIVATE_HEADERS }
    );
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }
  const orders = await listOrders();
  return NextResponse.json({ orders }, { headers: PRIVATE_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.customerName || !body.phone || !body.address || !body.items?.length) {
      return NextResponse.json(
        { error: "Customer details, address, and cart items are required." },
        { status: 400 }
      );
    }

    const { visitorId } = await getOrCreateVisitorId();
    const submittedCode = body.couponCode
      ? String(body.couponCode).trim().toUpperCase()
      : undefined;

    let verifiedDiscount = 0;
    let appliedCode: string | undefined;

    if (submittedCode) {
      if (submittedCode === "FIRSTGLOW") {
        const eligibility = await checkFirstGlowEligibility(
          visitorId,
          String(body.phone || "")
        );
        if (!eligibility.eligible) {
          return NextResponse.json(
            {
              error:
                eligibility.reason ||
                "FIRSTGLOW can only be used once by a first-time visitor.",
            },
            { status: 400, headers: PRIVATE_HEADERS }
          );
        }
      }

      const activeCoupons = await listCoupons(false);
      const couponMatch = activeCoupons.find((c) => c.code === submittedCode);
      const numericSubtotal = Number(body.subtotal || 0);
      if (couponMatch && numericSubtotal >= couponMatch.minOrder) {
        const raw =
          couponMatch.discountType === "percent"
            ? Math.round((numericSubtotal * couponMatch.value) / 100)
            : couponMatch.value;
        verifiedDiscount = Math.min(raw, numericSubtotal);
        appliedCode = couponMatch.code;
      }
    }

    const numericSubtotal = Number(body.subtotal || 0);
    const numericDelivery = Number(body.deliveryFee || 0);
    const serverTotal = Math.max(0, numericSubtotal - verifiedDiscount + numericDelivery);

    const orderNumber = `VP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber,
      visitorId,
      customerName: String(body.customerName).trim(),
      phone: String(body.phone).trim(),
      email: body.email ? String(body.email).trim() : undefined,
      address: String(body.address).trim(),
      pincode: String(body.pincode || "").trim(),
      area: body.area ? String(body.area) : undefined,
      deliveryDate: String(body.deliveryDate),
      deliverySlot: String(body.deliverySlot),
      giftMessage: body.giftMessage ? String(body.giftMessage) : undefined,
      hidePriceOnInvoice: Boolean(body.hidePriceOnInvoice),
      sendAsSurprise: Boolean(body.sendAsSurprise),
      paymentMethod: body.paymentMethod === "razorpay" ? "razorpay" : "cod",
      paymentStatus: body.paymentMethod === "razorpay" && body.razorpayPaymentId ? "paid" : "pending",
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      couponCode: appliedCode,
      subtotal: numericSubtotal,
      discount: verifiedDiscount,
      deliveryFee: numericDelivery,
      total: serverTotal,
      status: "Received",
      items: body.items,
      createdAt: new Date().toISOString(),
    };

    const saved = await createOrder(order);

    // Mark first-time welcome coupon as consumed on any completed order by this visitor
    const [cookieMeta, serverState] = await Promise.all([
      getVisitorMetaFromCookie(),
      getVisitorPrivateState(visitorId),
    ]);
    const visitCount = Math.max(
      cookieMeta?.visitCount ?? 1,
      serverState?.visitCount ?? 1
    );
    await saveVisitorPrivateState(visitorId, {
      appliedCoupon: null,
      welcomeSeen: true,
      firstGlowUsed: true,
      visitCount,
    });
    await setVisitorMetaCookie({
      visitCount,
      welcomeShown: true,
      firstGlowUsed: true,
    });

    await sendOrderConfirmationEmail(saved);
    return NextResponse.json(
      { order: sanitizeOrderForViewer(saved, true) },
      { status: 201, headers: PRIVATE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not place order" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, status } = (await req.json()) as { id: string; status: OrderStatus };
  if (!id || !status) {
    return NextResponse.json({ error: "Order id and status are required" }, { status: 400 });
  }
  await updateOrderStatus(id, status);
  return NextResponse.json({ ok: true });
}
