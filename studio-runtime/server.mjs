import { linkForOrder } from "./pay.mjs";
import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
mkdirSync("records", { recursive: true });
const db = new DatabaseSync("records/site.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, kind TEXT, email TEXT, details TEXT, total INTEGER)",
);
const checkout = !!(
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
);
db.exec(
  "CREATE TABLE IF NOT EXISTS payment_links(order_id TEXT PRIMARY KEY,link_id TEXT)",
);
const products = JSON.parse(readFileSync("products.json", "utf8"));
const mime = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  png: "image/png",
  webm: "video/webm",
  obj: "text/plain",
  xml: "application/xml",
};
const server = createServer(async (req, res) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  function send(code, obj) {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(obj));
  }
  try {
    const host = req.headers.host;
    if (
      !process.env.PUBLIC_SITE &&
      host !== "127.0.0.1:" + server.address().port
    )
      return send(403, {});
    const path = req.url.split("?")[0];
    if (req.method === "GET") {
      const name = path === "/" ? "index.html" : path.slice(1);
      if (!/^[a-z0-9-]+\.(html|js|css|png|webm|obj|xml)$/.test(name))
        return send(404, {});
      let data = readFileSync("public/" + name);
      if (checkout && name === "shop.html")
        data = Buffer.from(
          data
            .toString()
            .replace(
              "Order request only. No payment will be collected.",
              "Continue to Razorpay to complete payment.",
            )
            .replace("Place order", "Continue to payment"),
        );
      res.writeHead(200, { "Content-Type": mime[name.split(".")[1]] });
      return res.end(data);
    }
    if (req.method !== "POST" || !["/contact", "/order"].includes(path))
      return send(404, {});
    if (
      req.headers.origin !== (process.env.PUBLIC_SITE || "http://" + host) ||
      req.headers["content-type"] !== "application/json"
    )
      return send(403, {});
    let raw = "";
    for await (const chunk of req.setEncoding("utf8")) {
      raw += chunk;
      if (raw.length > 8000) return send(413, {});
    }
    const { email, details, cart } = JSON.parse(raw);
    if (
      typeof email !== "string" ||
      email.length > 200 ||
      !/^\S+@\S+\.\S+$/.test(email)
    )
      throw Error();
    let total = 0,
      record = details;
    if (path === "/order") {
      if (
        !Array.isArray(cart) ||
        cart.length !== products.length ||
        !cart.some(Boolean)
      )
        throw Error();
      record = JSON.stringify(
        products.map((p, i) => {
          const qty = cart[i];
          if (!Number.isInteger(qty) || qty < 0 || qty > 99) throw Error();
          total += qty * p.price;
          return { ...p, qty };
        }),
      );
    } else if (
      typeof details !== "string" ||
      !details.trim() ||
      details.length > 2000
    )
      throw Error();
    const id = randomUUID();
    db.prepare(
      "INSERT INTO requests(id,kind,email,details,total) VALUES (?,?,?,?,?)",
    ).run(id, path.slice(1), email, record, total);
    if (checkout && path === "/order") {
      try {
        const payment = await linkForOrder(id, total);
        db.prepare("INSERT INTO payment_links VALUES (?,?)").run(
          id,
          payment.linkId,
        );
        return send(201, { id, total, payment: payment.url });
      } catch {
        return send(201, { id, total, paymentUnavailable: true });
      }
    }
    send(201, { id, total });
  } catch {
    send(req.method === "GET" ? 404 : 400, { error: "Invalid request" });
  }
});
server.listen(
  Number(process.env.PORT ?? 8080),
  process.env.PUBLIC_SITE ? "0.0.0.0" : "127.0.0.1",
  () => {
    const url = "http://127.0.0.1:" + server.address().port;
    if (process.send) process.send(url);
    else console.log(url);
  },
);
if (process.env.PREVIEW) setTimeout(() => server.close(), 7200000).unref();
