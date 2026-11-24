import { describe, expect, it } from "bun:test";
import { railState } from "./sidebar-rail";

describe("collapsed sidebar rail", () => {
  it("hovering a collapsed rail peeks it open without pinning", () => {
    expect(railState({ collapsed: true, peek: true })).toEqual({ railed: false, peeking: true });
  });
  it("leaving the rail without the chevron returns to collapsed", () => {
    expect(railState({ collapsed: true, peek: false })).toEqual({ railed: true, peeking: false });
  });
  it("an open account or workspace menu holds the rail open, closing restores it", () => {
    expect(railState({ collapsed: true, menuHold: true }).railed).toBe(false);
    expect(railState({ collapsed: true, menuHold: false }).railed).toBe(true);
  });
  it("an expanded sidebar is never a peek", () => {
    expect(railState({ collapsed: false, peek: true })).toEqual({ railed: false, peeking: false });
  });
});
