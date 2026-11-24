import { describe, expect, test } from "bun:test";
import { readTheme, resolveTheme } from "./workspace-theme.js";

describe("saved workspace theme", () => {
  test("a saved dark preference stays dark even on a light device", () => {
    const storage = { getItem: () => "dark" };
    expect(resolveTheme(readTheme(storage), false)).toBe("dark");
  });
  test("only system mode follows the device preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
  });
  test("invalid or unavailable saved preferences use light", () => {
    expect(readTheme({ getItem: () => "unknown" })).toBe("light");
    expect(readTheme({ getItem: () => { throw new Error("Blocked"); } })).toBe("light");
  });
});