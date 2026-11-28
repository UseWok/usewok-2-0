# Surgical pricing spacing correction

## Scope
Adjust only the spacing below the three primary feature lists in the shared pricing cards.

## Changes
- Preserve every card element above the primary feature lists unchanged.
- Keep the desktop subgrid so all three dividers and card bottoms remain aligned.
- Remove the per-card divider margin that compounds with the stretched shared feature row.
- Set one controlled desktop gap of approximately 28px after Authority’s tallest feature list.
- Keep approximately 16px from each divider to “Also included:” and preserve current secondary-row spacing.
- Leave tablet/mobile stacking behavior intact, with natural local spacing when cards no longer share a row.

## Verification
- Compare desktop card measurements in the running preview: aligned dividers, 24–32px after Authority’s list, about 16px before “Also included,” and aligned bottoms.
- Confirm titles, descriptions, prices, buttons, badge, card widths, and upper positions are unchanged.
- Check tablet and phone layouts for clean stacking and no overflow.
