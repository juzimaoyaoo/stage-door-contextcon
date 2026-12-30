// site/house.mjs
var rules = [
  "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
  "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
  "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total."
];
function checkedRules(hits) {
  if (!Array.isArray(hits)) throw Error("No policy search results.");
  const found = /* @__PURE__ */ new Set();
  for (const line of hits) {
    if (typeof line !== "string") throw Error("Unreadable policy evidence.");
    if (!/^STAGE07-/i.test(line.trim())) continue;
    if (!rules.includes(line)) throw Error("Policy conflict. Ask the producer to verify the active revision.");
    found.add(line);
  }
  if (found.size !== rules.length) throw Error("Missing policy evidence. Hold for manual review.");
  return [...found];
}
Object.freeze(rules);

// site/engine.mjs
function decide(x, rules2) {
  rules2 = checkedRules(rules2);
  const rule = (name) => rules2.find((t) => t.startsWith("STAGE07-" + name + " |"));
  const cut = (k2, p) => Number(rule(k2)?.match(p)?.[1]);
  const cap = cut("CAP", /over \$(\d+)/), lead = cut("LEAD", /at least (\d+) minutes/), split = cut("SPLIT", /Above \$(\d+)/);
  if (![cap, lead, split].every((v) => v > 0 && isFinite(v))) throw Error("Missing policy evidence. Hold for manual review.");
  if (![x.amount, x.prior, x.minutes, x.quotes].every(Number.isSafeInteger) || !Number.isSafeInteger(x.amount + x.prior) || x.minutes < 0 || x.amount <= 0 || x.quotes <= 0 || x.prior < 0 || typeof x.sign !== "boolean") throw Error("Invalid ticket");
  let trace = [];
  function check(desk, key, seen, stop, reason, next) {
    trace.push({ desk, policy: rule(key), seen, stop, reason, next });
  }
  check("Stage manager", "LEAD", x.minutes + " min before curtain", x.minutes < lead, "The crew needs " + lead + " minutes to set up.", "Bring delivery forward by " + Math.max(0, lead - x.minutes) + " minutes.");
  check("Buyer", "CAP", "$" + x.amount + " with " + x.quotes + " quote" + (x.quotes === 1 ? "" : "s"), x.amount > cap && x.quotes < 2, "Orders above $" + cap + " need two quotes.", "Collect one more independent quote.");
  check("Producer", "SPLIT", "$" + x.prior + " + $" + x.amount + " = $" + (x.amount + x.prior) + (x.sign ? " · signed" : " · unsigned"), x.amount + x.prior > split && !x.sign, "Spending above $" + split + " per vendor for this show needs a producer signature.", "Get producer sign-off on the combined amount.");
  const k = trace.findIndex((t) => t.stop);
  return { result: k < 0 ? "Release" : ["Delivery", "Quotes", "Sign off"][k], trace };
}

// site/revision.mjs
function requireThat(ok, msg) {
  if (!ok) throw Error(msg);
}
function fields(x, names) {
  requireThat(x && Object.getPrototypeOf(x) === Object.prototype && Object.keys(x).sort().join(",") === names.split(" ").sort().join(","), "Unexpected record fields");
}
function review(docs, expect, policies) {
  const rules2 = checkedRules(policies);
  requireThat(Array.isArray(docs) && docs.length === expect && [1, 2].includes(expect), "Need the complete revision history");
  const records = [...docs].sort((a, b) => a.version - b.version);
  return records.map((x, i) => {
    fields(x, "ticket vendor item show currency prior quotes minutes sign version amount replaces");
    const v = i + 1;
    requireThat(x.version === v && x.replaces === (i || null), "Broken revision sequence");
    const anchor = records[0];
    for (const key of ["ticket", "item", "currency", "vendor", "show", "prior", "minutes", "quotes", "sign"]) {
      requireThat(x[key] === anchor[key], "Scope changed. Review the original order.");
    }
    requireThat([x.ticket, x.item, x.show, x.vendor].every((t) => typeof t === "string" && t.trim()) && x.currency === "USD", "Missing scope or wrong currency");
    const result = decide(x, rules2);
    return { version: v, amount: x.amount, total: x.prior + x.amount, blocks: result.trace.filter((t) => t.stop).map((t) => t.desk), first: result.result, checks: result.trace.map((t) => ({ desk: t.desk, fact: t.seen, rule: t.policy, stop: t.stop })) };
  });
}

// site/reader.mjs
var fixed = "ticket vendor item show currency prior quotes minutes sign version amount replaces".split(" ").sort().join("|");
var word = (v) => typeof v === "string" && v.length > 0 && v.length < 100 && v.trim().length > 0;
function order(x, scope, revision) {
  requireThat(x && Object.keys(x).sort().join("|") === fixed, "Incomplete order fields");
  for (const key of ["ticket", "vendor", "show", "item"]) requireThat(x[key] === scope[key], "Wrong job");
  requireThat(x.currency === "USD" && x.version === revision && x.replaces === (revision === 1 ? null : revision - 1), "Wrong revision");
  requireThat(Number.isSafeInteger(x.prior + x.amount) && typeof x.sign === "boolean", "Invalid figure");
  return x;
}
function* readShift(input) {
  const { scope, via } = input;
  requireThat(scope && ["ticket", "vendor", "show", "item"].every((k) => word(scope[k])) && scope.expected === 2, "Missing dispatch brief");
  let orders = [], rules2;
  if (via === "memory") {
    const seen = /* @__PURE__ */ new Set();
    for (let v = 1; v <= scope.expected; v++) {
      const key = ["Spot", "redacted", scope.ticket.replace("-", ""), scope.show, scope.vendor, "revision", v, "ledger", "pointer", ""].join(" ");
      const hits = yield { name: "context_search", query: key, force_source: "memory", limit: 12 };
      requireThat(Array.isArray(hits) && hits.every(word), "Malformed memory result");
      const matching = new Set(hits.filter((x) => x.startsWith(key)));
      requireThat(matching.size === 1, "Need one distinct reference for revision " + v);
      const token = [...matching][0].slice(key.length);
      requireThat(word(token) && !seen.has(token) && !/[\s]/.test(token), "Bad or repeated file reference");
      seen.add(token);
      const file = yield { name: "artifact_get", token };
      orders.push(order(file, scope, v));
    }
    rules2 = yield { name: "context_search", query: "STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses", force_source: "memory", limit: 12 };
  } else {
    requireThat(["manual", "stale"].includes(via), "Unsupported delivery");
    const bundle = yield { name: "local_handoff" };
    const n = via === "stale" ? 1 : scope.expected;
    requireThat(Array.isArray(bundle?.orders) && bundle.orders.length === n, "Incomplete package");
    orders = bundle.orders.map((x, i) => order(x, scope, i + 1));
    rules2 = bundle.rules;
  }
  const count = via === "stale" ? 1 : scope.expected;
  const decisions = review(orders, count, checkedRules(rules2));
  return { kind: via === "stale" ? "unsafe comparison" : "review", decisions };
}
function drive(generator, reply) {
  try {
    const result = generator.next(reply);
    return result.done ? { result: result.value } : { request: result.value };
  } catch (error) {
    return { stop: error.message };
  }
}

// viewer/reader-worker.mjs
var reader;
if (!process.permission || process.permission.has("fs.write") || process.permission.has("child") || process.permission.has("fs.read", __dirname + "/relay.json") || process.permission.has("fs.read", __dirname + "/measured.json")) throw Error("Use the restricted runner.");
process.on("message", (msg) => {
  if (!reader) reader = readShift(msg.brief);
  const reply = drive(reader, msg.response);
  process.send(reply, () => {
    if (!reply.request) process.disconnect();
  });
});
