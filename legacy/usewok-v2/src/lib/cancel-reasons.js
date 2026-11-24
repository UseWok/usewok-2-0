export const CANCEL_REASONS = ["Too expensive", "Switching to another product", "Missing a feature", "Not using it enough", "Something else"];
/** Confirm is allowed only with a picked reason and a sentence of at least 10 characters. */
export const canConfirmCancel = (picked, why) => CANCEL_REASONS.includes(picked) && String(why || "").trim().length >= 10;
