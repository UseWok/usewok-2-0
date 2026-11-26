import { describe, expect, it } from "vitest";
import { cleanFiles } from "@/lib/support.server";
import { SUPPORT_IDENTITIES } from "@/lib/support-identities";

describe("support attachments", () => {
  it("accepts a KLIPY GIF so it can persist and render after refresh", () => {
    const gif = "https://media.klipy.com/example/happy.gif";
    expect(cleanFiles([{ n: "Happy", img: gif }])).toEqual([{ n: "Happy", img: gif }]);
  });

  it("does not persist an arbitrary remote image URL", () => {
    expect(cleanFiles([{ n: "Unsafe", img: "https://example.com/tracker.svg" }])).toEqual([{ n: "Unsafe" }]);
  });

  it("keeps at most four attachments", () => {
    const files = Array.from({ length: 6 }, (_, i) => ({ n: `file-${i}` }));
    expect(cleanFiles(files)).toHaveLength(4);
  });
});

describe("admin sender identities", () => {
  it("uses Antoine Valton and the uploaded Founder portrait", () => {
    expect(SUPPORT_IDENTITIES.founder.author).toBe("Antoine Valton");
    expect(SUPPORT_IDENTITIES.founder.avatar).toContain("antoine-valton-founder.png");
  });

  it("uses the official UseWok logo for the team", () => {
    expect(SUPPORT_IDENTITIES.team.author).toBe("UseWok Team");
    expect(SUPPORT_IDENTITIES.team.avatar).toBe("/logo.png");
  });
});
