import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const scripts=['tests.mjs','site/trial-test.mjs','check-rescue.mjs','check-relay.mjs',
  'check-recheck.mjs','check-continuity.mjs','check-book.mjs','check-two-days.mjs','check-viewer.mjs','check-branches.mjs','check-fresh.mjs','check-call.mjs','check-change.mjs','check-dock.mjs','check-bookcase.mjs','check-bookui.mjs','check-offer.mjs','check-offerui.mjs','check-witness.mjs','check-dispatch.mjs','check-dispatchui.mjs','check-crosscheck.mjs','check-verdictui.mjs','check-processes.mjs','check-shift-test.mjs']
for(const file of scripts)execFileSync(process.execPath,[file],{cwd:fileURLToPath(new URL('.',import.meta.url)),stdio:'inherit'})
console.log('PASS all '+scripts.length+' offline suites · no SDK, network or key required.')
