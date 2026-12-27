# Stage Door
A small theater can lose an entire evening to one late package. See the evidence behind a hold, then test the smallest change that could release the order.

[Open the desk](https://stage-door-bx26.surge.sh/) · [56 second film](https://stage-door-bx26.surge.sh/demo.mp4) · [Audit CSV](https://stage-door-bx26.surge.sh/audit.csv)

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
