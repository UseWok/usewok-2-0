import { test, expect } from "bun:test";
import { readTheme } from "./workspace-theme";

test("documentation and workspace share one theme preference", () => {
  expect(readTheme({ getItem: (k) => (k === "usewok.workspace.theme" ? "dark" : null) })).toBe("dark");
  expect(readTheme({ getItem: () => null })).toBe("light");
  expect(readTheme({ getItem: (k) => (k === "usewok.documentation.theme" ? "dark" : null) })).toBe("light");
});
