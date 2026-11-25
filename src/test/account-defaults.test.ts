import { describe, expect, it } from "vitest";
import { nextUsername, prettyName, usernameBase, workspaceTitle } from "@/lib/account-defaults";

describe("account defaults from the email", () => {
  it("support@ gives display name, username and workspace title", () => {
    expect(prettyName("support@usewok.com")).toBe("Support");
    expect(usernameBase("support@usewok.com")).toBe("support");
    expect(workspaceTitle("support@usewok.com")).toBe("Support workspace");
  });
  it("adds 1, 2, 3 when the username is taken", () => {
    expect(nextUsername("support", [])).toBe("support");
    expect(nextUsername("support", ["support"])).toBe("support1");
    expect(nextUsername("support", ["Support", "support1"])).toBe("support2");
  });
});
