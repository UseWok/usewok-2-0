# Questionnaire analysis and recommendation flow

## Build
- Keep the existing five-question layout and default the first answer on each single-choice step; optional channels remain opt-in.
- Rename the final action to “Looks good”. Start a separate, deterministic onboarding analysis as soon as a valid new website is confirmed; reuse it for the same URL and replace it only when the website changes.
- Show the four-step full-screen analysis sequence for about 4.1 seconds after the last answer, using “publish” language and a restrained animated blue outline.
- Add the results screen from the reference, with a rising table entrance, questionnaire-aware findings, and both “Get started” actions opening the recommendation screen.
- Add the recommendation screen from the reference, preserving selected channels, showing only relevant optional upgrades, and connecting its primary action to the existing Growth checkout flow.
- Keep this onboarding analysis fully separate from the workspace scan and remove any workspace-scan dependency from this flow.

## Responsive and validation
- Match the supplied desktop composition closely, then adapt it cleanly for phones and portrait tablets without horizontal overflow.
- Keep all copy in US English and respect reduced-motion preferences.
- Verify the full flow for new URL, same URL, changed URL, default answers, optional YouTube selection, and both result-page actions.
