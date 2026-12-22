

const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase environment variables are missing.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function savePaidOrder(order, payment, items) {
  const { data, error } = await supabase
    .from("orders")
    .insert([
      {
        order_id: order.id,
        payment_id: payment.id,
        amount: payment.amount,
        status: "paid"
      }
    ])
    .select();

  if (error) {
    console.error("Supabase order insert failed:", error);
    throw error;
  }

  return data[0];
}

module.exports = { savePaidOrder };
= { savePaidOrder };
