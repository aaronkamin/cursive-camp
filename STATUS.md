# Phase 1 status

Phase 1 is prepared on `phase-1-ipad-testing`, based on `b57b37d`. Production is gated on Aaron. The Cloudflare Pages check for `b57b37d` reported a successful deploy, and its build assets match the production alias. Review the PR preview before merging to `main`. The expired classic token was left alone.

## Physical iPad findings on `17fa5fd`

| Check | Aaron’s result |
| --- | --- |
| Portrait and landscape | Passed |
| Apple Pencil, second touch and rotation | Passed |
| Offline resume | Passed |
| Reading with the answer field focused | Failed. Tapping the field caused continuous flicker and overlapping layout. |
| Desk Listen | Failed. Pronunciation did not play. |

The PR remains a draft. Aaron must physically retest Reading on the updated preview and explicitly approve before any merge or production deployment.

## Baseline audit and fixes

The test was reproduced in desktop WebKit with iPad touch settings at 810 × 1080 and 1080 × 810. On the original landscape layout, **Score Writing** ended 5 px above the fold. Scoring then undoing the only stroke removed **Next** and disabled **Score Writing** without a cue.

| Area | Confirmed in the baseline | Phase 1 behavior |
| --- | --- | --- |
| Stale writing score | A new stroke kept the old score and Next. Undo and Clear hid Next at the canvas while assessment state still held the score. | One current evaluation drives the score and action. Drawing, Undo, and Clear invalidate it. The fixed action bar explains how to continue. |
| Retry scoring | Writing kept the maximum score. | The latest scored version of the writing counts when the child advances. Any alternate child-friendly scoring rule is Aaron’s call. |
| Vocabulary | The answer could be edited after reveal and counted again on Next. | The first score locks recall for that item. Ink edits invalidate penmanship only. An empty typed answer at scoring counts as missed. |
| Reading | All words appeared in one list. Continuing accepted blanks without an explicit skip. Baseline OS keyboard overlap was not independently reproduced. | One word with progress. Answer or choose **Skip Word**. Matching ignores case, spaces, and punctuation. On iPad, the prompt and answer sit side by side, with the actions next to the answer. Safari handles keyboard panning without app-driven scrolling. |
| Resume | Refresh and navigation lost the draft. A same-track profile change could carry live state between students. | The browser saves each draft under its profile and level. **Resume Test** and confirmed **Start Over** appear on return. **Exit** confirms and keeps the draft. |
| Duplicate saves | The baseline allowed repeated save calls and had no record-level deduplication. A duplicate transcript was not reproduced with ordinary taps. | A draft has a stable attempt ID. Replayed advances and finalization cannot add a second result for that draft. |
| Recommendations | Every result used the same preset lessons for its level. | Lessons reflect the lowest-scoring section. Tied sections each get a suggestion. |
| Pencil and touch | The canvas had no active-pointer ID, finalized on cancellation, and redrew every move. Canvas scroll prevention already existed. | One pointer draws, coalesced samples are accepted, interrupted strokes are dropped, and saved ink survives resize. Canvas gestures and context menus stay suppressed. |
| Scoring fairness | The beginner evaluator accepted a synthetic “dog” for “cat” at 69%. The existing unrelated scribble test already failed as intended. | Clean, wobbly and offset/scaled fixtures pass. Wrong words, a dense scribble and near-empty marks fail on all three tracks. Feedback points to concrete corrections. |
| Offline and privacy | A fixed cache version precached the HTML shell without its built JS and CSS. Google Fonts made external requests. | Complete, build-versioned precache uses the canonical site URL so Cloudflare redirects cannot break offline launch. Updates activate without reloading a test. The app uses system fonts and on-device pronunciation in Words and vocabulary practice. |
| Storage and release | Legacy profile migration already had an established key and schema. Storage errors could go unnoticed. | The same key and v1/v2 profiles remain supported. Drafts are optional, unreadable original data is preserved, and quota failures are surfaced. CI, a typecheck script, an error boundary, and accessibility improvements are included. |

## Verification and remaining risks

- The v1/v2 profile and progress fixtures passed before the storage code changed. Regression coverage also checks latest-score retries, score invalidation, vocabulary locking, reading skips and normalization, profile and level isolation, exit and resume, duplicate Finish, recommendations, pointer ownership and cancellation, and the update/offline path.
- A 400-event synthetic stroke in desktop WebKit triggered 382 redraws at each baseline size. Canvas-call time measured p95 at the timer’s 0 ms resolution and at most 1 ms. This was JavaScript timing, with no measurement of device frame pacing. The drawing renderer was kept.
- The browser suite emulates iPad dimensions, touch and keyboard viewport geometry. Aaron’s physical-iPad keyboard result on `17fa5fd` supersedes the earlier browser result.
- Handwriting scores are calibrated on synthetic geometry. A child’s samples should be checked on-device before further tuning. Phase 2 can rotate equivalent prompts from an item bank, once Aaron chooses the retake experience.
- The PR’s CI run includes an `ipad-screenshots` artifact with overview, writing, reading, vocabulary, report, and resume in both orientations. Screenshots use the sample River profile.

## Aaron’s physical iPad retest

Open the updated PR preview. In both portrait and landscape, enter Reading, tap the answer field, and watch the layout while the docked keyboard opens. Check that the cursive prompt and input stay visible, with no flicker or overlap. Type an answer, advance, tap the next field, then dismiss the keyboard and try **Skip Word**. Please report the preview commit and whether Reading passed in both orientations.

- In Vocabulary, type an answer. Check that **Done** dismisses the keyboard, then tap the answer again and start drawing to check that the keyboard closes and Score Writing is reachable. Check whether the first stroke survives the keyboard movement and whether the next stroke works normally.
- Play **Listen** in Words and from a vocabulary item in Practice. Check for audible speech online and offline with device sound enabled. Desk now has no Listen control.
- In Writing, draw two strokes and score. Tap **Undo** once. One stroke should remain, and Score Writing should replace Next. This passed the touch regression in both desktop WebKit iPad viewports.

## Full iPad checklist

- Follow the [installation steps](README.md#install-and-test-on-ipad) using the PR preview. Use the existing production icon after approval to verify the update with the existing profile and progress.
- In portrait and landscape, score a word, then add ink, undo, or clear. Check that the score and Next disappear immediately and that the visible action explains how to proceed. Score again and check that Next is visible.
- Open the docked keyboard in Reading in both orientations. Keep the cursive word and input in view while typing. Try a mixed-case answer with punctuation, then use **Skip Word** on another prompt.
- Score a deliberately wrong typed vocabulary answer. Edit the ink and check that the typed answer stays locked. Double-tap **Finish Test** and check for one saved result.
- Switch levels or profiles, reopen a test after backgrounding, and try **Exit**, **Resume Test**, and **Start Over**. Check that each draft belongs to the right profile and level.
- Draw with a finger and Apple Pencil. Add a second contact, rotate mid-stroke, and test a longer word for lag. Check that a fresh stroke starts cleanly and that completed strokes stay visible.
- Close and reopen the Home Screen app offline. Return online and test upgrading the same installation. Keep any handwriting samples and exports on the device.
