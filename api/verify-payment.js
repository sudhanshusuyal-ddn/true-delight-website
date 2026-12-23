
const { savePaidOrder } = require("../lib/supabase");

const {
  cors,
  parseBody,
  razorpayAuth,
  razorpayCredentials,
  respond,
  validateItems,
  verifySignature
} = require("../lib/razorpay");

const DISCOUNT_PERCENT = 20;

module.exports = async function verifyPayment(req, res) {
  if (!cors(req, res)) {
    return respond(res, 403, {
      error: "Origin is not allowed."
    });
  }

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return respond(res, 405, {
      error: "Method not allowed."
    });
  }

  const credentials = razorpayCredentials();

  if (!credentials) {
    return respond(res, 503, {
      error: "Payments are not configured."
    });
  }

  const body = parseBody(req.body);
  const item = validateItems(body?.items);
  const { orderId, paymentId, signature } = body || {};

  if (
    !item ||
    typeof orderId !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(orderId) ||
    typeof paymentId !== "string" ||
    !/^pay_[A-Za-z0-9]+$/.test(paymentId)
  ) {
    return respond(res, 400, {
      error: "Payment details are invalid."
    });
  }

  if (
    !verifySignature(
      orderId,
      paymentId,
      signature,
      credentials.keySecret
    )
  ) {
    return respond(res, 400, {
      error: "Payment signature could not be verified."
    });
  }

  const authorization = razorpayAuth(
    credentials.keyId,
    credentials.keySecret
  );

  try {
    const [orderResponse, paymentResponse] = await Promise.all([
      fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`,
        { headers: { Authorization: authorization } }
      ),
      fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
        { headers: { Authorization: authorization } }
      )
    ]);

    if (!orderResponse.ok || !paymentResponse.ok) {
      return respond(res, 502, {
        error: "Could not verify payment. Please contact support."
      });
    }

    const [order, payment] = await Promise.all([
      orderResponse.json(),
      paymentResponse.json()
    ]);

    const notes = order.notes || {};
    const couponCode = notes.coupon_code;

    if (couponCode !== "TOFU20" && couponCode !== "NONE") {
      return respond(res, 400, {
        error: "Invalid order coupon information."
      });
    }

    // Use server-calculated product subtotal and delivery.
    const subtotal = item.subtotal;
    const deliveryCharge = item.deliveryCharge;

    const discount = couponCode === "TOFU20"
      ? Math.round(subtotal * DISCOUNT_PERCENT / 100)
      : 0;

    const expectedAmount =
      subtotal - discount + deliveryCharge;

    const validNotes =
      notes.subtotal_paise === String(subtotal) &&
      notes.discount_paise === String(discount) &&
      notes.delivery_paise === String(deliveryCharge) &&
      notes.final_amount_paise === String(expectedAmount) &&
      notes.item_summary === item.summary &&
      notes.quantity === String(item.quantity);

    const paymentIsValid =
      validNotes &&
      order.id === orderId &&
      order.amount === expectedAmount &&
      order.currency === "INR" &&
      payment.id === paymentId &&
      payment.order_id === orderId &&
      payment.amount === expectedAmount &&
      payment.currency === "INR" &&
      payment.status === "captured";

    if (!paymentIsValid) {
      return respond(res, 400, {
        error: "Payment amount or order verification failed."
      });
    }

    await savePaidOrder(order, payment);

    return respond(res, 200, {
      verified: true,
      saved: true,
      orderId,
      paymentId,
      amount: payment.amount,
      currency: payment.currency,
      couponCode: couponCode === "NONE" ? null : couponCode,
      discount
    });

  } catch (error) {
    console.error(
      "Payment verification or order saving failed:",
      error
    );

    return respond(res, 500, {
      error: "Payment was captured, but order processing needs attention."
    });
  }
};
