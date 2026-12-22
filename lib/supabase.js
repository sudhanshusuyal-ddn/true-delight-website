

async function savePaidOrder(order, payment) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.SUPABASE_URL;

  const response = await fetch(`${url}/rest/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": key,
      "Authorization": `Bearer ${key}`,
      "Prefer": "return=representation"
    },
    body: JSON.stringify([{
      order_number: order.id,
      customer_name: order.notes?.customer_name || "",
      phone: order.notes?.customer_phone || "",
      delivery_address: [
        order.notes?.street_address,
        order.notes?.city,
        order.notes?.state,
        order.notes?.postal_code
      ].filter(Boolean).join(", "),
      item: order.notes?.item_summary || `${order.notes?.product || "Plain Tofu"} x ${order.notes?.quantity || "1"}`,
      total_amount: payment.amount / 100,
      payment_id: payment.id,
      payment_status: "paid",
      order_status: "processing"
    }])
  });

  const result = await response.json();

  if (!response.ok) {
    console.error("Supabase insert failed:", result);
    throw new Error("Order could not be saved.");
  }

  return result[0];
}

module.exports = { savePaidOrder };
module.exports = { savePaidOrder };
