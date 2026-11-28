# Correct the onboarding journey and purchase screen

## Build
- Make every questionnaire step, analysis result, and recommendation screen a real browser-history entry so Back moves one screen at a time without losing locally saved answers or results.
- Restore saved completed results on a later visit, while keeping earlier questionnaire steps reachable through browser Back.
- Rework the last question into a contained, scrollable panel: the heading recedes behind a subtle white blur edge as options scroll, the country menu stays inside the viewport, and flags are removed.
- Make scan findings vary from the measured site signals and questionnaire answers, with specific evidence and conservative fallback findings rather than identical generic output.
- Match the supplied purchase reference closely: readable two-column Growth card, compact add-ons, fixed summary proportions, aligned pricing, and a one-screen desktop composition when space allows; retain clean scrolling on smaller screens.

## Validation
- Test browser Back and Forward across all questions, results, and recommendation, including reload with saved results.
- Check the last question and country selector on phone, portrait tablet, landscape tablet, and desktop without clipping.
- Compare the purchase page against the supplied reference at desktop size, then verify mobile readability and payment controls.
- Confirm the current build remains successful and no unrelated page changes.

## Technical details
- Keep onboarding answers and analysis in their existing local persistence modules; add only a small persisted phase marker and deterministic history initialization.
- Derive findings from the existing zero-cost site-signals response plus questionnaire selections; do not add paid APIs or fabricated metrics.
- Limit edits to onboarding presentation, history state, and the existing site-signals response only if additional measured fields are required.
