import { expect, test } from "bun:test";
import { readVideoDismissal, rememberVideoDismissal, videoIsDismissed } from "./workspace-video-dismissal";
const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
};
test("dismissal survives refresh and does not depend on the video URL", () => {
  const storage = memory();
  rememberVideoDismissal(storage, "owner");
  expect(readVideoDismissal(storage, "owner")).toBe(true);
  expect(videoIsDismissed({ workspace_video_dismissed: true })).toBe(true);
});
test("legacy video dismissal remains dismissed even after admin changes the video", () => {
  const storage = memory();
  storage.setItem("usewok.video.dismissed", "old-video-url");
  expect(readVideoDismissal(storage, "owner")).toBe(true);
  expect(videoIsDismissed({ video_dismissed: "old-video-id" })).toBe(true);
});
test("one account's dismissal does not hide the video for another account", () => {
  const storage = memory();
  rememberVideoDismissal(storage, "first");
  expect(readVideoDismissal(storage, "second")).toBe(false);
  expect(videoIsDismissed({})).toBe(false);
});