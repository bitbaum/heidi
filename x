TAP version 13
# Subtest: the field is Sign in's field
    # Subtest: same id, same labels, the same verify call
    ok 1 - same id, same labels, the same verify call
      ---
      duration_ms: 1.460948
      type: 'test'
      ...
    # Subtest: one primary button
    ok 2 - one primary button
      ---
      duration_ms: 0.364448
      type: 'test'
      ...
    # Subtest: the sign-up screen shows it once a code was announced, under the package's notice
    ok 3 - the sign-up screen shows it once a code was announced, under the package's notice
      ---
      duration_ms: 0.626944
      type: 'test'
      ...
    1..3
ok 1 - the field is Sign in's field
  ---
  duration_ms: 4.57928
  type: 'suite'
  ...
# Subtest: on the REAL auth client, which is a chain of proxies over functions
    # Subtest: the real client's signIn is not a plain object
    ok 1 - the real client's signIn is not a plain object
      ---
      duration_ms: 42.990046
      type: 'test'
      ...
    # Subtest: the link request is a POST to magic-link with the JSON body, never a fetch-options URL
    ok 2 - the link request is a POST to magic-link with the JSON body, never a fetch-options URL
      ---
      duration_ms: 19.136484
      type: 'test'
      ...
    # Subtest: a link request without a code announces nothing
    ok 3 - a link request without a code announces nothing
      ---
      duration_ms: 2.26916
      type: 'test'
      ...
    # Subtest: create-account and the code check reach the real client too
    ok 4 - create-account and the code check reach the real client too
      ---
      duration_ms: 2.782266
      type: 'test'
      ...
    1..4
ok 2 - on the REAL auth client, which is a chain of proxies over functions
  ---
  duration_ms: 68.042201
  type: 'suite'
  ...
# Subtest: the sign-up waiting state after a mocked send
    # Subtest: the code field and its submit button are in the HTML
    ok 1 - the code field and its submit button are in the HTML
      ---
      duration_ms: 164.830299
      type: 'test'
      ...
    1..1
ok 3 - the sign-up waiting state after a mocked send
  ---
  duration_ms: 165.221891
  type: 'suite'
  ...
# Subtest: picking a free model saves it and closes the sheet, whatever the model
ok 4 - picking a free model saves it and closes the sheet, whatever the model
  ---
  duration_ms: 2.460827
  type: 'test'
  ...
# Subtest: the sheet wires the free pick through it, not straight to the prefs
ok 5 - the sheet wires the free pick through it, not straight to the prefs
  ---
  duration_ms: 0.881044
  type: 'test'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/%5Blocale%5D/_components/chat/chat-cap-kind.ts:1
# import { turnFailureMessage } from "@bitbaum/chatkit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/chatkit' does not provide an export named 'turnFailureMessage'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/[locale]/_components/chat/chat-app.test.ts
not ok 3 - app/[locale]/_components/chat/chat-app.test.ts
  ---
  duration_ms: 1188.069657
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/[locale]/_components/chat/chat-app.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/%5Blocale%5D/_components/chat/chat-cap-kind.ts:1
# import { turnFailureMessage } from "@bitbaum/chatkit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/chatkit' does not provide an export named 'turnFailureMessage'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/[locale]/_components/chat/chat-cap.test.ts
not ok 4 - app/[locale]/_components/chat/chat-cap.test.ts
  ---
  duration_ms: 1959.059709
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/[locale]/_components/chat/chat-cap.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the chat box has exactly one name
    # Subtest: the composer names its box once, through chatkit
    ok 1 - the composer names its box once, through chatkit
      ---
      duration_ms: 1.612764
      type: 'test'
      ...
    # Subtest: no surface aims a label or a lookup at the box by id
    ok 2 - no surface aims a label or a lookup at the box by id
      ---
      duration_ms: 19.766781
      type: 'test'
      ...
    1..2
ok 8 - the chat box has exactly one name
  ---
  duration_ms: 23.305513
  type: 'suite'
  ...
# Subtest: a repeated control names the line it acts on
ok 9 - a repeated control names the line it acts on
  ---
  duration_ms: 0.609549
  type: 'test'
  ...
# Subtest: a page with glosses shows the form and the reader's language only, whatever level was stored
ok 10 - a page with glosses shows the form and the reader's language only, whatever level was stored
  ---
  duration_ms: 3.148261
  type: 'test'
  ...
# Subtest: the explicit «Show Standard German» switch brings the bridge column back
ok 11 - the explicit «Show Standard German» switch brings the bridge column back
  ---
  duration_ms: 0.440155
  type: 'test'
  ...
# Subtest: a German reader sees the bridge form, and a gloss that repeats it is said once
ok 12 - a German reader sees the bridge form, and a gloss that repeats it is said once
  ---
  duration_ms: 1.777891
  type: 'test'
  ...
# Subtest: no level ever invents a column: empty strings show nothing
ok 13 - no level ever invents a column: empty strings show nothing
  ---
  duration_ms: 0.595787
  type: 'test'
  ...
# Subtest: the transcript is where chat text wraps
    # Subtest: its root carries wrap-anywhere
    ok 1 - its root carries wrap-anywhere
      ---
      duration_ms: 1.505756
      type: 'test'
      ...
    # Subtest: nothing renders an answer or a bubble outside it
    ok 2 - nothing renders an answer or a bubble outside it
      ---
      duration_ms: 55.624892
      type: 'test'
      ...
    1..2
ok 14 - the transcript is where chat text wraps
  ---
  duration_ms: 59.090242
  type: 'suite'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/domain/model/turn-memory.ts:1
# import { FREE_THINKING_ROOM, createTurnMemory, thinksFirst,                            } from "@bitbaum/ai-kit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/[locale]/_components/chat/turn-runner.test.ts
not ok 8 - app/[locale]/_components/chat/turn-runner.test.ts
  ---
  duration_ms: 3586.151371
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/[locale]/_components/chat/turn-runner.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: mergeStored
    # Subtest: a reply: the reader's message is replaced by the stored row, not repeated
    ok 1 - a reply: the reader's message is replaced by the stored row, not repeated
      ---
      duration_ms: 2.175176
      type: 'test'
      ...
    # Subtest: no reply: the message is shown once
    ok 2 - no reply: the message is shown once
      ---
      duration_ms: 0.266572
      type: 'test'
      ...
    # Subtest: a transport that returns only Heidi's reply leaves the optimistic message
    ok 3 - a transport that returns only Heidi's reply leaves the optimistic message
      ---
      duration_ms: 0.220388
      type: 'test'
      ...
    # Subtest: retry: the stored copy of the question is dropped, as before
    ok 4 - retry: the stored copy of the question is dropped, as before
      ---
      duration_ms: 0.241747
      type: 'test'
      ...
    1..4
ok 16 - mergeStored
  ---
  duration_ms: 4.614544
  type: 'suite'
  ...
# Subtest: a turn with no answer
    # Subtest: only an explicit answered:false counts; absent is not a failure
    ok 1 - only an explicit answered:false counts; absent is not a failure
      ---
      duration_ms: 0.28485
      type: 'test'
      ...
    1..1
ok 17 - a turn with no answer
  ---
  duration_ms: 0.487468
  type: 'suite'
  ...
# Subtest: createTurnGate
    # Subtest: a second call in the same tick is ignored until the first leaves
    ok 1 - a second call in the same tick is ignored until the first leaves
      ---
      duration_ms: 0.282539
      type: 'test'
      ...
    1..1
ok 18 - createTurnGate
  ---
  duration_ms: 0.493149
  type: 'suite'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/%5Blocale%5D/_components/chat/workspace-words.test.ts:5
# import { untranslatedLabels } from "@bitbaum/chatkit/react";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/chatkit/react' does not provide an export named 'untranslatedLabels'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/[locale]/_components/chat/workspace-words.test.ts
not ok 10 - app/[locale]/_components/chat/workspace-words.test.ts
  ---
  duration_ms: 624.556927
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/[locale]/_components/chat/workspace-words.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the personal page
    # Subtest: declares every id exactly once, across the page and its panels
    ok 1 - declares every id exactly once, across the page and its panels
      ---
      duration_ms: 6.409248
      type: 'test'
      ...
    # Subtest: no section is labelled by itself
    ok 2 - no section is labelled by itself
      ---
      duration_ms: 0.46741
      type: 'test'
      ...
    1..2
ok 20 - the personal page
  ---
  duration_ms: 8.939112
  type: 'suite'
  ...
# Subtest: no exercise view reports one answer through both onRecall and onAnswer
ok 21 - no exercise view reports one answer through both onRecall and onAnswer
  ---
  duration_ms: 8.558478
  type: 'test'
  ...
# Subtest: the exercise view registry
    # Subtest: names every kind the generators can produce
    ok 1 - names every kind the generators can produce
      ---
      duration_ms: 2.046605
      type: 'test'
      ...
    # Subtest: names nothing the generators cannot produce
    ok 2 - names nothing the generators cannot produce
      ---
      duration_ms: 0.678445
      type: 'test'
      ...
    # Subtest: every view owns its own keyboard, or binds none
    ok 3 - every view owns its own keyboard, or binds none
      ---
      duration_ms: 0.464257
      type: 'test'
      ...
    1..3
ok 22 - the exercise view registry
  ---
  duration_ms: 5.856467
  type: 'suite'
  ...
# Subtest: every exercise view with a text field offers a way past it
ok 23 - every exercise view with a text field offers a way past it
  ---
  duration_ms: 4.284844
  type: 'test'
  ...
# Subtest: the section holding the home chat is not animated with a transform
ok 24 - the section holding the home chat is not animated with a transform
  ---
  duration_ms: 1.785697
  type: 'test'
  ...
# Subtest: the component can leave Heidi
    # Subtest: imports nothing of the app's
    ok 1 - imports nothing of the app's
      ---
      duration_ms: 1.048101
      type: 'test'
      ...
    1..1
ok 25 - the component can leave Heidi
  ---
  duration_ms: 2.667155
  type: 'suite'
  ...
# Subtest: guests see nothing new
    # Subtest: the badge is built only after the signed-out return
    ok 1 - the badge is built only after the signed-out return
      ---
      duration_ms: 0.611628
      type: 'test'
      ...
    # Subtest: the account page redirects a guest before reading a plan
    ok 2 - the account page redirects a guest before reading a plan
      ---
      duration_ms: 0.267961
      type: 'test'
      ...
    1..2
ok 26 - guests see nothing new
  ---
  duration_ms: 1.170774
  type: 'suite'
  ...
# Subtest: PlanBadge renders
    # Subtest: the plan name and Upgrade to its href
    ok 1 - the plan name and Upgrade to its href
      ---
      duration_ms: 113.999593
      type: 'test'
      ...
    # Subtest: on the highest plan: no Upgrade, and no href at all
    ok 2 - on the highest plan: no Upgrade, and no href at all
      ---
      duration_ms: 14.452551
      type: 'test'
      ...
    # Subtest: a pass with its end, and expires-soon
    ok 3 - a pass with its end, and expires-soon
      ---
      duration_ms: 8.919292
      type: 'test'
      ...
    # Subtest: org and own key
    ok 4 - org and own key
      ---
      duration_ms: 19.839751
      type: 'test'
      ...
    # Subtest: no detail, no caption: nothing empty rendered
    ok 5 - no detail, no caption: nothing empty rendered
      ---
      duration_ms: 8.773799
      type: 'test'
      ...
    # Subtest: fits a phone: the row wraps and the name may shrink
    ok 6 - fits a phone: the row wraps and the name may shrink
      ---
      duration_ms: 0.343145
      type: 'test'
      ...
    1..6
ok 27 - PlanBadge renders
  ---
  duration_ms: 167.641785
  type: 'suite'
  ...
# Subtest: a text's questions are built in its course's scope, as its shelf checked them
ok 28 - a text's questions are built in its course's scope, as its shelf checked them
  ---
  duration_ms: 1.699237
  type: 'test'
  ...
# Subtest: a wrong answer is told why, with the practice item's own explanation
ok 29 - a wrong answer is told why, with the practice item's own explanation
  ---
  duration_ms: 0.428165
  type: 'test'
  ...
# Subtest: dialect text is marked as dialect
    # Subtest: every element styled `text-dialect` also declares its language
    ok 1 - every element styled `text-dialect` also declares its language
      ---
      duration_ms: 32.43764
      type: 'test'
      ...
    1..1
ok 30 - dialect text is marked as dialect
  ---
  duration_ms: 33.957793
  type: 'suite'
  ...
# Subtest: the word list never stitches two words together
    # Subtest: every inline tag after the meaning is separated by a real space
    ok 1 - every inline tag after the meaning is separated by a real space
      ---
      duration_ms: 1.498235
      type: 'test'
      ...
    1..1
ok 31 - the word list never stitches two words together
  ---
  duration_ms: 3.180965
  type: 'suite'
  ...
# Subtest: overlays share one dismiss implementation
    # Subtest: only the hook listens on the document for Escape or an outside pointer
    ok 1 - only the hook listens on the document for Escape or an outside pointer
      ---
      duration_ms: 23.928856
      type: 'test'
      ...
    # Subtest: every component that opens a panel actually uses the hook
    ok 2 - every component that opens a panel actually uses the hook
      ---
      duration_ms: 13.286788
      type: 'test'
      ...
    # Subtest: the hook restores focus when Escape closes a panel
    ok 3 - the hook restores focus when Escape closes a panel
      ---
      duration_ms: 0.462933
      type: 'test'
      ...
    # Subtest: nothing claims to be modal without being one
    ok 4 - nothing claims to be modal without being one
      ---
      duration_ms: 12.527317
      type: 'test'
      ...
    1..4
ok 32 - overlays share one dismiss implementation
  ---
  duration_ms: 52.36021
  type: 'suite'
  ...
# Subtest: scene legibility over the worst picture
    # Subtest: words start in the melt at the secondary ink's AA, in both themes
    ok 1 - words start in the melt at the secondary ink's AA, in both themes
      ---
      duration_ms: 1.697053
      type: 'test'
      ...
    # Subtest: the credit chip keeps its small text at AA
    ok 2 - the credit chip keeps its small text at AA
      ---
      duration_ms: 0.41393
      type: 'test'
      ...
    # Subtest: an ending's words start in its melt at AA too
    ok 3 - an ending's words start in its melt at AA too
      ---
      duration_ms: 0.399075
      type: 'test'
      ...
    1..3
ok 33 - scene legibility over the worst picture
  ---
  duration_ms: 4.528709
  type: 'suite'
  ...
# Subtest: one way of showing a photograph
    # Subtest: every scene's picture melts into the page, and none is a boxed band
    ok 1 - every scene's picture melts into the page, and none is a boxed band
      ---
      duration_ms: 0.543457
      type: 'test'
      ...
    # Subtest: the band's picture is the page's opener: hurried, and asked for at the width it is drawn
    ok 2 - the band's picture is the page's opener: hurried, and asked for at the width it is drawn
      ---
      duration_ms: 0.190932
      type: 'test'
      ...
    # Subtest: a picture's evening and its grade follow the same selectors as the theme
    ok 3 - a picture's evening and its grade follow the same selectors as the theme
      ---
      duration_ms: 0.309328
      type: 'test'
      ...
    1..3
ok 34 - one way of showing a photograph
  ---
  duration_ms: 1.431399
  type: 'suite'
  ...
# Subtest: what a phone cannot hover, it must still be able to read
    # Subtest: nothing truncates text and leaves the rest in a title
    ok 1 - nothing truncates text and leaves the rest in a title
      ---
      duration_ms: 38.426429
      type: 'test'
      ...
    1..1
ok 35 - what a phone cannot hover, it must still be able to read
  ---
  duration_ms: 40.794281
  type: 'suite'
  ...
# Subtest: the desktop header
    # Subtest: accounts for every navigation group
    ok 1 - accounts for every navigation group
      ---
      duration_ms: 1.558427
      type: 'test'
      ...
    # Subtest: the bar does not grow past what the narrowest desktop fits
    ok 2 - the bar does not grow past what the narrowest desktop fits
      ---
      duration_ms: 0.565329
      type: 'test'
      ...
    # Subtest: every navigable route sits in a group the header renders
    ok 3 - every navigable route sits in a group the header renders
      ---
      duration_ms: 0.633955
      type: 'test'
      ...
    # Subtest: the language sits left of the account, which keeps the corner
    ok 4 - the language sits left of the account, which keeps the corner
      ---
      duration_ms: 1.096287
      type: 'test'
      ...
    # Subtest: the row's dropdowns hang from the row, not from their own button
    ok 5 - the row's dropdowns hang from the row, not from their own button
      ---
      duration_ms: 1.289245
      type: 'test'
      ...
    1..5
ok 36 - the desktop header
  ---
  duration_ms: 7.77423
  type: 'suite'
  ...
# Subtest: every answered step of a run is recorded like a practice answer
ok 37 - every answered step of a run is recorded like a practice answer
  ---
  duration_ms: 1.922254
  type: 'test'
  ...
# Subtest: the place in a run is kept, and a finished run is cleared
ok 38 - the place in a run is kept, and a finished run is cleared
  ---
  duration_ms: 0.627507
  type: 'test'
  ...
# Subtest: saying a line aloud is held to the run's scene and is never marked
ok 39 - saying a line aloud is held to the run's scene and is never marked
  ---
  duration_ms: 0.650806
  type: 'test'
  ...
# Subtest: a scene's words fade in; they never travel
ok 40 - a scene's words fade in; they never travel
  ---
  duration_ms: 3.408765
  type: 'test'
  ...
# Subtest: the row under «Start» is always there, so nothing appearing in it can move the button
ok 41 - the row under «Start» is always there, so nothing appearing in it can move the button
  ---
  duration_ms: 0.426793
  type: 'test'
  ...
# Subtest: the composer sits above the fixed dock, not at the screen's edge
ok 42 - the composer sits above the fixed dock, not at the screen's edge
  ---
  duration_ms: 1.828547
  type: 'test'
  ...
# Subtest: the filters come before the composer in the flow, so nothing hides them
ok 43 - the filters come before the composer in the flow, so nothing hides them
  ---
  duration_ms: 0.391926
  type: 'test'
  ...
# Subtest: the newest line is scrolled to above the composer and the dock
ok 44 - the newest line is scrolled to above the composer and the dock
  ---
  duration_ms: 0.31531
  type: 'test'
  ...
# Subtest: a filtered line shows no words of anyone's in the reader's view, and the sender's own is marked
ok 45 - a filtered line shows no words of anyone's in the reader's view, and the sender's own is marked
  ---
  duration_ms: 0.316199
  type: 'test'
  ...
# Subtest: the reading is the fleet's hook, and the voice is Heidi's speaker
ok 46 - the reading is the fleet's hook, and the voice is Heidi's speaker
  ---
  duration_ms: 2.414424
  type: 'test'
  ...
# Subtest: the answer's own explanation can be spoken, not only the dialect line
ok 47 - the answer's own explanation can be spoken, not only the dialect line
  ---
  duration_ms: 0.818105
  type: 'test'
  ...
# Subtest: speaking a dialect line carries the caveat; speaking the explanation does not
ok 48 - speaking a dialect line carries the caveat; speaking the explanation does not
  ---
  duration_ms: 0.698601
  type: 'test'
  ...
# Subtest: the card's layout really is random, which is why the guard is needed
ok 49 - the card's layout really is random, which is why the guard is needed
  ---
  duration_ms: 2.997932
  type: 'test'
  ...
# Subtest: the warm-up mounts its card only once the browser is ready
ok 50 - the warm-up mounts its card only once the browser is ready
  ---
  duration_ms: 0.63618
  type: 'test'
  ...
# Subtest: the other sittings cannot reach a card on the server either
ok 51 - the other sittings cannot reach a card on the server either
  ---
  duration_ms: 0.892925
  type: 'test'
  ...
# Subtest: <html> asks the widget for its edge tab, only when the widget is mounted
ok 52 - <html> asks the widget for its edge tab, only when the widget is mounted
  ---
  duration_ms: 2.207803
  type: 'test'
  ...
# Subtest: nothing lifts the launcher back into a corner
ok 53 - nothing lifts the launcher back into a corner
  ---
  duration_ms: 0.513055
  type: 'test'
  ...
# Subtest: no client component takes words that hold functions as a prop
ok 54 - no client component takes words that hold functions as a prop
  ---
  duration_ms: 1099.149102
  type: 'test'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/chat/feedback/route.test.ts
not ok 31 - app/api/chat/feedback/route.test.ts
  ---
  duration_ms: 1858.749919
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/feedback/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/domain/model/turn-memory.ts:1
# import { FREE_THINKING_ROOM, createTurnMemory, thinksFirst,                            } from "@bitbaum/ai-kit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/chat/follow-ups.test.ts
not ok 32 - app/api/chat/follow-ups.test.ts
  ---
  duration_ms: 3467.858332
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/follow-ups.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: a guest in the chat
    # Subtest: a first visit is answered and given its guest cookie
    not ok 1 - a first visit is answered and given its guest cookie
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:41:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: a reply, exactly one more, then the sign-up refusal, streamed or not
    not ok 2 - a reply, exactly one more, then the sign-up refusal, streamed or not
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:48:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: one role play goes to its feedback, and only then the card is asked for
    not ok 3 - one role play goes to its feedback, and only then the card is asked for
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:62:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: a turn with no answer gives the turn back
    not ok 4 - a turn with no answer gives the turn back
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:78:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: at the day's teaser ceiling a guest is told the free side rests, and no guest turn is used up
    not ok 5 - at the day's teaser ceiling a guest is told the free side rests, and no guest turn is used up
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:89:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    1..5
not ok 57 - a guest in the chat
  ---
  duration_ms: 2730.732615
  type: 'suite'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:40:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/guest.test.ts:27:11)
    async TestHook.run (node:internal/test_runner/test:1409:7)
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/chat/review-export/route.test.ts
not ok 34 - app/api/chat/review-export/route.test.ts
  ---
  duration_ms: 1714.825399
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/review-export/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/domain/model/turn-memory.ts:1
# import { FREE_THINKING_ROOM, createTurnMemory, thinksFirst,                            } from "@bitbaum/ai-kit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/chat/route.test.ts
not ok 35 - app/api/chat/route.test.ts
  ---
  duration_ms: 3007.387698
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/chat/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/check/route.test.ts
not ok 36 - app/api/check/route.test.ts
  ---
  duration_ms: 1921.536352
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/check/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/cron/reading/route.test.ts
not ok 37 - app/api/cron/reading/route.test.ts
  ---
  duration_ms: 2070.475418
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/cron/reading/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the example route cannot build the free chain
ok 62 - the example route cannot build the free chain
  ---
  duration_ms: 1.474258
  type: 'test'
  ...
# Subtest: with no key brought, the route returns before any model call
ok 63 - with no key brought, the route returns before any model call
  ---
  duration_ms: 0.585846
  type: 'test'
  ...
# Subtest: the keep button does not ask for examples without a key
ok 64 - the keep button does not ask for examples without a key
  ---
  duration_ms: 0.265744
  type: 'test'
  ...
# Subtest: an unknown vendor or a malformed key is refused before any call
not ok 65 - an unknown vendor or a malformed key is refused before any call
  ---
  duration_ms: 3.4908
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:34:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:24:15)
    async TestHook.run (node:internal/test_runner/test:1409:7)
  ...
# Subtest: a working key returns its models, best first, and the suggestion
not ok 66 - a working key returns its models, best first, and the suggestion
  ---
  duration_ms: 0.128635
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:42:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:24:15)
    async TestHook.run (node:internal/test_runner/test:1409:7)
  ...
# Subtest: a refused key carries the vendor's words, with any key removed
not ok 67 - a refused key carries the vendor's words, with any key removed
  ---
  duration_ms: 0.073025
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:51:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:24:15)
    async TestHook.run (node:internal/test_runner/test:1409:7)
  ...
# Subtest: a vendor that could not be reached is not reported as a wrong key
not ok 68 - a vendor that could not be reached is not reported as a wrong key
  ---
  duration_ms: 0.067921
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:60:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/check/route.test.ts:24:15)
    async TestHook.run (node:internal/test_runner/test:1409:7)
  ...
# Subtest: the free models are the deployment's own chain, ids only
not ok 69 - the free models are the deployment's own chain, ids only
  ---
  duration_ms: 239.228034
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/free/route.test.ts:9:1'
  failureType: 'testCodeFailure'
  error: "The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/model/free/route.test.ts:15:21)
    async Test.run (node:internal/test_runner/test:1409:7)
    async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3)
  ...
# Subtest: an unknown code is an ordinary 200 answer, never a 404 in the visitor's console
ok 70 - an unknown code is an ordinary 200 answer, never a 404 in the visitor's console
  ---
  duration_ms: 74.022972
  type: 'test'
  ...
# Subtest: a used code stays 409 and a granted one answers its end date
ok 71 - a used code stays 409 and a granted one answers its end date
  ---
  duration_ms: 3.533799
  type: 'test'
  ...
# Subtest: the form shows the same unknown-code message from the new answer
ok 72 - the form shows the same unknown-code message from the new answer
  ---
  duration_ms: 0.869511
  type: 'test'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/pay/webhook/route.test.ts
not ok 42 - app/api/pay/webhook/route.test.ts
  ---
  duration_ms: 1818.392203
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/pay/webhook/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the nickname is trimmed and capped before it is stored, and comes back as stored
ok 74 - the nickname is trimmed and capped before it is stored, and comes back as stored
  ---
  duration_ms: 52.012941
  type: 'test'
  ...
# Subtest: no nickname is a 400 and stores nothing; a signed-in player plays under their own name
ok 75 - no nickname is a 400 and stores nothing; a signed-in player plays under their own name
  ---
  duration_ms: 2.262285
  type: 'test'
  ...
# Subtest: refusals keep their codes: taken and full are 409, gone 404, and the limit comes first
ok 76 - refusals keep their codes: taken and full are 409, gone 404, and the limit comes first
  ---
  duration_ms: 4.589321
  type: 'test'
  ...
# Subtest: up to date is 204 with no body: the cheap answer every phone gets most of the time
ok 77 - up to date is 204 with no body: the cheap answer every phone gets most of the time
  ---
  duration_ms: 44.808214
  type: 'test'
  ...
# Subtest: a moved room is the view; the host's count is its own small answer; a gone room is 404
ok 78 - a moved room is the view; the host's count is its own small answer; a gone room is 404
  ---
  duration_ms: 6.66466
  type: 'test'
  ...
# Subtest: a code that is not six digits never reaches the database; a malformed secret is dropped
ok 79 - a code that is not six digits never reaches the database; a malformed secret is dropped
  ---
  duration_ms: 1.61235
  type: 'test'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/domain/model/turn-memory.ts:1
# import { FREE_THINKING_ROOM, createTurnMemory, thinksFirst,                            } from "@bitbaum/ai-kit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/reading/write/route.test.ts
not ok 45 - app/api/reading/write/route.test.ts
  ---
  duration_ms: 3233.772307
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/reading/write/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/domain/model/turn-memory.ts:1
# import { FREE_THINKING_ROOM, createTurnMemory, thinksFirst,                            } from "@bitbaum/ai-kit";
#          ^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/share/route.test.ts
not ok 46 - app/api/share/route.test.ts
  ---
  duration_ms: 3568.279107
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/share/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: app/api/speak/route.test.ts
not ok 47 - app/api/speak/route.test.ts
  ---
  duration_ms: 2392.301955
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/speak/route.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the language-exchange routes' guards
    # Subtest: exchange flag OFF (the default): every exchange route and the writing route is 404, and nobody's session is even read
    not ok 1 - exchange flag OFF (the default): every exchange route and the writing route is 404, and nobody's session is even read
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:88:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: exchange flag OFF: the tutor routes are 404 too, whatever the tutors flag says
    not ok 2 - exchange flag OFF: the tutor routes are 404 too, whatever the tutors flag says
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:101:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: exchange flag ON, signed out: no profile, partner list, conversation, message, report or writing help
    not ok 3 - exchange flag ON, signed out: no profile, partner list, conversation, message, report or writing help
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:107:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: a conversation id that is not an id is gone before anything is read
    not ok 4 - a conversation id that is not an id is gone before anything is read
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:114:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: tutors flag OFF (the default): every tutor route is 404, signed in or not, with the exchange on
    not ok 5 - tutors flag OFF (the default): every tutor route is 404, signed in or not, with the exchange on
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:122:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: both flags ON: the tutor routes exist and ask for an account
    not ok 6 - both flags ON: the tutor routes exist and ask for an account
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:130:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    1..6
not ok 83 - the language-exchange routes' guards
  ---
  duration_ms: 991.960151
  type: 'suite'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:11:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async SuiteContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/exchange/permissions.test.ts:37:12)
    async TestHook.run (node:internal/test_runner/test:1409:7)
    async Suite.runHook (node:internal/test_runner/test:1289:9)
    async Suite.run (node:internal/test_runner/test:1899:7)
    async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3)
  ...
# Subtest: sharing and suggestions refuse a visitor without an account
not ok 84 - sharing and suggestions refuse a visitor without an account
  ---
  duration_ms: 1062.218522
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/meet.test.ts:15:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/ai-kit' does not provide an export named 'FREE_THINKING_ROOM'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/meet.test.ts:11:8)
    async TestHook.run (node:internal/test_runner/test:1409:7)
  ...
# Subtest: the Stammtisch routes' guards
    # Subtest: signed out: no table can be asked for, read, joined, left, spoken at, reported or filtered
    not ok 1 - signed out: no table can be asked for, read, joined, left, spoken at, reported or filtered
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/permissions.test.ts:45:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: a table id that is not an id is gone before anything is read
    not ok 2 - a table id that is not an id is gone before anything is read
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/permissions.test.ts:58:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    # Subtest: the owner's rules, reports and trial are 404 for anybody who is not the owner
    not ok 3 - the owner's rules, reports and trial are 404 for anybody who is not the owner
      ---
      duration_ms: 0
      type: 'test'
      location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/permissions.test.ts:64:3'
      failureType: 'cancelledByParent'
      error: 'test did not finish before its parent and was cancelled'
      code: 'ERR_TEST_FAILURE'
      ...
    1..3
not ok 85 - the Stammtisch routes' guards
  ---
  duration_ms: 1881.360226
  type: 'suite'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/permissions.test.ts:9:1'
  failureType: 'hookFailed'
  error: "The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'"
  code: 'ERR_TEST_FAILURE'
  name: 'SyntaxError'
  stack: |-
    #asyncInstantiate (node:internal/modules/esm/module_job:455:21)
    async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
    async node:internal/modules/esm/loader:647:26
    async SuiteContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/app/api/stammtisch/permissions.test.ts:32:14)
    async TestHook.run (node:internal/test_runner/test:1409:7)
    async Suite.runHook (node:internal/test_runner/test:1289:9)
    async Suite.run (node:internal/test_runner/test:1899:7)
    async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3)
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: lib/auth/accounts.test.ts
not ok 51 - lib/auth/accounts.test.ts
  ---
  duration_ms: 1914.627042
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/accounts.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the mail speaks the language of the page the link lands on
ok 87 - the mail speaks the language of the page the link lands on
  ---
  duration_ms: 31.591555
  type: 'test'
  ...
# Subtest: Swiss German, no callback and a broken URL all fall back to Standard German
ok 88 - Swiss German, no callback and a broken URL all fall back to Standard German
  ---
  duration_ms: 6.725693
  type: 'test'
  ...
# Subtest: every site language has every kind of mail, with the link on its own line
ok 89 - every site language has every kind of mail, with the link on its own line
  ---
  duration_ms: 15.987392
  type: 'test'
  ...
# Subtest: the sign-in code is printed, spaced, only in the sign-in mail
ok 90 - the sign-in code is printed, spaced, only in the sign-in mail
  ---
  duration_ms: 0.721018
  type: 'test'
  ...
# Subtest: a German reader gets German, not the shared English template
ok 91 - a German reader gets German, not the shared English template
  ---
  duration_ms: 0.400532
  type: 'test'
  ...
# Subtest: no doubled blank lines, whichever kind
ok 92 - no doubled blank lines, whichever kind
  ---
  duration_ms: 0.681501
  type: 'test'
  ...
# Subtest: every mail also comes as laid-out HTML: one button to the link, a reason, no way to unsubscribe from a sign-in
ok 93 - every mail also comes as laid-out HTML: one button to the link, a reason, no way to unsubscribe from a sign-in
  ---
  duration_ms: 5.97508
  type: 'test'
  ...
# Subtest: the first sign-in mail of a server process already has Heidi's sender and a Reply-To that receives
ok 94 - the first sign-in mail of a server process already has Heidi's sender and a Reply-To that receives
  ---
  duration_ms: 69.883499
  type: 'test'
  ...
# Subtest: MAIL_ADDRESS in the environment wins over the contact address
ok 95 - MAIL_ADDRESS in the environment wins over the contact address
  ---
  duration_ms: 0.285754
  type: 'test'
  ...
# Subtest: Heidi excludes GitHub while keeping its core sign-in methods
not ok 96 - Heidi excludes GitHub while keeping its core sign-in methods
  ---
  duration_ms: 3.576252
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/methods.test.ts:5:1'
  failureType: 'testCodeFailure'
  error: |-
    Expected values to be strictly deep-equal:
    + actual - expected
    
    + undefined
    - [
    -   'github'
    - ]
    
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected:
    0: 'github'
  operator: 'deepStrictEqual'
  stack: |-
    TestContext.<anonymous> (file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/methods.test.ts:7:10)
    Test.runInAsyncScope (node:async_hooks:227:14)
    Test.run (node:internal/test_runner/test:1402:25)
    Test.start (node:internal/test_runner/test:1262:17)
    startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)
  ...
# Subtest: the sign-in page speaks the language of the page the person came from
ok 97 - the sign-in page speaks the language of the page the person came from
  ---
  duration_ms: 1.858038
  type: 'test'
  ...
# Subtest: the return path is always on this site
ok 98 - the return path is always on this site
  ---
  duration_ms: 0.303562
  type: 'test'
  ...
# Subtest: signing in from a page lands on that language's sign-in screen and comes back
ok 99 - signing in from a page lands on that language's sign-in screen and comes back
  ---
  duration_ms: 0.257014
  type: 'test'
  ...
# Subtest: which failure means «sign in again»
    # Subtest: the delete request, refused for an old session
    ok 1 - the delete request, refused for an old session
      ---
      duration_ms: 1.475358
      type: 'test'
      ...
    # Subtest: nothing else: another refusal of the delete, the same code on another request, a server fault
    ok 2 - nothing else: another refusal of the delete, the same code on another request, a server fault
      ---
      duration_ms: 0.420377
      type: 'test'
      ...
    1..2
ok 100 - which failure means «sign in again»
  ---
  duration_ms: 4.152863
  type: 'suite'
  ...
# Subtest: on the real auth client
    # Subtest: a delete refused with 400 SESSION_EXPIRED is announced once, and the caller still gets the error
    ok 1 - a delete refused with 400 SESSION_EXPIRED is announced once, and the caller still gets the error
      ---
      duration_ms: 53.848778
      type: 'test'
      ...
    # Subtest: a wrong password on the delete, or an old session on another request, is not
    ok 2 - a wrong password on the delete, or an old session on another request, is not
      ---
      duration_ms: 2.841113
      type: 'test'
      ...
    # Subtest: a delete that goes through announces nothing
    ok 3 - a delete that goes through announces nothing
      ---
      duration_ms: 2.30623
      type: 'test'
      ...
    1..3
ok 101 - on the real auth client
  ---
  duration_ms: 59.59459
  type: 'suite'
  ...
# Subtest: what the person reads, and where they are sent
    # Subtest: in every language: the sentence, the button and the line on the way back, each its own
    ok 1 - in every language: the sentence, the button and the line on the way back, each its own
      ---
      duration_ms: 43.942652
      type: 'test'
      ...
    # Subtest: the account screen's own line for that code is the same sentence, so one language is on screen
    ok 2 - the account screen's own line for that code is the same sentence, so one language is on screen
      ---
      duration_ms: 0.754233
      type: 'test'
      ...
    # Subtest: sign-in leads back to the account page at the delete step, in the page's language
    ok 3 - sign-in leads back to the account page at the delete step, in the page's language
      ---
      duration_ms: 0.907485
      type: 'test'
      ...
    1..3
ok 102 - what the person reads, and where they are sent
  ---
  duration_ms: 46.229134
  type: 'suite'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: lib/auth/recovery.test.ts
not ok 57 - lib/auth/recovery.test.ts
  ---
  duration_ms: 2266.595529
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/recovery.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the secret is found under either name, as the sign-in finds it
ok 104 - the secret is found under either name, as the sign-in finds it
  ---
  duration_ms: 2.268134
  type: 'test'
  ...
# Subtest: nothing signs with process.env.BETTER_AUTH_SECRET on its own
ok 105 - nothing signs with process.env.BETTER_AUTH_SECRET on its own
  ---
  duration_ms: 179.389955
  type: 'test'
  ...
# Subtest: Heidi's own domain is used only when the mail service says it is verified
ok 106 - Heidi's own domain is used only when the mail service says it is verified
  ---
  duration_ms: 1.969249
  type: 'test'
  ...
# Subtest: until the probe has answered, and while nothing of Heidi's is verified, the shared sender stays
ok 107 - until the probe has answered, and while nothing of Heidi's is verified, the shared sender stays
  ---
  duration_ms: 1.413689
  type: 'test'
  ...
# Subtest: the sender switches by itself once a domain of Heidi's is verified, and a blip does not switch it back
ok 108 - the sender switches by itself once a domain of Heidi's is verified, and a blip does not switch it back
  ---
  duration_ms: 0.957443
  type: 'test'
  ...
# Subtest: an explicit RESEND_FROM wins, and no key means nothing is asked
ok 109 - an explicit RESEND_FROM wins, and no key means nothing is asked
  ---
  duration_ms: 1.942521
  type: 'test'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: lib/auth/sign-in-code.test.ts
not ok 60 - lib/auth/sign-in-code.test.ts
  ---
  duration_ms: 2597.109619
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/sign-in-code.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: lib/auth/sign-up-code.test.ts
not ok 61 - lib/auth/sign-up-code.test.ts
  ---
  duration_ms: 2465.831385
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/sign-up-code.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# file:///home/g/dev/heidi/.claude/worktrees/useful-paths/lib/db/schema.ts:3
# import { createHeteronymTables, createManagerTables } from "@bitbaum/accountkit/auth/schema";
#          ^^^^^^^^^^^^^^^^^^^^^
# SyntaxError: The requested module '@bitbaum/accountkit/auth/schema' does not provide an export named 'createHeteronymTables'
#     at \#asyncInstantiate (node:internal/modules/esm/module_job:455:21)
#     at async ModuleJob.run (node:internal/modules/esm/module_job:553:5)
#     at async node:internal/modules/esm/loader:647:26
#     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)
# Node.js v24.22.3
# Subtest: lib/auth/site-origins.test.ts
not ok 62 - lib/auth/site-origins.test.ts
  ---
  duration_ms: 3207.280527
  type: 'test'
  location: '/home/g/dev/heidi/.claude/worktrees/useful-paths/lib/auth/site-origins.test.ts:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
# Subtest: the tab's list of steps already sent reads anything broken as none
ok 113 - the tab's list of steps already sent reads anything broken as none
  ---
  duration_ms: 5.490654
  type: 'test'
  ...
# Subtest: every decoder can read what its store writes
    # Subtest: the practice history
    ok 1 - the practice history
      ---
      duration_ms: 3.761316
      type: 'test'
      ...
    # Subtest: the learner model
    ok 2 - the learner model
      ---
      duration_ms: 1.956491
      type: 'test'
      ...
    # Subtest: the question schedule
    ok 3 - the question schedule
      ---
      duration_ms: 1.388778
      type: 'test'
      ...
    # Subtest: the kept words
    ok 4 - the kept words
      ---
      duration_ms: 1.671201
      type: 'test'
      ...
    # Subtest: the speaking takes
    ok 5 - the speaking takes
      ---
      duration_ms: 0.848408
      type: 'test'
      ...
    # Subtest: the streak
    ok 6 - the streak
      ---
      duration_ms: 1.292841
      type: 'test'
      ...
    # Subtest: the answers per word and line
    ok 7 - the answers per word and line
      ---
      duration_ms: 1.153134
      type: 'test'
      ...
    # Subtest: the sync switch
    ok 8 - the sync switch
      ---
      duration_ms: 0.615904
      type: 'test'
      ...
    # Subtest: the other devices' records
    ok 9 - the other devices' records
      ---
      duration_ms: 1.702155
      type: 'test'
      ...
    # Subtest: garbage in storage is absent, never a crash
    ok 10 - garbage in storage is absent, never a crash
      ---
      duration_ms: 1.379728
      type: 'test'
      ...
    1..10
ok 114 - every decoder can read what its store writes
  ---
  duration_ms: 20.24178
  type: 'suite'
  ...
# Subtest: every device key the privacy page declares is one settings can delete
ok 115 - every device key the privacy page declares is one settings can delete
  ---
  duration_ms: 2.70778
  type: 'test'
  ...
# Subtest: every flow the privacy page lists has a name in every language
ok 116 - every flow the privacy page lists has a name in every language
  ---
  duration_ms: 62.223832
  type: 'test'
  ...
# Subtest: no dictionary names a flow the privacy page does not list
ok 117 - no dictionary names a flow the privacy page does not list
  ---
  duration_ms: 0.751327
  type: 'test'
  ...
# Subtest: the ids match the privacy page's, so its translated labels can be reused
ok 118 - the ids match the privacy page's, so its translated labels can be reused
  ---
  duration_ms: 3.349919
  type: 'test'
  ...
# Subtest: the speaking takes are among them
ok 119 - the speaking takes are among them
  ---
  duration_ms: 0.452738
  type: 'test'
  ...
# Subtest: sizes read the way a person reads them
ok 120 - sizes read the way a person reads them
  ---
  duration_ms: 0.299212
  type: 'test'
  ...
# Subtest: reading storage on the server yields nothing rather than throwing
ok 121 - reading storage on the server yields nothing rather than throwing
  ---
  duration_ms: 2.858028
  type: 'test'
  ...
# Subtest: the snapshot is stable by identity, or useSyncExternalStore loops forever
ok 122 - the snapshot is stable by identity, or useSyncExternalStore loops forever
  ---
  duration_ms: 1.241437
  type: 'test'
  ...
# Subtest: forgetting a key invalidates the snapshot and tells the subscribers
ok 123 - forgetting a key invalidates the snapshot and tells the subscribers
  ---
  duration_ms: 1.757069
  type: 'test'
  ...
# Subtest: a declared key owns the keys stored under it
ok 124 - a declared key owns the keys stored under it
  ---
  duration_ms: 0.691264
  type: 'test'
  ...
# Subtest: theme
    # Subtest: only the three known values are themes
    ok 1 - only the three known values are themes
      ---
      duration_ms: 4.051674
      type: 'test'
      ...
    # Subtest: anything unrecognised in storage decodes to system
    ok 2 - anything unrecognised in storage decodes to system
      ---
      duration_ms: 0.839621
      type: 'test'
      ...
    # Subtest: system REMOVES the attribute rather than naming itself
    ok 3 - system REMOVES the attribute rather than naming itself
      ---
      duration_ms: 0.598851
      type: 'test'
      ...
    1..3
ok 125 - theme
  ---
  duration_ms: 8.72014
  type: 'suite'
  ...
# Subtest: the no-flash script
    # Subtest: it reads the same key the module writes
    ok 1 - it reads the same key the module writes
      ---
      duration_ms: 0.388109
      type: 'test'
      ...
    # Subtest: it cannot throw the page down
    ok 2 - it cannot throw the page down
      ---
      duration_ms: 0.410741
      type: 'test'
      ...
    # Subtest: it sets only the two explicit themes, never system
    ok 3 - it sets only the two explicit themes, never system
      ---
      duration_ms: 0.245857
      type: 'test'
      ...
    # Subtest: it actually does the thing, run for real
    ok 4 - it actually does the thing, run for real
      ---
      duration_ms: 0.788682
      type: 'test'
      ...
    # Subtest: it survives storage that throws, which is the private-window case
    ok 5 - it survives storage that throws, which is the private-window case
      ---
      duration_ms: 0.477578
      type: 'test'
      ...
    1..5
ok 126 - the no-flash script
  ---
  duration_ms: 3.010392
  type: 'suite'
  ...
# Subtest: SCENE_EAGER_SCRIPT
    # Subtest: the device decides when the reader chose nothing
    ok 1 - the device decides when the reader chose nothing
      ---
      duration_ms: 0.774349
      type: 'test'
      ...
    # Subtest: a chosen theme wins over the device
    ok 2 - a chosen theme wins over the device
      ---
      duration_ms: 0.614092
      type: 'test'
      ...
    # Subtest: never both, and a throw leaves both lazy
    ok 3 - never both, and a throw leaves both lazy
      ---
      duration_ms: 0.403144
      type: 'test'
      ...
    1..3
ok 127 - SCENE_EAGER_SCRIPT
  ---
  duration_ms: 2.313392
  type: 'suite'
  ...
# Subtest: the bar above the page
    # Subtest: its two colours are the stylesheet's own page colours
    ok 1 - its two colours are the stylesheet's own page colours
      ---
      duration_ms: 1.095022
      type: 'test'
      ...
    # Subtest: with nothing chosen it follows the device, from the server's first HTML
    ok 2 - with nothing chosen it follows the device, from the server's first HTML
      ---
      duration_ms: 0.759751
      type: 'test'
      ...
    # Subtest: a chosen theme wins over the device, before the first paint
    ok 3 - a chosen theme wins over the device, before the first paint
      ---
      duration_ms: 0.650763
      type: 'test'
      ...
    # Subtest: and it follows the choice when the reader changes it
    ok 4 - and it follows the choice when the reader changes it
      ---
      duration_ms: 0.544854
      type: 'test'
      ...
    # Subtest: the chosen tag is spelled so that React does not take it for the server's
    ok 5 - the chosen tag is spelled so that React does not take it for the server's
      ---
      duration_ms: 0.320375
      type: 'test'
      ...
    # Subtest: the app's manifest takes its one colour from the same place
    ok 6 - the app's manifest takes its one colour from the same place
      ---
      duration_ms: 0.328634
      type: 'test'
      ...
    1..6
ok 128 - the bar above the page
  ---
  duration_ms: 4.166043
  type: 'suite'
  ...
# Subtest: set before zod loads, zod reads it and never probes with Function
ok 129 - set before zod loads, zod reads it and never probes with Function
  ---
  duration_ms: 124.22086
  type: 'test'
  ...
# Subtest: the clip a lesson is about
    # Subtest: skips the opening, and is between half a minute and a minute and a half
    ok 1 - skips the opening, and is between half a minute and a minute and a half
      ---
      duration_ms: 3.736986
      type: 'test'
      ...
    # Subtest: is contiguous and the same every time
    ok 2 - is contiguous and the same every time
      ---
      duration_ms: 1.814697
      type: 'test'
      ...
    # Subtest: starts where a sentence starts and ends where one ends
    ok 3 - starts where a sentence starts and ends where one ends
      ---
      duration_ms: 0.68306
      type: 'test'
      ...
    # Subtest: stays near what a person says in ninety seconds
    ok 4 - stays near what a person says in ninety seconds
      ---
      duration_ms: 0.672919
      type: 'test'
      ...
    # Subtest: a piece too short to cut from has no clip: the lesson is about all of it
    ok 5 - a piece too short to cut from has no clip: the lesson is about all of it
      ---
      duration_ms: 0.40816
      type: 'test'
      ...
    # Subtest: text without sentence marks still gets a clip
    ok 6 - text without sentence marks still gets a clip
      ---
      duration_ms: 0.438657
      type: 'test'
      ...
    # Subtest: a line with a broken clock does not make a ten-minute clip
    ok 7 - a line with a broken clock does not make a ten-minute clip
      ---
      duration_ms: 0.402498
      type: 'test'
      ...
    1..7
ok 130 - the clip a lesson is about
  ---
  duration_ms: 10.782994
  type: 'suite'
  ...
# Subtest: a stored clip
    # Subtest: round-trips, and one that does not fit the transcript is refused
    ok 1 - round-trips, and one that does not fit the transcript is refused
      ---
      duration_ms: 0.588769
      type: 'test'
      ...
    # Subtest: says which lines belong to it; no clip means every line
    ok 2 - says which lines belong to it; no clip means every line
      ---
      duration_ms: 0.293669
      type: 'test'
      ...
    1..2
ok 131 - a stored clip
  ---
  duration_ms: 1.411309
  type: 'suite'
  ...
# Subtest: a player held to a clip
    # Subtest: stops once, on the way through the end
    ok 1 - stops once, on the way through the end
      ---
      duration_ms: 0.410403
      type: 'test'
      ...
    # Subtest: does not hold back somebody who went past it on purpose
    ok 2 - does not hold back somebody who went past it on purpose
      ---
      duration_ms: 0.193048
      type: 'test'
      ...
    # Subtest: without bounds nothing stops
    ok 3 - without bounds nothing stops
      ---
      duration_ms: 0.166992
      type: 'test'
      ...
    1..3
ok 132 - a player held to a clip
  ---
  duration_ms: 1.136304
  type: 'suite'
  ...
# Subtest: words worth listening for
    # Subtest: only words whose bridge form stands in the clip, as whole words
    ok 1 - only words whose bridge form stands in the clip, as whole words
      ---
      duration_ms: 5.711464
      type: 'test'
      ...
    # Subtest: hardest first, at most three
    ok 2 - hardest first, at most three
      ---
      duration_ms: 0.981751
      type: 'test'
      ...
    # Subtest: a word spelled the same in both, and a function word, are not key words
    ok 3 - a word spelled the same in both, and a function word, are not key words
      ---
      duration_ms: 0.30088
      type: 'test'
      ...
    # Subtest: a listed form is found, and a headword appears once
    ok 4 - a listed form is found, and a headword appears once
      ---
      duration_ms: 0.315527
      type: 'test'
      ...
    # Subtest: case and punctuation do not hide a word; nothing said, nothing named
    ok 5 - case and punctuation do not hide a word; nothing said, nothing named
      ---
      duration_ms: 0.321741
      type: 'test'
      ...
    # Subtest: hardness is distance from the bridge
    ok 6 - hardness is distance from the bridge
      ---
      duration_ms: 0.227061
      type: 'test'
      ...
    # Subtest: the active pack's vocabulary can be read as it is
    ok 7 - the active pack's vocabulary can be read as it is
      ---
      duration_ms: 3.257622
      type: 'test'
      ...
    1..7
ok 133 - words worth listening for
  ---
  duration_ms: 13.768991
  type: 'suite'
  ...
# Subtest: the order of a lesson
    # Subtest: the gist question is on screen before anything is answered
    ok 1 - the gist question is on screen before anything is answered
      ---
      duration_ms: 3.050336
      type: 'test'
      ...
    # Subtest: answering it does not open the detail questions: the second listen is a step of its own
    ok 2 - answering it does not open the detail questions: the second listen is a step of its own
      ---
      duration_ms: 0.391304
      type: 'test'
      ...
    # Subtest: the second listen cannot be reached before the gist is answered
    ok 3 - the second listen cannot be reached before the gist is answered
      ---
      duration_ms: 0.207125
      type: 'test'
      ...
    # Subtest: a detail question cannot be answered during the first listen, nor the gist during the second
    ok 4 - a detail question cannot be answered during the first listen, nor the gist during the second
      ---
      duration_ms: 0.356007
      type: 'test'
      ...
    # Subtest: the last answer ends it
    ok 5 - the last answer ends it
      ---
      duration_ms: 0.452907
      type: 'test'
      ...
    # Subtest: an answer to a question the set does not have is ignored
    ok 6 - an answer to a question the set does not have is ignored
      ---
      duration_ms: 0.283121
      type: 'test'
      ...
    # Subtest: under the gist scope the one answer ends it and there is no second listen
    ok 7 - under the gist scope the one answer ends it and there is no second listen
      ---
      duration_ms: 0.239655
      type: 'test'
      ...
    # Subtest: again starts over
    ok 8 - again starts over
      ---
      duration_ms: 0.268751
      type: 'test'
      ...
    1..8
ok 134 - the order of a lesson
  ---
  duration_ms: 7.64285
  type: 'suite'
  ...
# Subtest: the transcript comes after the attempt
    # Subtest: hidden while questions are open, shown at the end
    ok 1 - hidden while questions are open, shown at the end
      ---
      duration_ms: 0.434174
      type: 'test'
      ...
    # Subtest: and can be opened at any stage by asking, before the lesson starts too
    ok 2 - and can be opened at any stage by asking, before the lesson starts too
      ---
      duration_ms: 0.51191
      type: 'test'
      ...
    1..2
ok 135 - the transcript comes after the attempt
  ---
  duration_ms: 1.489689
  type: 'suite'
  ...
# Subtest: replays are counted, not judged
    # Subtest: each replay counts once the lesson has begun
    ok 1 - each replay counts once the lesson has begun
      ---
      duration_ms: 0.242246
      type: 'test'
      ...
    1..1
ok 136 - replays are counted, not judged
  ---
  duration_ms: 0.392464
  type: 'suite'
  ...
# Subtest: what the browser kept
    # Subtest: round-trips through the record at every stage
    ok 1 - round-trips through the record at every stage
      ---
      duration_ms: 0.557349
      type: 'test'
      ...
    # Subtest: a record from before `started` and `replays` existed still resumes
    ok 2 - a record from before `started` and `replays` existed still resumes
      ---
      duration_ms: 0.308006
      type: 'test'
      ...
    # Subtest: answers to a longer set than this one are not a record
    ok 3 - answers to a longer set than this one are not a record
      ---
      duration_ms: 0.294377
      type: 'test'
      ...
    1..3
ok 137 - what the browser kept
  ---
  duration_ms: 1.520318
  type: 'suite'
  ...
# Subtest: the summary
    # Subtest: is a count with a denominator
    ok 1 - is a count with a denominator
      ---
      duration_ms: 0.28771
      type: 'test'
      ...
    # Subtest: and the lines to hear again, each once, in order
    ok 2 - and the lines to hear again, each once, in order
      ---
      duration_ms: 0.566875
      type: 'test'
      ...
    1..2
ok 138 - the summary
  ---
  duration_ms: 1.084045
  type: 'suite'
  ...
# Subtest: how much may be asked about a piece
    # Subtest: text a person wrote carries every question, whatever is spoken
    ok 1 - text a person wrote carries every question, whatever is spoken
      ---
      duration_ms: 1.43068
      type: 'test'
      ...
    # Subtest: automatic captions carry every question only where the recogniser returns what was said
    ok 2 - automatic captions carry every question only where the recogniser returns what was said
      ---
      duration_ms: 0.673067
      type: 'test'
      ...
    # Subtest: a rendering of dialect gets the gist question only
    ok 3 - a rendering of dialect gets the gist question only
      ---
      duration_ms: 0.623336
      type: 'test'
      ...
    # Subtest: automatic captions on a source nobody described are not trusted line by line
    ok 4 - automatic captions on a source nobody described are not trusted line by line
      ---
      duration_ms: 0.329147
      type: 'test'
      ...
    # Subtest: no text, no questions
    ok 5 - no text, no questions
      ---
      duration_ms: 0.368764
      type: 'test'
      ...
    # Subtest: the pack decides: a variety whose recogniser returns it gets every question from machine text
    ok 6 - the pack decides: a variety whose recogniser returns it gets every question from machine text
      ---
      duration_ms: 0.269993
      type: 'test'
      ...
    # Subtest: the reason is in the pack, not in this file
    ok 7 - the reason is in the pack, not in this file
      ---
      duration_ms: 0.305224
      type: 'test'
      ...
    1..7
ok 139 - how much may be asked about a piece
  ---
  duration_ms: 6.787992
  type: 'suite'
  ...
# Subtest: an address inside the network is refused before any connection
ok 140 - an address inside the network is refused before any connection
  ---
  duration_ms: 8.838207
  type: 'test'
  ...
# Subtest: a public feed that redirects inside is refused at the hop
ok 141 - a public feed that redirects inside is refused at the hop
  ---
  duration_ms: 53.04449
  type: 'test'
  ...
# Subtest: a public redirect to a public address is followed
ok 142 - a public redirect to a public address is followed
  ---
  duration_ms: 6.487749
  type: 'test'
  ...
# Subtest: a body past the ceiling is cut off rather than held whole
ok 143 - a body past the ceiling is cut off rather than held whole
  ---
  duration_ms: 2.237095
  type: 'test'
  ...
# Subtest: the request
    # Subtest: numbers the lines and names the bridge, never a language of its own
    ok 1 - numbers the lines and names the bridge, never a language of its own
      ---
      duration_ms: 2.901928
      type: 'test'
      ...
    # Subtest: the pack says which languages a caption track may be in and which the questions are asked in
    ok 2 - the pack says which languages a caption track may be in and which the questions are asked in
      ---
      duration_ms: 1.22617
      type: 'test'
      ...
    1..2
ok 144 - the request
  ---
  duration_ms: 7.378298
  type: 'suite'
  ...
# Subtest: what the model sent back
    # Subtest: a well-formed set is kept, fenced or not
    ok 1 - a well-formed set is kept, fenced or not
      ---
      duration_ms: 2.93585
      type: 'test'
      ...
    # Subtest: a detail question that cites no real line is dropped, and too few left is no set
    ok 2 - a detail question that cites no real line is dropped, and too few left is no set
      ---
      duration_ms: 1.086899
      type: 'test'
      ...
    # Subtest: an answer outside the options, duplicate options or two options are refused
    ok 3 - an answer outside the options, duplicate options or two options are refused
      ---
      duration_ms: 0.813627
      type: 'test'
      ...
    # Subtest: more than five detail questions are cut, an answer given as a string is read
    ok 4 - more than five detail questions are cut, an answer given as a string is read
      ---
      duration_ms: 0.682693
      type: 'test'
      ...
    # Subtest: the stored shape round-trips and rejects a stranger
    ok 5 - the stored shape round-trips and rejects a stranger
      ---
      duration_ms: 1.622331
      type: 'test'
      ...
    1..5
ok 145 - what the model sent back
  ---
  duration_ms: 8.540792
  type: 'suite'
  ...
# Subtest: machine text of speech the recogniser does not return faithfully
    # Subtest: the request asks for the one question and no detail questions
    ok 1 - the request asks for the one question and no detail questions
      ---
      duration_ms: 0.890612
      type: 'test'
      ...
    # Subtest: detail questions the model writes anyway are not kept, and the gist cites no line
    ok 2 - detail questions the model writes anyway are not kept, and the gist cites no line
      ---
      duration_ms: 0.765967
      type: 'test'
      ...
    # Subtest: a set of just the gist question is a set under this scope, and no set under the full one
    ok 3 - a set of just the gist question is a set under this scope, and no set under the full one
      ---
      duration_ms: 0.902114
      type: 'test'
      ...
    # Subtest: a set carries its version, its scope and the variety it was written for
    ok 4 - a set carries its version, its scope and the variety it was written for
      ---
      duration_ms: 0.885914
      type: 'test'
      ...
    1..4
ok 146 - machine text of speech the recogniser does not return faithfully
  ---
  duration_ms: 4.747211
  type: 'suite'
  ...
# Subtest: what was stored before
    # Subtest: a set from before the version existed is not a set: it is written again on the next open
    ok 1 - a set from before the version existed is not a set: it is written again on the next open
      ---
      duration_ms: 0.71211
      type: 'test'
      ...
    # Subtest: a full set is not shown where the policy now allows only the gist, nor the other way round
    ok 2 - a full set is not shown where the policy now allows only the gist, nor the other way round
      ---
      duration_ms: 0.640711
      type: 'test'
      ...
    # Subtest: a set written for another variety is not this one's
    ok 3 - a set written for another variety is not this one's
      ---
      duration_ms: 0.288871
      type: 'test'
      ...
    # Subtest: a set stored under the pack's tag is the course's set: it is not written again for a rename
    ok 4 - a set stored under the pack's tag is the course's set: it is not written again for a rename
      ---
      duration_ms: 0.436815
      type: 'test'
      ...
    # Subtest: a stored gist set never yields detail questions, whatever the row holds
    ok 5 - a stored gist set never yields detail questions, whatever the row holds
      ---
      duration_ms: 0.320058
      type: 'test'
      ...
    1..5
ok 147 - what was stored before
  ---
  duration_ms: 3.185053
  type: 'suite'
  ...
# Subtest: a question may not give itself away by its wording
    # Subtest: a right option that repeats four words of its evidence line is a copy
    ok 1 - a right option that repeats four words of its evidence line is a copy
      ---
      duration_ms: 3.311576
      type: 'test'
      ...
    # Subtest: three shared words are a paraphrase, not a copy
    ok 2 - three shared words are a paraphrase, not a copy
      ---
      duration_ms: 0.827541
      type: 'test'
      ...
    # Subtest: the run is looked for in the evidence line, not in the whole transcript
    ok 3 - the run is looked for in the evidence line, not in the whole transcript
      ---
      duration_ms: 0.475872
      type: 'test'
      ...
    # Subtest: a wrong option that was said word for word is refused
    ok 4 - a wrong option that was said word for word is refused
      ---
      duration_ms: 0.567905
      type: 'test'
      ...
    # Subtest: with a clip, only what is heard counts as said
    ok 5 - with a clip, only what is heard counts as said
      ---
      duration_ms: 0.52018
      type: 'test'
      ...
    # Subtest: a faulty detail question is dropped and counted, the rest stay
    ok 6 - a faulty detail question is dropped and counted, the rest stay
      ---
      duration_ms: 1.283262
      type: 'test'
      ...
    # Subtest: a faulty gist question leaves no set, and neither does a full set with nothing left
    ok 7 - a faulty gist question leaves no set, and neither does a full set with nothing left
      ---
      duration_ms: 0.824006
      type: 'test'
      ...
    # Subtest: of two attempts the one that asks more is kept, and a set of one detail question still decodes
    ok 8 - of two attempts the one that asks more is kept, and a set of one detail question still decodes
      ---
      duration_ms: 0.739236
      type: 'test'
      ...
    1..8
ok 148 - a question may not give itself away by its wording
  ---
  duration_ms: 9.636769
  type: 'suite'
  ...
# Subtest: a set about a clip
    # Subtest: the model reads the clip only, under the transcript's own line numbers
    ok 1 - the model reads the clip only, under the transcript's own line numbers
      ---
      duration_ms: 0.563816
      type: 'test'
      ...
    # Subtest: evidence outside the clip is not evidence
    ok 2 - evidence outside the clip is not evidence
      ---
      duration_ms: 0.714534
      type: 'test'
      ...
    # Subtest: the clip is stored with the set; a set from before clips is written again
    ok 3 - the clip is stored with the set; a set from before clips is written again
      ---
      duration_ms: 0.971388
      type: 'test'
      ...
    1..3
ok 149 - a set about a clip
  ---
  duration_ms: 2.733559
  type: 'suite'
  ...
# Subtest: what a pasted link resolves to
    # Subtest: a publisher's page → its feed → a podcast with episodes
    ok 1 - a publisher's page → its feed → a podcast with episodes
      ---
      duration_ms: 91.520284
      type: 'test'
      ...
    # Subtest: the feed URL itself
    ok 2 - the feed URL itself
      ---
      duration_ms: 6.268169
      type: 'test'
      ...
    # Subtest: an Apple Podcasts link, through the lookup
    ok 3 - an Apple Podcasts link, through the lookup
      ---
      duration_ms: 4.495129
      type: 'test'
      ...
    # Subtest: Spotify is named as the one link that cannot be followed
    ok 4 - Spotify is named as the one link that cannot be followed
      ---
      duration_ms: 0.685766
      type: 'test'
      ...
    # Subtest: a page with no feed is not found; a dead host is unreachable; nonsense is invalid
    ok 5 - a page with no feed is not found; a dead host is unreachable; nonsense is invalid
      ---
      duration_ms: 2.001677
      type: 'test'
      ...
    # Subtest: a YouTube handle still resolves through the channel page and the Atom feed
    ok 6 - a YouTube handle still resolves through the channel page and the Atom feed
      ---
      duration_ms: 6.005753
      type: 'test'
      ...
    1..6
ok 150 - what a pasted link resolves to
  ---
  duration_ms: 115.560211
  type: 'suite'
  ...
# Subtest: the sweep's read
    # Subtest: goes by the row's kind
    ok 1 - goes by the row's kind
      ---
      duration_ms: 4.175015
      type: 'test'
      ...
    1..1
ok 151 - the sweep's read
  ---
  duration_ms: 4.706582
  type: 'suite'
  ...
# Subtest: a publisher's transcript
    # Subtest: SRT, WebVTT and the podcast JSON are all read; HTML is not
    ok 1 - SRT, WebVTT and the podcast JSON are all read; HTML is not
      ---
      duration_ms: 6.014389
      type: 'test'
      ...
    1..1
ok 152 - a publisher's transcript
  ---
  duration_ms: 6.596284
  type: 'suite'
  ...
# Subtest: a dialect episode comes back labelled as a rendering, an ordinary one as automatic
ok 153 - a dialect episode comes back labelled as a rendering, an ordinary one as automatic
  ---
  duration_ms: 144.115139
  type: 'test'
  ...
# Subtest: a stored rendering survives decoding as a rendering
ok 154 - a stored rendering survives decoding as a rendering
  ---
  duration_ms: 1.639433
  type: 'test'
  ...
# Subtest: a podcast feed
    # Subtest: reads the show, its artwork and every episode with its audio
    ok 1 - reads the show, its artwork and every episode with its audio
      ---
      duration_ms: 19.168479
      type: 'test'
      ...
    # Subtest: a page or an Atom feed is not a podcast
    ok 2 - a page or an Atom feed is not a podcast
      ---
      duration_ms: 0.724544
      type: 'test'
      ...
    # Subtest: a publisher's transcript tag and an HTML description are read
    ok 3 - a publisher's transcript tag and an HTML description are read
      ---
      duration_ms: 5.918475
      type: 'test'
      ...
    # Subtest: durations in every spelling
    ok 4 - durations in every spelling
      ---
      duration_ms: 0.429127
      type: 'test'
      ...
    # Subtest: ids tell a feed from a YouTube channel by shape
    ok 5 - ids tell a feed from a YouTube channel by shape
      ---
      duration_ms: 1.196032
      type: 'test'
      ...
    1..5
ok 155 - a podcast feed
  ---
  duration_ms: 32.072317
  type: 'suite'
  ...
# Subtest: finding the feed
    # Subtest: the autodiscovery link, SRF's feed path, or nothing
    ok 1 - the autodiscovery link, SRF's feed path, or nothing
      ---
      duration_ms: 1.439891
      type: 'test'
      ...
    # Subtest: Apple's lookup names the feed
    ok 2 - Apple's lookup names the feed
      ---
      duration_ms: 1.265574
      type: 'test'
      ...
    1..2
ok 156 - finding the feed
  ---
  duration_ms: 3.428049
  type: 'suite'
  ...
# Subtest: a transcript Heidi wrote herself
    # Subtest: timed words become lines at sentence ends and pauses
    ok 1 - timed words become lines at sentence ends and pauses
      ---
      duration_ms: 1.835084
      type: 'test'
      ...
    # Subtest: the podcast namespace's JSON transcript
    ok 2 - the podcast namespace's JSON transcript
      ---
      duration_ms: 1.72171
      type: 'test'
      ...
    1..2
ok 157 - a transcript Heidi wrote herself
  ---
  duration_ms: 4.680763
  type: 'suite'
  ...
# Subtest: a show followed by its feed is known by its name on the publisher's domain
ok 158 - a show followed by its feed is known by its name on the publisher's domain
  ---
  duration_ms: 4.421437
  type: 'test'
  ...
# Subtest: the same name from another publisher is not the register's show
ok 159 - the same name from another publisher is not the register's show
  ---
  duration_ms: 1.153056
  type: 'test'
  ...
# Subtest: the row pressed and the exact address still decide first
ok 160 - the row pressed and the exact address still decide first
  ---
  duration_ms: 0.579709
  type: 'test'
  ...
# [channels] sweep failed for one channel { channelId: 'UC_poison', error: 'Invalid code point 1114112' }
# Subtest: the sweep
    # Subtest: records what is new, wakes the right people, and forgets a dead browser
    ok 1 - records what is new, wakes the right people, and forgets a dead browser
      ---
      duration_ms: 11.47711
      type: 'test'
      ...
    # Subtest: a dead browser is tried once per sweep, not once per video
    ok 2 - a dead browser is tried once per sweep, not once per video
      ---
      duration_ms: 1.281225
      type: 'test'
      ...
    # Subtest: a feed with nothing new wakes nobody and touches no subscription
    ok 3 - a feed with nothing new wakes nobody and touches no subscription
      ---
      duration_ms: 1.136351
      type: 'test'
      ...
    # Subtest: following a channel does not ring for its back catalogue
    ok 4 - following a channel does not ring for its back catalogue
      ---
      duration_ms: 1.413613
      type: 'test'
      ...
    1..4
ok 161 - the sweep
  ---
  duration_ms: 19.982073
  type: 'suite'
  ...
# Subtest: one channel that throws is recorded as failed, and the next one is still swept
ok 162 - one channel that throws is recorded as failed, and the next one is still swept
  ---
  duration_ms: 7.598614
  type: 'test'
  ...
# Subtest: a pasted transcript
    # Subtest: the platform's panel copy: a time on one line, the words on the next
    ok 1 - the platform's panel copy: a time on one line, the words on the next
      ---
      duration_ms: 17.689598
      type: 'test'
      ...
    # Subtest: the same, with the time and the words on one line, bracketed or not
    ok 2 - the same, with the time and the words on one line, bracketed or not
      ---
      duration_ms: 1.038559
      type: 'test'
      ...
    # Subtest: WebVTT and SRT cues, with their own end times and wrapped text
    ok 3 - WebVTT and SRT cues, with their own end times and wrapped text
      ---
      duration_ms: 0.79316
      type: 'test'
      ...
    # Subtest: prose with no times is not a transcript
    ok 4 - prose with no times is not a transcript
      ---
      duration_ms: 0.671254
      type: 'test'
      ...
    # Subtest: clock readings
    ok 5 - clock readings
      ---
      duration_ms: 0.65942
      type: 'test'
      ...
    1..5
ok 163 - a pasted transcript
  ---
  duration_ms: 26.299454
  type: 'suite'
  ...
# Subtest: fragments
    # Subtest: are joined until a sentence ends, a pause falls or the line gets long
    ok 1 - are joined until a sentence ends, a pause falls or the line gets long
      ---
      duration_ms: 0.880186
      type: 'test'
      ...
    # Subtest: stage directions and blanks are dropped
    ok 2 - stage directions and blanks are dropped
      ---
      duration_ms: 0.673699
      type: 'test'
      ...
    1..2
ok 164 - fragments
  ---
  duration_ms: 2.497397
  type: 'suite'
  ...
# Subtest: the stored shape
    # Subtest: is checked rather than trusted
    ok 1 - is checked rather than trusted
      ---
      duration_ms: 1.274158
      type: 'test'
      ...
    # Subtest: the excerpt a question set is written from is whole lines up to a budget
    ok 2 - the excerpt a question set is written from is whole lines up to a budget
      ---
      duration_ms: 1.066396
      type: 'test'
      ...
    1..2
ok 165 - the stored shape
  ---
  duration_ms: 3.211025
  type: 'suite'
  ...
# Subtest: what a learner pastes
    # Subtest: every spelling of a channel resolves to one reference
    ok 1 - every spelling of a channel resolves to one reference
      ---
      duration_ms: 6.6019
      type: 'test'
      ...
    # Subtest: anything that is not YouTube is refused rather than fetched
    ok 2 - anything that is not YouTube is refused rather than fetched
      ---
      duration_ms: 0.591628
      type: 'test'
      ...
    1..2
ok 166 - what a learner pastes
  ---
  duration_ms: 11.75055
  type: 'suite'
  ...
# Subtest: the channel feed
    # Subtest: reads the name, the id and every video with its date
    ok 1 - reads the name, the id and every video with its date
      ---
      duration_ms: 6.410986
      type: 'test'
      ...
    # Subtest: an HTML error page is not a feed
    ok 2 - an HTML error page is not a feed
      ---
      duration_ms: 0.372828
      type: 'test'
      ...
    1..2
ok 167 - the channel feed
  ---
  duration_ms: 8.82063
  type: 'suite'
  ...
# Subtest: the channel page
    # Subtest: the page's own id is read from the canonical link, not the first id in the data
    ok 1 - the page's own id is read from the canonical link, not the first id in the data
      ---
      duration_ms: 1.202042
      type: 'test'
      ...
    # Subtest: oEmbed names who posted a video
    ok 2 - oEmbed names who posted a video
      ---
      duration_ms: 0.622317
      type: 'test'
      ...
    1..2
ok 168 - the channel page
  ---
  duration_ms: 2.468438
  type: 'suite'
  ...
# Subtest: captions
    # Subtest: the track list is read out of the watch page
    ok 1 - the track list is read out of the watch page
      ---
      duration_ms: 1.38717
      type: 'test'
      ...
    # Subtest: being refused is told apart from a video with no captions
    ok 2 - being refused is told apart from a video with no captions
      ---
      duration_ms: 0.389929
      type: 'test'
      ...
    # Subtest: an uploaded track beats an automatic one, and the pack's order decides between uploaded ones
    ok 3 - an uploaded track beats an automatic one, and the pack's order decides between uploaded ones
      ---
      duration_ms: 0.906825
      type: 'test'
      ...
    # Subtest: the track is asked for as json3
    ok 4 - the track is asked for as json3
      ---
      duration_ms: 0.718804
      type: 'test'
      ...
    # Subtest: json3 events become lines, appends and empties dropped, fragments joined
    ok 5 - json3 events become lines, appends and empties dropped, fragments joined
      ---
      duration_ms: 6.529154
      type: 'test'
      ...
    # Subtest: the older XML shape is read too
    ok 6 - the older XML shape is read too
      ---
      duration_ms: 2.638133
      type: 'test'
      ...
    # Subtest: entities, numeric and named
    ok 7 - entities, numeric and named
      ---
      duration_ms: 0.38901
      type: 'test'
      ...
    1..7
ok 169 - captions
  ---
  duration_ms: 14.390655
  type: 'suite'
  ...
# Subtest: an entity that is not a character never throws and never writes a NUL
ok 170 - an entity that is not a character never throws and never writes a NUL
  ---
  duration_ms: 0.358356
  type: 'test'
  ...
# Subtest: a guest gets a small teaser of each feature that has one, and nothing of the ones behind an account
ok 171 - a guest gets a small teaser of each feature that has one, and nothing of the ones behind an account
  ---
  duration_ms: 5.694172
  type: 'test'
  ...
# Subtest: each guest number is an environment setting, the chat's under its older name; a typo keeps the default
ok 172 - each guest number is an environment setting, the chat's under its older name; a typo keeps the default
  ---
  duration_ms: 1.056625
  type: 'test'
  ...
# Subtest: the teaser ceiling: one franc a day billed by default, off when asked, 0 pauses, a typo keeps the default
ok 173 - the teaser ceiling: one franc a day billed by default, off when asked, 0 pauses, a typo keeps the default
  ---
  duration_ms: 7.119809
  type: 'test'
  ...
# Subtest: the table reads every tier's numbers from the one place they are set
ok 174 - the table reads every tier's numbers from the one place they are set
  ---
  duration_ms: 2.592231
  type: 'test'
  ...
# Subtest: a deployment that switched the free daily count off shows no count, not zero
ok 175 - a deployment that switched the free daily count off shows no count, not zero
  ---
  duration_ms: 0.735632
  type: 'test'
  ...
# Subtest: every figure on the sheet has the page it was read from, and that page is the strategy's
ok 176 - every figure on the sheet has the page it was read from, and that page is the strategy's
  ---
  duration_ms: 4.020817
  type: 'test'
  ...
# Subtest: the sheet names no price and none of the claims a product without customers cannot make
ok 177 - the sheet names no price and none of the claims a product without customers cannot make
  ---
  duration_ms: 1.926695
  type: 'test'
  ...
# Subtest: the German sheet addresses its reader as «Sie», never «du»
ok 178 - the German sheet addresses its reader as «Sie», never «du»
  ---
  duration_ms: 3.169952
  type: 'test'
  ...
# Subtest: a renamed sector-page question fails here, not as a blank on paper
ok 179 - a renamed sector-page question fails here, not as a blank on paper
  ---
  duration_ms: 1.294243
  type: 'test'
  ...
# Interrupted while running: lib/config/call-guide.test.ts at /home/g/dev/heidi/.claude/worktrees/useful-paths/lib/config/call-guide.test.ts:1:1
