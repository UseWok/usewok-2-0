import { describe, expect, test } from "bun:test";
import { isDisposableEmail } from "./disposable-email.js";

describe("disposable email filter", () => {
  test("known throwaway providers are rejected", () => {
    expect(isDisposableEmail("bot@mailinator.com")).toBe(true);
    expect(isDisposableEmail("Bot@YOPMAIL.com")).toBe(true);
    expect(isDisposableEmail("x@temp-mail.org")).toBe(true);
    expect(isDisposableEmail("x@sub.mailinator.com")).toBe(true);
  });
  test("real addresses and malformed input behave safely", () => {
    expect(isDisposableEmail("jane@acme.io")).toBe(false);
    expect(isDisposableEmail("founder@gmail.com")).toBe(false);
    expect(isDisposableEmail("not-an-email")).toBe(true);
    expect(isDisposableEmail("")).toBe(true);
    expect(isDisposableEmail(null)).toBe(true);
  });
});
