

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
      order_id: order.id,
      payment_id: payment.id,
      customer_name: order.notes?.customer_name || "",
      phone: order.notes?.customer_phone || "",
      amount: payment.amount,
      status: "paid"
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
