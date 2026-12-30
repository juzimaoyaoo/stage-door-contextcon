# Stage Door · First look

[**Take the next shift**](site/shift-test.html) before reading the case notes below. A fresh reader draws one of 13 archived orders. Pick which desks need to act, lock those choices, then apply only the necessary fixes. Results are matched to the Meko capture and a separate policy replay. Switching tabs counts as an interruption. Set the help box if you already know the case. All later orders are practice. Export the session locally if you want a record.

A two-minute exact choice is a check on reading the record. It cannot establish that a first-time reviewer can explain the full decision. Ask for that explanation separately, before revealing the outcome. A saved file is self-reported and editable.

# Stage Door · The extra dollar

[**Replay the handoff**](site/index.html) · [Short pitch](PITCH.md) · [Recording plan](DEMO.md) · [Local dispatch exercise](site/dispatch.html)

A theater asks whether it can order one spotlight. The reviewer expects **two versions** of Finch’s quote. The first was $500. With the $250 already spent at Finch on Encore, the original total of $750 needed no signature, and one bid was sufficient. The $501 replacement covers the same supplier and show. Count the $250 once and use only the replacement. Delivery leaves 45 minutes. One bid no longer suffices and $751 requires a producer signature.

## What a new shift actually retrieved

The [original client](relay.mjs) ran a request, an amendment and a review in separate processes and conversations within one Meko data pack. One stored the first quote as an artifact and added a reference to memory. Another retrieved it, wrote a replacement and stored its reference. The reviewer had the namespace and a request to check versions 1 and 2. It searched memory for each reference, retrieved the files and searched for house policies. The deterministic [client decision](site/revision.mjs) applies those policies. No language model selected the outcome.

The [exporter](relay-export.mjs) checked distinct conversation IDs before removing them. The [first capture](site/relay.json) retains 28 client operations and three saved outputs. [Eight further reads](site/measured.json) on another day matched three turns, two artifacts and three policies. Summed round trips were 12,967 ms. That sum includes network and server time. It is a single observation. Both dates were supplied by the operator. The public archive omits identifiers, private locators, raw search hits and individual responses. No provider attestation is included. These 36 operations already count toward the [overall audit](site/recorded-audit.txt).

## Hold the order constant

|Condition|Evidence supplied to the client|Result|
|---|---|---|
|Archive reconstruction|Both versions and the house rules, through local stand-ins for recorded lookups|Hold for buyer and producer|
|Remove reference 2|The same local transport returns no matching hit for revision 2|No decision. Recover the reference|
|Unsafe stale comparison|Only the original and the same rules. Deliberately bypass the two-version requirement|Both holds disappear at $750|
|Complete manual transfer|Both versions and the same rules handed directly to the reader|Same two holds as retrieval|

The first client capture and later readback used Meko. All comparisons in this release use local files. The experiment shows where the evidence was found and how missing an expected version affects this order. It cannot demonstrate automatic discovery of an unknown revision, superior storage performance, provider authenticity or savings at a theater.

## Independently recompute the decision

From this source directory, run **`node site/verify-handoff.cjs`**. The review ZIP places that script at the root, so use **`node verify-handoff.cjs`** there. Use Node.js 24 or newer. No package installation, network, account or keys are needed. Compare stdout with [proof.txt](site/proof.txt). A short pass line goes to stderr.

1. The [controller](viewer/verify-worker.mjs) validates the public files and launches a fresh restricted Node process for each condition. Only the reader script is on its file read allowlist. The child checks that neither archive is readable. It starts with an order identity, expected count and delivery method, without stored prices, results or timings.
2. The [reader](site/reader.mjs) asks for references, documents and policies. The [adapter](site/crosscheck.mjs) serves published fields with placeholder references. Its compact messages replace private service envelopes. The review function and rules come from the same source as the capture client. The reader knows the policy revision it accepts. This local protocol does not contact Meko.
3. The controller checks the resulting decisions against the two archived versions. A fifth process receives a modified synthetic order stripped of the recorded review answer. Its different price, prior spend and lead time must yield a $637 total and only a stage-manager hold. This is an implementation check.
4. The reader never needs the controller’s access to saved answers. The provided runner is auditable source code. The Node permission setting is a guard against accidental file reads, with no claims of authentication or hostile-code isolation.

### Re-run the original roles locally

Run **`node check-processes.mjs`** from the source root. It copies the unaltered `relay.mjs` role script and policy code into three separate temporary folders. Each process gets a separate output directory and a local message adapter. Only that adapter replaces the service connection. The parent routes messages between the roles. A receipt is visible on the first local poll, so the simulated event counts are 5, 7 and 8 instead of the archived 7, 10 and 11. The test compares role outputs and ordered operation names after collapsing repeated polls. Four additional runs remove the second pointer, supply two pointers, return an old file or omit a rule. All must stop before saving a review turn.

This replay preserves the original role code, which includes scripted prices and sample orders. The separate restricted reader above checks that a process with no such fixtures can recover the same decision. Neither test contacts a service.

Run `node check-crosscheck.mjs` and `node check-verdictui.mjs` for focused tests. `node verify.mjs` runs all offline suites. To rebuild the viewer and restricted scripts, provide esbuild 0.25.12 through ESBUILD and run `node build-viewer.mjs`. The remaining material covers optional earlier tools. OpenAI Codex assisted with design, development, writing and tests.

---

# Stage Door · Last van before curtain

**[Choose a van](site/dispatch.html)** before reading the demo. No installation, account or connection is required. [Short pitch](PITCH.md) · [Recording plan](DEMO.md)

Cover the theater desk. Choose once using the prices and delivery times. Then look at the recovered bills. Commit to one final choice, or hold every van. Try a delay, find the last safe minute and test one more minute. Remove the ledger reference to see a stopped dispatch. Restore it and inspect any of the 17 original calls.

### Pass a new job across desks

At the start or after completing both picks, choose **Make a handoff**. Enter prices and arrival times. Add an optional earlier expense for each supplier. Pass the screen or save the job file and open it in a fresh copy of this desk. A recipient sees prices and delivery terms first. Both choices stay fixed when delay settings change. Reloading clears the tab. Start a separate drill for a new file.

- A **job** carries three offers, two optional expenses, the source identifier and the local closing declaration. The receiver recomputes decisions. Payments, signatures and prior choices never travel in this file.
- **Save both picks** keeps the choices made at zero simulated delay. Run `node read-dispatch.mjs Stage-Door-trial.json` to recompute them and the best options from the saved inputs. No identity, time or prior exposure is measured.
- **Save unsigned** exports one eligible alternative at the displayed delay. Open that JSON in [the rehearsal ledger](site/showbook.html), then restore the bills. The ledger checks the fixed price, lead time and receipts again before any action. Use one alternative per rehearsal. Independent files cannot prevent someone from using two different copies.
- This is an open rehearsal. Someone can inspect the source, read the job file or reconstruct a new export. Checks detect ordinary file damage. They do not authenticate a sender, discover an omitted purchase or enforce a latest copy across devices.

### What exactly came from Meko?

Two processes used different conversations. One saved the ledger and a memory reference. The other found the reference with a search cue, retrieved the four receipts and checked the rules. The new page uses the existing redacted SD-102 client capture. The original close covered **Vale only**. R20 appears in the capture, but the claim that it completes Hatch’s history is a fictional local declaration in the new rehearsal. Extra X receipts are supplied by the closing player. No new calls were made. The retained fields and the local failure scenario are explained in the evidence panel.

The three mutually exclusive offers cover the same job. Both suppliers have filed valid independent bids in this scenario. One delivery must arrive at least 30 minutes before curtain. Unsigned spending at one supplier on this show can reach $750. Any larger total needs the producer. If no offer meets both conditions the desk must hold. All lowest-price eligible ties count. A delay shifts every arrival equally, and the display floors remaining lead at zero. Under the comparison that drops history only, the same delivery and bidding constraints remain active.

Run `node check-dispatch.mjs` and `node check-dispatchui.mjs` for the decision and page tests, or `node verify.mjs` for all offline suites. OpenAI Codex assisted with implementation, testing and copy. There are no participant results, savings claims or real orders.

---

# Stage Door · Name your price

**[Play the one-minute counteroffer](site/offer.html).** Open it locally, with no account or installation. Before reading further, set a ceiling for the supplier, recover the previous shift and try again. The two numbers are offers in whole dollars. Type 0 when no positive offer works. Save your first result before you reload the page.

[Short pitch](PITCH.md) · [Demonstration plan](DEMO.md)

## What is the highest price I could accept right now?

The caller wants a fast answer. Ask for a lower price or ask a colleague to intervene. The key question is how many dollars are left before that colleague becomes essential. One desk sees a synthetic order. The other has the very same order and four bills retrieved during a prior rehearsal. Both use the same delivery deadline, bid count and signature rules.

The first scene deliberately assumes zero prior spending to show the cost of a shortcut. It cannot clear an order. The next scene asks you to select the applicable slips before naming a second ceiling. There is no grading feedback until both prices are locked. The comparison reveals each total and the next desk you would need if the offer went up by one dollar. **Lose a slip** to see why an incomplete ledger must stop a handoff. Restore it before saving. Everything in the new quote editor starts unsigned.

### Follow the evidence through the two conversations

Choose **Trace the Meko handoff** after both estimates. A closing shift wrote an artifact and left its locator in memory. A new conversation knew only the ticket, search cue and authorized workspace. Call 10 looked for a matching reference. Call 11 retrieved the ledger. Call 12 queried the policies. Call 13 stored the client’s decision. Select any numbered call to inspect the captured method, duration and relevant archive fields. Calls 5–8 and 14–17 include repeated reads while the client waited for stored turns.

**Try the dependency.** Select **No reference**, then go back to the quote and try to save a handoff. Restore all. Also try an ambiguous match, wrong show, missing receipt, missing rule, a different rule or a changed decision at readback. The client stops at the first unmet condition. The published source stays intact. These seven interruptions are local tests.

**Reproduce.** Save SD-102.json on the evidence screen. Run the following commands in the extracted source archive. The first produces the same text as the trace download. You may omit the argument to use the bundled capture.

    node read-trace.mjs /path/to/SD-102.json
    node check-witness.mjs
    node check-offerui.mjs

The original [client](night.mjs) performed the search, file retrieval and policy lookup in separate operations. This candidate extracts those three steps into [one shared sequence](site/recovery.mjs) used by the optional service client and [offline replay](site/witness.mjs). The service adapter is exercised here with local test responses only. The candidate has made no new calls. Client checks enforce a single, nonempty reference, the matching closure, all required slips and the exact house rules. Compare the recorded worksheet against the local reconstruction of every desk. Earlier exposure, incomplete author input, service availability and authenticity are outside this test.

**What the archive contains.** The redacted [client capture](site/night.json) retains method names and timings, all four returned slips, a closing list, three applied policy texts, the ticket and the client verdict. The descriptions of what each call does follow the capture program. The private reference, raw search results and individual replies were omitted. A local placeholder connects the two operations during replay. The 17 interactions already count toward the 140 calls in the larger audit. There is no provider signature. Meko supplied the shared context. Pricing, arithmetic and desk assignments run in client code.

The orders are fictional. The client trace was made using the service, then redacted. It is not a provider attestation. Opening this file makes no service calls. The highest price calculation and follow-up rounds are new local simulations. Each new ledger changes the prices or terms and tests the same rules again. These deliberate exercises are unsuitable for evaluating live purchasing risk.

### Try a new offer, then make up the next order

Choose **At the limit**, then **Add $1**. Change the lead time and quote count. Save an unsigned JSON handoff and open it in [the rehearsal ledger](site/showbook.html). If you only have the single offer file, the **Save full rehearsal ledger** button gives you that same page. Restore the four receipts and compare decisions. The handoff carries the experimental price and receipts, with no approvals or post. You can also enter your own fictional ledger from scratch. Opening a JSON file cannot authenticate its author, discover omitted transactions or identify a later copy on another device.

### Score a trial separately from a practice run

The timer starts at initial rendering of the offer entry and ends on the second valid price. It includes time spent away from the page while the browser clock runs. Exact credit requires the initial ceiling, matching bills only and the recovered ceiling. The 60-second count is separate. The saved file preserves the first and latest rounds in that tab. Reload resets the history. The file contains no personal identifier. A person can inspect the source, retry on a new page or rewrite a record. This UI is a rehearsal, with no proctoring.

Run `node score-offer.mjs first.json second.json` on saved trial files with Node.js 22 or newer. The CLI replays both answers, skips identical first records after the first occurrence and reports invalid files. Counts describe files only. A facilitator must record prior exposure, unaided understanding and any coaching separately. There are no first-time participant results in this package.

Run `node check-offer.mjs` for a direct formula comparison, amount sweeps, handoff inspection and scoring tests. Run `node check-offerui.mjs` for simulated page interaction using the actual offline script. Run `node verify.mjs` to include all previous suites. OpenAI Codex assisted with design, implementation, copy and test development.

---

# Stage Door · One truck, two shifts

**[Open the loading dock](site/dock.html)** in the extracted package. Take both shifts in one tab, or pass the keyboard. You can finish after the two-minute target. No credentials, installation, remote requests or real orders. Try it before opening the evidence below.

### Use a case the developer has never seen

Open [The next order](site/showbook.html) on two devices or in two fresh tabs. Start from your own fictional ledger or use four copied receipts from the archived SD-102 exercise. Everything you do in this page is a local simulation. Use short aliases, whole US dollars and invented orders only. Do not use this for real procurement.

1. Enter an ID, a show and a vendor. Add the new price, lead time and number of independent quotes. Paste up to 24 earlier receipts using four columns in this order — receipt ID, show, vendor, whole dollars. Comma and tab separators work without headings.
2. Check the opening ledger and prepare the handoff. Save the JSON. A receiving desk opens it with **Open a handoff** and restores the prior receipts. The two columns compare the unsafe shortcut of assuming no earlier spend with the complete sum before any remedies. Each excluded bill is identified.
3. Try a price change after a simulated signature. The old signature and bid do not carry over. After all three checks pass, post the order once and create the next one. Only a posted price changes future spending. Each new order starts unsigned.
4. Save the text audit for reading and the JSON for another shift. This tab forgets everything at reload. A book supports 12 new orders, 5 price versions per order and 128 steps including remedies. The last few slots are reserved for finishing a pending order.

Try the included [first file](site/showbook-first.json) and [continuation](site/showbook-next.json) in that order. These are invented examples. The first purchase reaches exactly $750. The next $1 order would pass alone. Restoring the first purchase adds the missing producer check. Compare your [text audit](site/showbook-audit.txt).

**Where the evidence ends.** In the archived SD-102 rehearsal one Meko process stored a ledger and another recovered it. The optional example copies its four synthetic bills. It uses the same three policies and reconciliation code. The Show Book itself makes zero new calls. It does not update Meko or verify real-world authorship. Earlier bills absent from the original input cannot be discovered.

**Replay.** A receiving desk recomputes every transition. A stale prefix cannot roll the active desk back. Incompatible histories that reuse an order ID lock the current desk. Recovery requires comparing source copies outside this file and confirming the latest version. An unreadable file pauses the current desk until you open an intact copy of its current history or a direct extension. Save the current version before loading another. Use separate tabs for unrelated books. A fresh tab cannot know about a later version on another device. Consistently forged histories or altered aliases are outside this demonstration.

Run `node book-report.mjs site/showbook-next.json` for a read-only audit at the handoff, before restoration. Run `node check-bookcase.mjs` to verify the two files including the post-restoration audit. Run `node check-bookui.mjs` to exercise the exported standalone page in a Node test harness. The tests cover generated cases, duplicate receipts, continuity, revisions, invalid imports and simultaneous UI actions. Test frequencies are not estimates of errors at a theater.

### Why interrupt the decision?

A simple status field can tell staff which problem comes first and still conceal the next one. Here the first desk sends its own ungraded note. A second desk receives an update and can reopen the three original turns before deciding. A mistaken note can be corrected. A correct route without the amount, rule or an opened record is scored separately. The reader sees which parts of the explanation need work.

The timer starts when the first shift opens. The complete result requires an accurate outgoing note, a supported incoming decision and a time of at most 120 seconds in the same tab. An optional short code carries only one of eight possible notes to another copy of dock.html. Anyone can reproduce it. The incoming desk still has to check the original evidence. Cross-device time covers the receiving desk only. No first-shift score or timing crosses that boundary.

The review keeps the first attempt in the tab, even when the user tries again. Downloading a text receipt is optional. Reloading ends the session. Opening the original turns measures an action, without claiming that the person understood or read every word. The exercise is for practice. A person inspecting the standalone source can look up the recorded answer. There is no proctoring or independent user timing.

### Reproduce the handoff

Run `node check-dock.mjs` in the source directory. The test opens the bundled page in a local JavaScript test harness. It checks eight incoming notes, the exact 120-second boundary, incorrect source data, later corrections, and retained first answers. Run `node verify.mjs` for the entire offline suite. To rebuild after source changes use the existing esbuild 0.25.12 binary via `ESBUILD=/path/to/esbuild node build-viewer.mjs`. The supplied pages are already built.

The decision comes from the original SD-107 dispatch plus two separate runs of the Meko client in [resume.mjs](resume.mjs). The initial six calls and the interrupted rehearsal's fifteen calls already count toward the public audit. The radio message paraphrases a saved intervention. The elapsed time in this exercise and your outgoing note are local. The signed decision shown after the handoff comes from a subsequent simulated remedy stored in the client record. The replay cannot authorize anything. No real-time claim is made about Meko availability.

## Another case · One dollar before curtain


[**Make the call before reading the answer**](https://stage-door-bx26.surge.sh/call.html) · [Four-page walkthrough](https://stage-door-bx26.surge.sh/StageDoor.pdf)

A theater needs a light. Two shifts left different prices for it. Open **site/call.html** in the extracted source. Decide which records count and what the next shift must do. The clock starts when the slips appear. Your answers and elapsed time stay in the tab unless you save a text file. This exercise checks 56 possible answer combinations against a recorded decision. It has no independent reader timings.

### Can a missing signature hide inside a hold?

Open [the impact review](site/change.html) for a short, untimed demonstration. An imaginary policy copy raises the vendor limit from $750 to $900. The replacement light still waits for the buyer. A dashboard that shows only “hold” would miss the loss of producer review. Two other orders would clear too soon. Select the single-order limit too and the light would now clear. Select **Use recorded rules** to restore the original evidence.

The comparison is local. When reading the original cases the engine still rejects an unrecognized rule. The comparison engine uses three fixed example substitutions on a separate copy, checks every desk and exposes its sources. The review log includes all 13 original decisions alongside their simulations. It cannot sign or send an order. Run `node check-change.mjs` to reproduce the full matrix.

### Same total. Same approvals?

After the first decision, hold the show total at $751 and change just the quoted price to $500. The earlier spend adjusts to $251. The producer still needs to sign. The buyer no longer needs a second bid. Keep the light at $501 and try $750 total to see the opposite. Only the original and replacement are archived. The other two states are explicitly marked local. Open the receipts to see which calls brought back each document and rule. Your first answer and time remain unchanged.

### What if the other shift has newer information?

Open [Your handoff](https://stage-door-bx26.surge.sh/review.html#lab) and choose **Compare two shifts**. One side has a valid bid and signature for $751. The other reports a new price, taking the total to $752. Choose **Recheck $752 from scratch**. Get a new bid and signature. A reported missing quote also requires recovery before continuing.

In 101 × 101 ordered handoffs, 1,380 divergent pairs brought a newer price and 58 brought a same-version missing document. Previously, resuming the current desk could re-export an old clearance in 590 and 32 of those pairs. This release blocks that route in all 622 cases. These are program states, not estimated incident rates. Run `node check-branches.mjs` to exercise the embedded page. A reload deliberately discards local history. This cannot replace a trusted version registry.

### Can a rejected file approve itself?

Open two copies of **site/review.html**. On the first, raise the price to $502, attach a bid, sign $752 and save the checkpoint. On the second, sign $751 and add a bid. Load the first file and choose **Recheck $752 from scratch**. Load exactly the same file again. It still cannot supply the new checks. Add a bid and sign $752 at this desk to finish.

An unfinished mandatory review travels with its checkpoint. A later price starts another review. An ordinary handoff without a conflict still accepts a continuation. While a file is loading, this desk waits for it before offering any previous approval. These are local simulations. The files cannot identify a person or prove that no later revision exists. Starting over or reloading without a checkpoint discards local history.

Run `node check-fresh.mjs` locally. We compared 16 unfinished rechecks against every one of the 101 ordinary histories, using the page's file handler. Previously, 105 of 1,616 combinations advanced without a new local check, including 50 that reached clearance. Neither occurred after the change. This is a finite rehearsal with synthetic orders, not a field incident rate.

### The decision

A $500 light becomes $501. The buyer now needs a competing bid. Prior spending of $250 brings the commitment to $751, which requires the producer’s signature.

**[Open the audit desk](https://stage-door-bx26.surge.sh/review.html)** · [Trace report](site/recorded-audit.txt) · [Recorded handoff](site/relay.json) · [64-second film about SD-107](https://stage-door-bx26.surge.sh/demo.mp4)

### Try to reuse yesterday’s signature

Open the local rehearsal. Choose **Try a saved $751 approval**, raise the price to $502 and choose the same approval again. Both files are individually valid. The older one would quietly bring back a green result for the wrong total. Stage Door now stops the import. Choose **Resume this desk** to keep the $752 hold.

A saved file can repeat the current steps or extend them. Two parallel checklists can even describe the same approvals in different orders. The desk keeps those branches separate for a human to reconcile. Start over or reload to open a different exercise. A fresh page has no memory of previous imports.

Run `node check-continuity.mjs` to compare every pair of the 101 reachable histories. We get 101 identical pairs, 451 extensions, 451 older copies and 9,198 divergent pairs. Of the older or divergent pairs, 2,250 would turn a held desk green if we simply replaced its history. This is an exhaustive exercise over a small simulation. It does not estimate how often staff make this mistake.

### Did the same decision survive a shift change?

On 27 December three scripted roles made 28 Meko calls. On 29 December 2026 at 22:53 UTC+8, the audit client read the evidence back from Meko in eight read-only calls. Both versions matched. The second quote still put the order over two limits.

| Retrieved on the second pass | Calls | Summed request time |
| --- | ---: | ---: |
| Three role-owned conversation turns | 1–3 | 7,563 ms |
| Two artifact locations in memory and the corresponding files | 4–7 | 4,038 ms |
| Three house rules in one search | 8 | 1,366 ms |
| Entire second pass | 8 reads | 12,967 ms |

[Live readback summary](site/measured.json) · [Original trace](site/relay.json) · [Cross-check](site/two-days.mjs) · [MCP verifier](site/reconcile-mcp.mjs)

The live readback summary is redacted client output, with operator-supplied run date and no provider signature. It records match counts, versioned verdicts and individual call times. It contains no raw Meko messages, IDs or keys. A compact replay checks the full summary against the first trace and the published timing vector. The exact release is pinned for offline verification. Other measured times from a fresh run belong in a separate trace.

### Start here, offline

Open **site/review.html** directly. The page contains the code and evidence for this exercise. No setup, server, analytics, key or network calls. Other pages and the film are separate.

Choose **2-minute check**. Answer three questions about the replacement, the combined bill and a lost right to read the rules. Time and feedback stay on this device. Expand the measured reads or choose **Change the evidence**. Try the old price in the new file. The mismatch stops read 7. Try denied access. Read 8 now fails. **Restore evidence** replays the intact case, where matching evidence still requires two approvals.

The six failure examples are local drills. They use synthetic envelopes around published values and the same comparison code as the CLI. They demonstrate client behavior under a denied read, rule drift, a changed artifact, a wrong show, a mismatched owner or an altered verdict. No access-control change was made in Meko.

1. Read the three slips. The earlier $250 brings the revised total to $751. Open **Follow the evidence** to see the handoffs, the write to shared memory, the reads and the final review.
2. Add the independent bid and sign $751. Save a checkpoint, start over and load the file. The desk replays the two steps. Now raise the price to $502. A $751 signature no longer covers $752. The local drill requires fresh evidence for this revision.
3. Start over and **Lose revision 2**. The old, cheaper quote would pass. The dispatch lists two quotes, so the desk waits for the missing one.
4. Choose SD-102 to trace the earlier bills, or SD-107 to inspect the interrupted approval in the film. Save the full audit and compare it with the included report.

The original 12 orders had 36 recorded checks, five clear and seven held. The expanded report adds one order, SD-113, using the latest recorded version. It counts the 72 original tool calls, 17 ledger calls, 15 resume calls and 28 quote handoff calls once each. The later eight reads bring the total to 140 calls, including 43 message writes and 22 context searches. Times are summed request round trips including retries. They exclude initial seeding and do not measure elapsed time, model tokens or cost.

Three separate scripted roles used the same Meko datapack for SD-113. Revision 3, approvals and lost documents are **local simulations** and never enter that report. Portable checkpoints check internal consistency, without proving authorship, preventing rollback across reloads or discovering unannounced revisions. Evidence links and explanations come from redacted field values and instrumented tool calls. The page does not claim a Meko Portal export, use of a generative model for purchases, or an independent user study.

### Reproduce in Node.js 22+

    node verify.mjs
    node read-audit.mjs > replay.txt
    diff site/recorded-audit.txt replay.txt

No installation for these commands. The offline suite checks the desk, the shift exercise, the original release planner, the three-role quote trace, retrieval, resumable revisions, the cross-case report and the actual embedded page bundle in a minimal DOM harness. Its snapshot checks target this released capture. The 101 simulated action prefixes are exhaustive only for the five defined actions with at most one missing-document episode and one extra revision. A control that carries old approvals across prices would wrongly clear 30 of the prefixes. No real error rate is inferred.

To rebuild the single-file page from the supplied capture, run `npm install`, `npm run build`, then `node verify.mjs`. The bundler is esbuild 0.25.12. For the SDK integration test run `npm run test:sdk`. It uses a local in-memory MCP server and the production client adapter with synthetic transport envelopes. Both tests work without a Meko account. Keep new live captures in a separate checkout. A full refresh of recorded data also needs the matching timings in site/handoff.mjs, the offline page rebuilt and new snapshot expectations checked.

### Optional fresh readback from Meko

After your own three-role run below, set MEKO_KEY and MEKO_PACK for that datapack. Set MEKO_TAG to the dispatch tag. Set MEKO_REQUEST, MEKO_AMEND and MEKO_REVIEW to the three private conversation IDs from your own run. Supply these through your environment only. With dependencies installed run `node recheck.mjs --live`. The public download contains no credentials or private locators. Check your plan and data permissions before any live calls.

This separate audit process uses the owning agent scope on each `conversation_get`. It reads both memory pointers with `context_search`, retrieves both artifacts with `artifact_get`, then searches for the three policies. It compares the recorded inputs and recomputed decision with the three saved turns and the known rehearsal fixture. A successful pass involves eight reads. It requests no writes. Network reads may still incur usage and provider telemetry. The output counts titles matched when returned by the service. Without titles it can only compare the supplied locators and contents. Identical runs are not independently distinguishable. The 29 December live readback used the version 7 client. This release shares the comparison logic between browser and CLI. The refactored client was retested on the in-memory MCP server. See the [Meko MCP reference](https://docs.mekodata.ai/reference/mcp-server/).

---

## One dollar before curtain

[Try the price revision](https://stage-door-bx26.surge.sh/dollar.html) · [Recorded handoff](site/relay.json) · [Replay checks](check-relay.mjs)

Two versions of one quote survive a shift change. Decide what the buyer owes the producer, then test what happens if the replacement disappears. Print the recorded decision separately from your local experiments.

Three scripted roles ran as separate Node processes with different agent IDs and conversations in the same Meko data pack. The buyer wrote a synthetic order, the second process located it through memory and published a replacement, and the third fetched both artifacts and the rules. Each process retrieved its recorded turn and checked it against its outgoing message. The 28 calls include repeated reads until the turn appeared. No generative model made the decision. The public log is redacted and is not a provider attestation. A known dispatch count of two is required to detect a missing update. This exercise does not discover unknown later revisions.

Serve the site with the command below and open /dollar.html. Run `node check-relay.mjs` offline to verify the trace, boundary cases and all eight recovery states. To capture a new run, set MEKO_KEY and MEKO_PACK as described below, install dependencies and seed the rules once. From the repo root create a private sibling directory `../vault` with mode 700. Choose a fresh lowercase alphanumeric tag of 6–20 characters. Run `node relay.mjs request yourtag`, then repeat for amend and review, in order. Only after all three readbacks succeed, run `node relay-export.mjs yourtag` to replace the public fixture. Keep the sibling directory private. Network calls require a Meko account. No credentials are needed for replay.

## Can you explain the next order?

[Take the night shift](https://stage-door-bx26.surge.sh/shift.html) or [unzip the standalone exercise](https://stage-door-bx26.surge.sh/shift-kit.zip) and open `shift.html` directly. Choose the bills that belong to this purchase, then decide who acts next. The result shows whether you had the right evidence as well as the right answer. Save your notes to see the reasoning behind each decision.

The first case uses SD-102 and its two recorded Meko conversations. Five local variations change the quote, duplicate a scan, remove or recover a bill, and provide a signature. They make no new model requests. The timer measures your own attempt. There is no independent study of first-time users.

With Node.js 22 or later, run `node site/trial-test.mjs` to replay all 312 combinations of evidence and action, plus 16 malformed records. Run `node tests.mjs` for the original desk tests. Serve the repo with `python3 -m http.server 8100 --directory site --bind 127.0.0.1` and visit http://127.0.0.1:8100/shift.html. Only the hosted film, extra comparison and download links need a connection.

## Try this in a minute

1. Select **Find the other bills**. A $310 purchase looks safe if the previous shift spent nothing. The reviewer retrieves R17 and R18 and finds $465 already committed to Vale. At $775, ordering needs a producer.
2. Compare **Exactly $750** and **$1 over**. Then simulate a missing receipt, a second scan and two different amounts for the same identifier. Only an exact repeat can be ignored.
3. Open **17 recorded calls**. The two processes used separate Meko conversations. Download [the captured evidence](site/night.json) and check the sample against the [matching code](site/receipt.mjs).
4. Select **Show the handoff** to follow a different order through an interruption. The [film](https://stage-door-bx26.surge.sh/demo.mp4) follows this $745 order, SD-107.

## Rebuild the shift total

The night desk stored a small synthetic ledger in Meko with `artifact_put` and wrote a reference via `memory_add`. The next shift started a separate process with a new ticket, a lookup label and access to the same datapack. It had no previous total or local handoff file. It used `context_search` to find the reference, `artifact_get` to retrieve the ledger, and a second search to retrieve the three house rules. Both processes read their messages back via `conversation_get`. An offline check compares the two snapshots before exporting public fields.

The close manifest lists the expected receipt IDs. Two bills belong to the same show and vendor. A third belongs to a different show and a fourth to another vendor. We hold the order for review if any expected receipt disappears or if amounts conflict. A real deployment would need a trusted source to attest that the manifest itself is complete. These records prove what happened in a controlled rehearsal. They do not establish production reliability or savings.

## Walkthrough
Open SD-102. The new purchase costs $310 with one quote. The vendor already has $465 in orders for the show. The producer needs to approve the combined $775. Check Signed and select Replay. The outcome changes to Release. Reset and try reducing prior spend to $440. At exactly $750 the combination passes without a signature. The original is preserved. On SD-107 two independent rules fail. The screen lists both remedies.

## How it works
The operator loads three house rules into an isolated Meko datapack via memory_add. For each ticket, run.mjs creates a conversation and uses context_search to retrieve the applicable policies from Meko memory. The stage manager checks timing, the buyer checks quotes and the producer checks cumulative spend. The three decision functions pass their records to a shared ordered trace. Each record carries the observation, exact source policy, outcome and remedy. Each is posted as a separate conversation_add_message turn. The agent ID is shared to keep the same scoped memory. Each desk is identified by its role in message metadata.

The capture script waits for asynchronous writes, fetches conversation_get and saves the raw trace outside the repository. export.mjs reconciles each turn with the expected result and removes user, project, key and conversation identifiers. The viewer replays a copy in the browser using the retrieved thresholds. A missing threshold stops evaluation. The retrieval time is the measured round trip for context_search. Other tools and queue time are excluded.

## Reproduce
Use Node.js 22 or newer. Run npm test for the local audit. Serve the site directory with python3 -m http.server 8100 --directory site. The hosted film and download files are separate from the source tree.

To capture fresh receipts use a new parent directory. Create an empty private directory beside the project with mkdir -m 700 ../private. Run npm install. Create an empty Meko datapack and set MEKO_PACK and MEKO_KEY in your shell. Never place keys in the site or repository. Run npm run seed once, wait for indexing, then run npm run capture and npm run export. Check usage on your own plan first. These commands write three memories and thirteen conversations to your workspace. Do not rerun the seed on a used pack.

## Evidence and limits
Twelve synthetic orders, five released, seven held. Thirty-six messages were fetched back and matched the three desk outputs. The fixture values are fictional and no purchases are made. The checks are deterministic policy agents in one process, without generative model decisions. The demo uses recorded Meko responses so judges can replay them without credentials. It does not claim live writes from the public browser. A fixed grammar parses these house rules. Free-form rule interpretation and identity verification are outside the experiment. Designed and coded with OpenAI Codex for ContextCon challenge 07.

## Recover an interrupted decision

Choose **Show the handoff**. SD-107 has two independent holds. The first process checked the three retrieved rules, moved a simulated delivery from 16 to 30 minutes before curtain and persisted the decision. A producer still had to approve the combined $955. The process stopped. A second Node process began with the conversation locator, fetched the stored turn and verified it against the original rules. It recorded a simulated producer approval and retrieved both messages. Meko stored the resulting JSON as an artifact. The downloaded bytes matched what we sent. The ticket remains on hold in the original set.

Inspect the call list below the three steps. Each time measures one round trip. Repeated reads include polling. The capture does not measure model tokens. The approval example adds two turns in a separate conversation. The 36 original turns remain unchanged. Offline tests reject a changed checkpoint or a duplicate approval. The recovery step trusts the original, locally captured ticket. A production deployment would need a trusted identity and authorization system.

To reproduce this extra capture after a fresh base run, execute these commands from the repository root with the same datapack and environment.

    node resume.mjs pause
    node resume.mjs finish
    node evidence.mjs
    npm test

The second command must run after the first one exits. It reads the first decision from Meko. The files in the private sibling directory are for a single run. The additional run creates one conversation and a small JSON artifact in that pack. Use a fresh private directory if you repeat the whole capture. Network measurements will vary.

## Reproduce the cross-shift receipt check

The downloaded source and the GitHub repository include redacted captures for offline tests. To recapture the receipt case, first use a new Meko datapack with the three house rules indexed, as described in **Reproduce**. Use a fresh sibling private directory with write access restricted to you. Set the two environment variables for that pack. Run each command from the project root and let the close finish before review.

    node night.mjs close
    node night.mjs review
    node reconcile.mjs
    npm test

The review reads the ledger from Meko. Only the reconciliation step opens the two local files together. If indexing is incomplete, wait for the reference to be searchable. Do not repeat writes in the same pack. The offline test suite covers the 12 original tickets, a saved two-turn handoff, and 500 price points for the rebuilt order. Measured call counts can change when a new capture needs more or fewer polling attempts. The saved traces include measured request times, not model token costs. Live calls and any provider charges are optional.

All transactions, shifts and approvals are simulated. This is a solo ContextCon Challenge 7 entry. OpenAI Codex assisted with design, implementation, writing and testing.

## When the evidence disagrees

Open **Find the other bills**. Compare the normal $750 result with **R18 changes vendor** and **Unverified close**. Each would have cleared the spending threshold. A conflicting receipt owner or an unconfirmed shift close now stops the replay. **Two policy versions** illustrates a separate problem. The search returns $900 and $750 limits. First-hit selection would make the $775 decision depend on result order. The desk requests a manual review.

**Save replay evidence** writes the current synthetic inputs, verdict and explanation to a local JSON file. Only the original scenario uses the captured inputs unchanged. The nine variations are local simulations. All files identify their mode. Run `npm test` to check the original 12 orders and 500 prices, then 1,500 invalid-evidence trials across the same prices. These are software tests, with no measurement of real-world accuracy.

This rehearsal treats a manifest ID as unique across the supplied batch. It pins the three approved rules in [house.mjs](site/house.mjs) and verifies that retrieval supplied them. A real rule change requires a reviewed revision. The capture cannot independently establish that a closed ledger is truthful or that a vendor identity is genuine.

## Can the next shift explain the decision?

Choose **2-minute check** before opening the walkthrough. Each of the twelve original orders has three expandable source cards. Pick the desks that have unfinished work and check the answer. An order with no blockers needs no checkboxes. The result shows anything missed or incorrectly flagged. Time starts when the case opens, includes the time to read it and never locks the user out. Switching cases restarts it. The exercise records neither a user identity nor a server-side score.

For SD-107, use **Show the handoff**. Each step rebuilds the three checks from the redacted trace and the corresponding prefix of the saved handoff. Compare the original turn to each changed value. The **Save original shift brief** button produces a plain-text handoff for any ticket with its rules, three timestamps and tool round trips. Replayed changes cannot overwrite that export.

A field test would ask first-time readers to explain the original decision, identify every blocker and describe the minimum remedies before two minutes elapse. Matching a checklist is a limited proxy for that task. We have no independent timing or usability results yet. The software tests cover all eight possible selections on each of twelve orders.
