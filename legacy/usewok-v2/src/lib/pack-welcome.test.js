import { expect, test } from "bun:test";
import { welcomeSteps, packIncludesVideo } from "./pack-welcome.js";

test("Growth shows thanks then how it works", () => {
  expect(welcomeSteps("growth")).toEqual(["thanks", "how"]);
});
test("All-in adds the YouTube video screen", () => {
  expect(welcomeSteps("allin")).toEqual(["thanks", "how", "video"]);
});
test("Bundle adds the homepage expert screen last", () => {
  expect(welcomeSteps("bundle")).toEqual(["thanks", "how", "video", "homepage"]);
});
test("All-in and Bundle include video instructions without purchasing a separate extra", () => {
  expect(packIncludesVideo("allin")).toBe(true);
  expect(packIncludesVideo("bundle")).toBe(true);
  expect(packIncludesVideo("growth")).toBe(false);
});
