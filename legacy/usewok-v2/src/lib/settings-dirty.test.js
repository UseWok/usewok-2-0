import { describe, expect, it } from "vitest";
import { isNameDirty, leavesGeneral } from "./settings-dirty";

describe("Settings save bar", () => {
  it("shows only when the name differs from the saved name", () => {
    expect(isNameDirty("Firenum", "Firenum")).toBe(false);
    expect(isNameDirty("Firenum ", "Firenum")).toBe(false);
    expect(isNameDirty("Firenum 2", "Firenum")).toBe(true);
  });
  it("asks before leaving General, never when staying on it", () => {
    expect(leavesGeneral({ pathname: "/app/workspace-settings", search: "?section=general&workspace=a" })).toBe(false);
    expect(leavesGeneral({ pathname: "/app/workspace-settings", search: "" })).toBe(true);
    expect(leavesGeneral({ pathname: "/app", search: "" })).toBe(true);
  });
});
