# AI Business Think Tank / Workforce 4.0

## Scope
Upgrades the existing CityPass Workforce, Merchant First and Creative Studio; no new external AI services are activated. This workflow can be transferred to other projects, but their context and evidence must remain separate.

| Capability | Default owner/lens | Required deliverable |
|---|---|---|
| Business judgment | COO + business analyst | evidence, alternatives, unit economics, go/test/defer/stop |
| Product thinking | product manager + UX research | target user, job, minimum flow, PRD, success criteria |
| Growth | growth strategist | acquisition, activation, retention, paid conversion experiment |
| Execution | solution architect + existing specialists | tool registry, actual output, tests, limits |
| Challenge | devil's advocate | independent counterargument, failure condition, cheaper alternative |
| Quality | QA | acceptance criteria, evidence, pass/fail/unknown |
| Learning | research/experience manager | confirmed scoped lesson, next check |

No requirement to run every role for every task. The existing eight core roles remain; strategic specialist lenses are invoked as needed. Distinguish role prompts and actual separate agents.

## Decision sequence
1. Automatically route intake; inspect real sources. 
2. Define customer outcome, current workaround and willingness-to-pay hypothesis.
3. Compare no-change, low-cost pilot and full build. Record evidence and unknowns.
4. For a material decision, evaluate six weighted dimensions: demand 25, willingness 20, differentiation 15, contribution/profit 20, adoption 10, scale 10. Ratings must be explicitly confirmed and sourced; no overall score with any unknown. A high score only recommends further validation, not proof of commercial success.
5. Use monthly same-currency unit economics: revenue per store minus image, model, social, support and other variable costs = contribution; contribution / revenue = contribution margin; ceil(fixed costs / positive contribution) = break-even stores. Zero/negative contribution has no finite break-even. Include taxes/refunds/etc if relevant via other costs. No default values masquerading as evidence.
6. Produce the smallest PRD/test (target user, job, flow, scope/non-scope, dependency, metric, owner, acceptance, stop condition). For CityPass keep the merchant UI simple and prioritize real photo-to-post, weekly plan and results.
7. Challenge the proposal; execute only authorized work. Distinguish planned/executed/verified/awaiting authorization/blocked. Evidence is actual artifact or operation reference, not a role label.
8. Test actual outputs. Unknown is not pass; at most two corrective attempts. Record unresolved risks; no fabricated test results.
9. Record confirmed learning in the relevant private/authorized project knowledge store, never publish private inputs. Store date, scope, issue, evidence, remedy, confirmation and next check.

## Tool registry (actual environment check required)
Browser demo only has bounded local input handling, original-photo layout and deterministic decision calculations. Web search, GitHub writes, browser live testing, image model, Postiz, LINE, durable DB, scheduler and multi-model orchestration require separate runtime tool access, permissions and proof. Existing Project UI/UX entry still pending installation; use the documented legacy fallback if necessary. Do not claim hook execution without genuine lifecycle evidence.

## Implemented prototype
business/thinktank.js is a deterministic engine for automatic mode routing, strategic decision briefs, source-tagged human-confirmed ratings, contribution calculation, execution-record shape validation and bounded review decisions. No model calls or external APIs. Reviewer prompts are questions, not a meeting or independent results. The advanced workbench receives decision briefs and provides interactive assessment and cost calculation. Browser data is session-local or transient; there is no long-term learning service. Merchant UI remains unchanged. The public repo must never contain credentials or actual private client data.

## Acceptance targets
- Any missing evidence dimension prevents total scoring; valid six weighted scores sum correctly.
- Negative/zero contribution has no finite break-even, blank costs remain unknown.
- Mode routing selects relevant strategic/creative/engineering/audit lenses.
- An execution claim without evidence and a verification claim without passing test fail structural checks. Runtime must independently inspect evidence.
- A failed review routes to correction, attempt 2 blocks, unknown blocks; no claim of automatic model correction.
- Actual novice merchant research uses Merchant First targets; never fake survey results.
- Existing photo workflow, Creative Studio and city passport are preserved.
