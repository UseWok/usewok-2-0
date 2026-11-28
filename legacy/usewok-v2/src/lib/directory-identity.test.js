import { describe, expect, test } from "bun:test";
import { directoryName, directorySite } from "./directory-identity.js";
import { buildWork, isDonePhase } from "./work-items.js";

describe("directory identity", () => {
  test('Slashdot retains its name without the parenthetical annotation', () => {
    expect(directoryName({resource_snapshot:{name:'Slashdot (annuaire logiciel)'}})).toBe('Slashdot');
  });
  test("a generic 'Directory placement' row takes the real directory from its proof link", () => {
    const row = { title: "Directory placement", resource_snapshot: { feature_type: "directory" }, proof_url: "https://alternativeto.net/software/firenum/about/" };
    expect(directoryName(row)).toBe("AlternativeTo");
    expect(directorySite(row)).toBe("alternativeto.net");
  });
  test("a name reported by Publishing Control wins over the proof link", () => {
    expect(directoryName({ title: "Directory placement", resource_snapshot: { name: "SaaSHub" }, proof_url: "https://x.com/a" })).toBe("SaaSHub");
  });
  test("an unknown generic row never invents a directory name", () => {
    expect(directoryName({ title: "Directory placement", resource_snapshot: {} })).toBe("");
  });
  test("name aliases never hide Indie Hackers or Wellfound from the required list", () => {
    expect(directoryName({title:"Indie Hackers"})).toBe("Indie Hacker");
    expect(directoryName({title:"Wellfound"})).toBe("WellFound");
    expect(directorySite({resource_snapshot:{url:"https://www.f6s.com/"}})).toBe("f6s.com");
  });
  test("named required directories use their real catalog domain for the logo, not the client homepage",()=>{
    expect(directorySite({title:"SourceForge",proof_url:"https://apple.com"})).toBe("sourceforge.net");
    expect(directorySite({title:"F6S"})).toBe("f6s.com");
  });
});

describe("done counting", () => {
  test("submitted, published, live and verified all count as done", () => {
    for (const p of ["submitted", "published", "live", "verified"]) expect(isDonePhase(p)).toBe(true);
    expect(isDonePhase("ready_for_review")).toBe(false);
  });
  test("a submitted directory is counted as done in the workspace", () => {
    const [w] = buildWork([{ id: "1", title: "Directory placement", status: "submitted", resource_snapshot: {}, phase_changed_at: "2026-10-26T10:00:00Z" }], []);
    expect(Boolean(w.done)).toBe(true);
  });
});
