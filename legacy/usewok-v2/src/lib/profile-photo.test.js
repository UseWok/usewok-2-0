import { expect, test } from "bun:test";
import { profileCrop } from "./profile-photo";
test("portrait photos fill a square without inset margins", () => {
  expect(profileCrop(600, 900)).toEqual({ x: 0, y: 150, side: 600 });
});
test("landscape photos fill a square without logo padding", () => {
  expect(profileCrop(1200, 800)).toEqual({ x: 200, y: 0, side: 800 });
});