// Friend-referral codes (UW + 5 characters + 1 check character), same rule as the pages' tt-invite.js.
const AL = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function isValidReferralCode(code: unknown): code is string {
  if (typeof code !== "string" || !/^UW[0-9A-HJ-NP-Z]{6}$/.test(code)) return false;
  let sum = 0;
  for (let i = 0; i < 5; i++) sum += AL.indexOf(code[2 + i]!) * (i + 3);
  return AL[sum % AL.length] === code[7];
}
