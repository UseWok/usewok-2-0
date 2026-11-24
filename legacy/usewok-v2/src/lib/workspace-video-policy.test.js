import { describe, expect, test } from "bun:test";
import { workspaceVideoSandbox } from "./workspace-video-policy";

describe("workspace video embed permissions", () => {
  test("arbitrary video pages cannot access same-origin session storage", () => {
    expect(workspaceVideoSandbox("embed").split(" ")).not.toContain("allow-same-origin");
  });
  test("embedded videos cannot navigate the parent or open popups", () => {
    for (const kind of ["youtube", "vimeo", "embed"]) {
      expect(workspaceVideoSandbox(kind).split(" ")).not.toContain("allow-top-navigation");
      expect(workspaceVideoSandbox(kind).split(" ")).not.toContain("allow-popups");
    }
  });
  test("known external players retain their required playback permissions", () => {
    expect(workspaceVideoSandbox("youtube")).toBe("allow-scripts allow-same-origin allow-presentation");
    expect(workspaceVideoSandbox("vimeo")).toBe("allow-scripts allow-same-origin allow-presentation");
  });
});