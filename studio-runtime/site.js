const form = document.querySelector("form");
const output = document.querySelector("output");
const inputs = Array.from(document.querySelectorAll("[data-price]"));
const cart = () => inputs.map((el) => Number(el.value));
function recalc() {
  const total = inputs.reduce(
    (sum, el) => sum + Number(el.value) * Number(el.dataset.price),
    0,
  );
  document.querySelector("#total").textContent =
    "₹" + total.toLocaleString("en-IN");
}
inputs.forEach((el) => el.addEventListener("input", recalc));
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  if (inputs.length && !cart().some(Boolean)) {
    output.textContent = "Choose a quantity first.";
    return;
  }
  button.disabled = true;
  try {
    const values = Object.fromEntries(new FormData(form));
    if (form.dataset.request) {
      values.details = [
        document.querySelector("h1").textContent,
        ...Array.from(
          form.querySelectorAll("input[name^=field]"),
          (input) => input.closest("label").textContent + ": " + input.value,
        ),
      ].join("\n");
    }
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        cart: cart(),
      }),
    });
    if (!response.ok) throw Error();
    const receipt = await response.json();
    if (receipt.payment) {
      location.assign(receipt.payment);
      return;
    }
    output.textContent = receipt.paymentUnavailable
      ? "Order saved. Payment unavailable. Reference " + receipt.id
      : (inputs.length
          ? "Order received. No payment taken. "
          : form.dataset.request
            ? "Request received. "
            : "Message received. ") + receipt.id.slice(0, 8);
    form.reset();
    if (inputs.length) recalc();
  } catch {
    output.textContent = "Submission failed. Check your entries and try again.";
  } finally {
    button.disabled = false;
  }
});
const video = document.querySelector("video");
if (video && !matchMedia("(prefers-reduced-motion: reduce)").matches)
  video.play().catch(() => {});
