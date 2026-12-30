// Merchant keys belong only to the exported site's server.
export async function linkForOrder(id, total, request = fetch) {
  const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!key || !secret) return null;
  const response = await request("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization:
        "Basic " + Buffer.from(key + ":" + secret).toString("base64"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: total * 100,
      currency: "INR",
      reference_id: id,
      description: "Order " + id,
      notify: { sms: false, email: false },
    }),
  });
  if (!response.ok) throw Error("Payment provider unavailable");
  const { short_url, id: linkId } = await response.json();
  if (!linkId || !short_url || new URL(short_url).protocol !== "https:")
    throw Error("Invalid payment link");
  return { url: short_url, linkId };
}
