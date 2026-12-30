var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// viewer/verify-worker.mjs
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_strict = __toESM(require("node:assert/strict"), 1);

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
var examples = [
  ["Backdrop rental", "North", 520, 1, 70, 0, false, "Quotes"],
  ["Haze fluid", "Vale", 310, 1, 70, 465, false, "Sign off"],
  ["Chorus scarves", "Hatch", 500, 1, 30, 250, false, "Release"],
  ["Ticket paper", "Type", 110, 1, 26, 0, false, "Delivery"],
  ["Spare headset", "North", 590, 2, 42, 0, false, "Release"],
  ["Light gels", "Vale", 380, 1, 30, 465, true, "Release"],
  ["Rolling riser", "Lift", 745, 2, 16, 210, false, "Delivery"],
  ["Music stands", "Loop", 501, 1, 30, 0, false, "Quotes"],
  ["Wardrobe repair", "Hatch", 289, 1, 88, 500, false, "Sign off"],
  ["Paint touch-up", "North", 40, 1, 39, 700, false, "Release"],
  ["Flooring", "Lift", 612, 2, 31, 196, true, "Release"],
  ["Seat numbers", "Type", 82, 1, 28, 110, false, "Delivery"]
].map(([item, vendor, amount, quotes, minutes, prior, sign, expected], i) => ({ ticket: "SD-" + (101 + i), item, vendor, amount, quotes, minutes, prior, sign, expected }));
function decide(x, rules2) {
  rules2 = checkedRules(rules2);
  const rule = (name) => rules2.find((t) => t.startsWith("STAGE07-" + name + " |"));
  const cut = (k2, p) => Number(rule(k2)?.match(p)?.[1]);
  const cap = cut("CAP", /over \$(\d+)/), lead = cut("LEAD", /at least (\d+) minutes/), split = cut("SPLIT", /Above \$(\d+)/);
  if (![cap, lead, split].every((v) => v > 0 && isFinite(v))) throw Error("Missing policy evidence. Hold for manual review.");
  if (![x.amount, x.prior, x.minutes, x.quotes].every(Number.isSafeInteger) || !Number.isSafeInteger(x.amount + x.prior) || x.minutes < 0 || x.amount <= 0 || x.quotes <= 0 || x.prior < 0 || typeof x.sign !== "boolean") throw Error("Invalid ticket");
  let trace = [];
  function check(desk, key2, seen, stop, reason, next) {
    trace.push({ desk, policy: rule(key2), seen, stop, reason, next });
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
var valid = (x) => Number.isSafeInteger(x) && x >= 0;
function fields(x, names) {
  requireThat(x && Object.getPrototypeOf(x) === Object.prototype && Object.keys(x).sort().join(",") === names.split(" ").sort().join(","), "Unexpected record fields");
}
function orderAt(version) {
  const fields2 = { ticket: "SD-113", vendor: "Finch", item: "Follow spot", show: "Encore", currency: "USD", prior: 250, quotes: 1, minutes: 45, sign: false };
  requireThat([1, 2].includes(version), "Unknown revision");
  return { ...fields2, version, amount: version === 1 ? 500 : 501, replaces: version === 1 ? null : 1 };
}
function compare(v, w) {
  return JSON.stringify(v) === JSON.stringify(w);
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
    for (const key2 of ["ticket", "item", "currency", "vendor", "show", "prior", "minutes", "quotes", "sign"]) {
      requireThat(x[key2] === anchor[key2], "Scope changed. Review the original order.");
    }
    requireThat([x.ticket, x.item, x.show, x.vendor].every((t) => typeof t === "string" && t.trim()) && x.currency === "USD", "Missing scope or wrong currency");
    const result = decide(x, rules2);
    return { version: v, amount: x.amount, total: x.prior + x.amount, blocks: result.trace.filter((t) => t.stop).map((t) => t.desk), first: result.result, checks: result.trace.map((t) => ({ desk: t.desk, fact: t.seen, rule: t.policy, stop: t.stop })) };
  });
}
function verifyPackage(capture) {
  fields(capture, "simulation independentSessions runs");
  requireThat(capture.simulation === true && capture.independentSessions === true && capture.runs.length === 3, "Missing conversations");
  const roles = ["request", "amend", "review"];
  const templates = [
    ["conversation_create", "artifact_put", "memory_add"],
    ["conversation_create", "context_search", "artifact_get", "artifact_put", "memory_add"],
    ["conversation_create", "context_search", "artifact_get", "context_search", "artifact_get", "context_search"]
  ];
  for (const [k, q] of capture.runs.entries()) {
    fields(q, "role calls output");
    requireThat(q.role === roles[k], "Wrong handoff order");
    const order2 = [...templates[k], "conversation_add_message", "conversation_get"];
    for (const [j, call] of q.calls.entries()) {
      fields(call, "name ms");
      requireThat(valid(call.ms) && call.name === (order2[j] || "conversation_get"), "Incomplete call log");
    }
    requireThat(q.calls.length >= order2.length, "Missing readback");
  }
  const [open, change, desk] = capture.runs.map((r) => r.output);
  requireThat(compare(open, orderAt(1)) && compare(change, orderAt(2)), "Unverified ticket values");
  fields(desk, "input policies decisions");
  requireThat(compare(desk.input, [open, change]), "Reader saw different revisions");
  requireThat(desk.policies.length === 3 && new Set(desk.policies).size === 3, "Policy count");
  const answer = review([open, change], 2, desk.policies);
  requireThat(compare(answer, desk.decisions), "Replayed result differs");
  return answer;
}

// site/reader.mjs
var fixed = "ticket vendor item show currency prior quotes minutes sign version amount replaces".split(" ").sort().join("|");
var word = (v) => typeof v === "string" && v.length > 0 && v.length < 100 && v.trim().length > 0;
function order(x, scope, revision) {
  requireThat(x && Object.keys(x).sort().join("|") === fixed, "Incomplete order fields");
  for (const key2 of ["ticket", "vendor", "show", "item"]) requireThat(x[key2] === scope[key2], "Wrong job");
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
      const key2 = ["Spot", "redacted", scope.ticket.replace("-", ""), scope.show, scope.vendor, "revision", v, "ledger", "pointer", ""].join(" ");
      const hits = yield { name: "context_search", query: key2, force_source: "memory", limit: 12 };
      requireThat(Array.isArray(hits) && hits.every(word), "Malformed memory result");
      const matching = new Set(hits.filter((x) => x.startsWith(key2)));
      requireThat(matching.size === 1, "Need one distinct reference for revision " + v);
      const token = [...matching][0].slice(key2.length);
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

// site/reconcile-mcp.mjs
function same(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
}

// site/two-days.mjs
var sequence = [
  "conversation_get",
  "conversation_get",
  "conversation_get",
  "context_search",
  "artifact_get",
  "context_search",
  "artifact_get",
  "context_search"
];
var labels = [
  "Request turn",
  "Amendment turn",
  "Review turn",
  "Original pointer",
  "Original quote",
  "Replacement pointer",
  "Replacement quote",
  "House rules"
];
var dates = ["27 Dec 2026", "29 Dec 2026 · 22:53 UTC+8"];
function compareDays(relay, measured) {
  const original = verifyPackage(relay).map(({ version, total, blocks }) => ({ version, total, blocks }));
  const calls2 = sequence.map((name, i) => ({ name, ms: [3862, 1e3, 2701, 1993, 270, 1282, 493, 1366][i] }));
  const expected = {
    mode: "live readback",
    ticket: "SD-113",
    simulation: true,
    matchedTitles: 3,
    matchedTurns: 3,
    matchedArtifacts: 2,
    matchedPolicies: 3,
    decisions: original,
    calls: calls2
  };
  requireThat(same(expected, measured), "The second readback does not reconcile with the released evidence.");
  const parts = measured.calls.map((c, i) => ({ ...c, label: labels[i] }));
  const groups = [["Three conversations", 0, 3], ["Two artifacts via memory", 3, 7], ["Three rules", 7, 8]].map(([label, first, end]) => ({ label, ms: parts.slice(first, end).reduce((n, c) => n + c.ms, 0), first, end }));
  return { parts, groups, ms: groups.reduce((n, g) => n + g.ms, 0), original, matched: measured.decisions };
}

// site/crosscheck.mjs
var timings = [2354, 336, 557, 435, 1537, 558, 583, 2160, 2967, 742, 270, 581, 1183, 309, 531, 537, 399, 1167, 1202, 294, 1076, 348, 742, 773, 511, 613, 445, 557];
var conditions = ["archive", "missing", "stale", "manual"];
var labelsByCase = { archive: "Retrieve both versions", missing: "Remove the second reference", stale: "Trust the old file", manual: "Hand over both files" };
var same2 = (x, y) => JSON.stringify(x) === JSON.stringify(y);
var copy = (x) => JSON.parse(JSON.stringify(x));
function validate({ relay, measured }) {
  const days = compareDays(relay, measured);
  requireThat(same2(relay.runs.map((x) => x.calls.length), [7, 10, 11]) && same2(relay.runs.flatMap((x) => x.calls.map((c) => c.ms)), timings), "Capture timing mismatch");
  requireThat(same2(Object.keys(relay), ["simulation", "independentSessions", "runs"]), "Unexpected archive format");
  return days;
}
function brief(which) {
  requireThat(conditions.includes(which), "Unknown control");
  return { scope: { ticket: "SD-113", show: "Encore", item: "Follow spot", vendor: "Finch", expected: 2 }, via: ["missing", "archive"].includes(which) ? "memory" : which };
}
var key = (v) => "Spot redacted SD113 Encore Finch revision " + v + " ledger pointer ";
function transport(relay, which, q, step) {
  const orders = relay.runs.slice(0, 2).map((r) => r.output);
  const rules2 = relay.runs[2].output.policies;
  if (["manual", "stale"].includes(which)) {
    requireThat(!step && q.name === "local_handoff", "Unexpected request for local documents");
    return copy({ orders: orders.slice(0, which === "manual" ? 2 : 1), rules: rules2 });
  }
  requireThat(step < 5, "Unexpected extra read");
  if (step % 2) {
    requireThat(q.name === "artifact_get" && q.token === "local-" + (step + 1) / 2, "Unexpected artifact");
    return copy(orders[(step - 1) / 2]);
  }
  requireThat(q.name === "context_search" && q.force_source === "memory" && q.limit === 12, "Unexpected search");
  if (step === 4) {
    requireThat(q.query === "STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses", "Unexpected policy query");
    return copy(rules2);
  }
  const v = step / 2 + 1;
  requireThat(q.query === key(v), "Wrong retrieval cue");
  return which === "missing" && v === 2 ? [] : [key(v) + "local-" + v];
}
function run(data2, which) {
  const generator = readShift(brief(which)), events = [];
  let step = drive(generator);
  while (step.request) {
    const response = transport(data2.relay, which, step.request, events.length);
    events.push({ request: step.request, response });
    step = drive(generator, response);
  }
  return { which, events, ...step };
}
function verify(data2) {
  const days = validate(data2);
  const [archive, missing, stale, manual] = conditions.map((k) => run(data2, k));
  const original = data2.relay.runs[2].output.decisions;
  requireThat(same2(archive.result.decisions, original) && same2(archive.result, manual.result), "Archive and complete file control disagree");
  requireThat(same2(stale.result.decisions, [original[0]]) && stale.result.kind === "unsafe comparison", "Invalid stale control");
  requireThat(missing.events.length === 3 && missing.stop === "Need one distinct reference for revision 2" && !missing.result, "A missing pointer produced a decision");
  return { days, archive, missing, stale, manual };
}
var moods = ["Order entered", "Quote replaced", "Final review", "Later readback"];
var methods = [
  ["Create the request conversation", "Store the first quote", "Leave its memory reference", "Save the original turn"],
  ["Create the amendment conversation", "Find the first reference", "Read the first quote", "Store the new quote", "Leave its memory reference", "Save the amendment turn"],
  ["Create the reviewer conversation", "Find the first reference", "Read the first quote", "Find the new reference", "Read the new quote", "Find the house rules", "Save both decisions"],
  labels
];
function calls(data2) {
  const sections = [...data2.relay.runs.map((r) => r.calls), data2.measured.calls];
  return sections.flatMap((list, i) => list.map((call, j) => {
    const archive = i === 3 ? "measured.json" : "relay.json";
    const path = (i === 3 ? "" : "runs[" + i + "].") + "calls[" + j + "]";
    const fields2 = { [path]: call };
    const related = (k, v) => {
      fields2[k] = v;
    };
    if (i < 2 && j >= 1) related("runs[" + i + "].output", data2.relay.runs[i].output);
    if (i === 2 && j > 0) {
      const desk = data2.relay.runs[2].output;
      if (j <= 4) {
        const v = j < 3 ? 0 : 1;
        related("runs[2].output.input[" + v + "]", desk.input[v]);
      } else if (j === 5) related("runs[2].output.policies", desk.policies);
      else related("runs[2].output.decisions", desk.decisions);
    }
    if (i === 3) {
      for (const k of ["matchedTurns", "matchedArtifacts", "matchedPolicies", "decisions"]) related(k, data2.measured[k]);
    }
    return { archive, path, fields: fields2, group: i, ordinal: j + 1, label: moods[i], note: methods[i][j] || "Check the saved turn", ...call };
  }));
}
function text(data2) {
  const checked = verify(data2);
  const lines = [
    "STAGE DOOR  /  SD-113  /  OFFLINE CROSS-CHECK",
    "Fictional order. Redacted client observations. No provider signature.",
    "Operator dates · " + dates.join("  /  "),
    "Native archive · 3 conversations, 28 original calls, 8 later reads.",
    "Later readback · 3 turns, 2 artifacts, 3 rules. Summed client timings " + checked.days.ms + " ms.",
    "The review expected two revisions. It cannot discover an unknown third.",
    "",
    "LOCAL COMPARISONS · identical policy checks",
    "Private locators and response envelopes were not published. Local labels connect archived fields."
  ];
  for (const k of conditions) {
    const x = checked[k];
    const d = x.result?.decisions.at(-1);
    lines.push("", labelsByCase[k] + " · " + (d ? "$" + d.total + " · " + (d.blocks.join(" + ") || "Clear in the unsafe comparison") : "No decision · " + x.stop));
    lines.push("Local sequence · " + x.events.map((e) => e.request.name).join(" → "));
    for (const c of d?.checks || []) lines.push(c.desk + " · " + c.fact + " · " + (c.stop ? "Hold" : "Pass"));
  }
  lines.push("", "ARCHIVED OPERATIONS · roles from the capture client, timings from JSON");
  for (const [i, c] of calls(data2).entries()) lines.push(i + 1 + "   " + c.archive + " / " + c.path + "   " + c.name + "   " + c.ms + " ms   " + c.note);
  return lines.join("\n") + "\n";
}

// viewer/verify-worker.mjs
var local = (name) => (0, import_node_path.join)(__dirname, name);
var read = (name) => (0, import_node_fs.readFileSync)(local(name), "utf8");
function load(name) {
  const raw = read(name), v = JSON.parse(raw);
  import_strict.default.equal(raw, JSON.stringify(v, null, 2) + "\n", "Use the original " + name);
  return v;
}
var data = { relay: load("relay.json"), measured: load("measured.json") };
var script = local("reader.cjs");
function isolated(which, fixture = data.relay) {
  return new Promise((resolve, reject) => {
    const child = (0, import_node_child_process.fork)(script, [], { execArgv: ["--permission", "--allow-fs-read=" + script], cwd: __dirname, env: {}, stdio: ["ignore", "ignore", "inherit", "ipc"] });
    const timer = setTimeout(() => {
      child.kill();
      reject(Error("Review timed out"));
    }, 4500);
    const events = [];
    let answer;
    child.once("error", reject);
    child.once("exit", (code) => {
      clearTimeout(timer);
      if (code || !answer) return reject(Error("Incomplete local review. Use Node.js 24 or newer."));
      resolve({ which, events, ...answer });
    });
    child.on("message", (s) => {
      try {
        (0, import_strict.default)(!answer);
        if (!s.request) {
          answer = s;
          return;
        }
        const response = transport(fixture, which, s.request, events.length);
        events.push({ request: s.request, response });
        child.send({ response });
      } catch (e) {
        child.kill();
        reject(e);
      }
    });
    child.send({ brief: brief(which) });
  });
}
async function main() {
  (0, import_strict.default)(Number(process.versions.node.split(".")[0]) >= 24, "Use Node.js 24 or newer");
  const source = read("reader.cjs");
  (0, import_strict.default)(!/orderAt\(|(?:^|[^0-9])(?:501|751|250)(?:[^0-9]|$)|SD-113|relay\.runs|matchedTurns|verified package|example:|require\(/i.test(source), "Unexpected data in the restricted reader");
  const check = verify(data);
  for (const k of conditions) {
    const result = await isolated(k);
    import_strict.default.deepEqual(result, check[k]);
  }
  const probe = structuredClone(data.relay);
  delete probe.runs[2].output.input;
  delete probe.runs[2].output.decisions;
  for (const { output } of probe.runs.slice(0, 2)) {
    output.amount = output.version === 1 ? 413 : 448;
    output.prior = 189;
    output.minutes = 29;
  }
  const control = await isolated("archive", probe);
  const latest = control.result.decisions.at(-1);
  import_strict.default.deepEqual([latest.amount, latest.total, latest.blocks], [448, 637, ["Stage manager"]]);
  import_strict.default.equal(text(data), read("proof.txt"), "Packaged report mismatch");
  process.stdout.write(text(data));
  console.error("PASS 4 isolated comparisons + 1 unseen synthetic control · 637 USD · Stage manager. Zero service requests.");
}
main().catch((e) => {
  console.error("STOP · " + e.message);
  process.exitCode = 1;
});
