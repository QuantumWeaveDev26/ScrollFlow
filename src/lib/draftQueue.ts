import { after } from "next/server";
type Job = {
  state: "waiting" | "writing" | "done" | "failed";
  expires: number;
  result?: unknown;
  status?: number;
  controller: AbortController;
};
const jobs = new Map<string, Job>();
let tail = Promise.resolve();
function sweep() {
  for (const [key, job] of jobs)
    if (job.expires < Date.now()) {
      job.controller.abort();
      jobs.delete(key);
    }
}
export function queueDraft(work: (signal: AbortSignal) => Promise<Response>) {
  sweep();
  if ([...jobs.values()].filter((j) => !j.status).length >= 5)
    return Response.json(
      { error: "The queue is full. Try again in a few minutes." },
      { status: 429 },
    );
  const ticket = crypto.randomUUID();
  const job: Job = {
    state: "waiting",
    expires: Date.now() + 20 * 60000,
    controller: new AbortController(),
  };
  jobs.set(ticket, job);
  const task = tail.then(async () => {
    if (job.controller.signal.aborted) return;
    job.state = "writing";
    try {
      const res = await work(job.controller.signal);
      job.result = await res.json();
      job.status = res.status;
      job.state = res.ok ? "done" : "failed";
    } catch {
      job.status = 503;
      job.state = "failed";
      job.result = { error: "Writing stopped. Please retry." };
    }
    job.expires = Date.now() + 10 * 60000;
    const timer = setTimeout(() => jobs.delete(ticket), 601000);
    timer.unref();
  });
  tail = task.catch(() => {});
  after(() => task);
  return Response.json({ ticket }, { status: 202 });
}
export function poll(ticket: string, cancel: boolean) {
  sweep();
  const j = jobs.get(ticket);
  if (!j)
    return Response.json(
      { error: "This draft expired. Please create a new preview." },
      { status: 410 },
    );
  if (cancel) {
    jobs.delete(ticket);
    j.controller.abort();
    return Response.json({ cancelled: true });
  }
  return Response.json(j.result ?? { state: j.state }, {
    status: j.status ?? 202,
    headers: { "Cache-Control": "no-store" },
  });
}
