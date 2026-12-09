Last verified: 2026-12-09

# Heidi product requirements implementation checkpoint

## Project record

The [Heidi product requirements and delivery plan](https://github.com/bitbaum/heidi/blob/27f677c2d6083aea70a7b726e43367382233fb6a/docs/product/heidi-product-requirements.md) identifies each requirement and acceptance check. The [product workshop PR](https://github.com/bitbaum/heidi/pull/512) carries the plan and public-page updates. The private transcript and article drafts stay on the owner's machine under the workshop archive.

## Implementation history

| Agent | PRD item | Work and evidence | Remaining acceptance |
|---|---|---|---|
| Codex | C04, first slice | Suppress unrequested vocabulary and word-by-word shortcuts on received messages, drafts, replies and clarification turns. Keep the existing task-specific action path and preserve language-learning shortcuts on explanation turns. Focused tests cover these cases. | Verify in a browser that the actual chat row retains useful reply and revision actions, and test the rest of C04 against varied real correspondence. |
| Codex | C02, reply continuation | Recognise short Zürich German decisions after Heidi explicitly asks what to say. The regression covers retaining the received email and distinguishing a fresh vocabulary question. | Replay the full appointment and revision journey in chat. |
| Codex | C02/C09, appointment regression | Exercise the response pipeline through receipt, clarification, decision and revision with a scripted model. Check the reply action, zero model calls for clarification, and the original time and replacement time reaching the revision prompt. | Inspect the rendering and model behaviour with a browser and a real authorised provider. |

## Continue here

- The implementation branch is `fix/contextual-chat-learning-actions`. Read its Git status, head and verification result before doing further work.
- Next acceptance action: replay a sanitised correspondence journey with a received appointment change, an explicit reply decision and a revision. Check advice, action rows and the retained time and decision at each step; add a fixture for any misbehaviour found.
- Other chat PRD priorities remain C02/C03/C09, then the speaking, learner and social milestones. Avoid queuing a duplicate full verify for the same tree.
- The Loki project has a companion [model-continuity requirements document](https://github.com/bitbaum/loki/blob/feat/portable-session-handoff/docs/handoffs/2026-12-09-continuing-across-models.md) covering checkpoint preview, ownership transfer, context scopes, evidence, model budgets and delivery history.
