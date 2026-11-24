import { test, expect } from "bun:test";
import { previewNeighbor, videoFinished, destinationPlatforms } from "./work-preview.js";
test("preview navigation includes written and published content without changing its status", () => {
  const rows = [{id:"a",kind:"Article",deliverableId:"a",phase:"approved"},{id:"b",kind:"Article",deliverableId:"b",phase:"published"}];
  expect(previewNeighbor(rows,"a",1)?.id).toBe("b");
  expect(rows.map(r=>r.phase)).toEqual(["approved","published"]);
});
test("finished video removes the request for instructions, scheduled video does not", () => {
  expect(videoFinished([{kind:"Video",phase:"published"}])).toBe(true);
  expect(videoFinished([{kind:"Video",phase:"scheduled"}])).toBe(false);
  expect(videoFinished([{kind:"Video",type:"youtube_short",phase:"published"},{kind:"Video",type:"youtube_video",phase:"scheduled"}])).toBe(false);
  expect(videoFinished([], [{addon:"youtube_video",status:"delivered",payload:{video_url:"https://youtu.be/abcdefghijk"}}])).toBe(true);
});
test("actual Publishing Control destinations override original social slot type", () => {
  expect(destinationPlatforms({type:"linkedin_post",channel:"linkedin",destinations:[{platform:"x",url:"https://x.com/account/status/1"}]})).toEqual(["x"]);
  expect(destinationPlatforms({destinations:[{platform:"linkedin"},{url:"https://x.com/account/status/1"}]})).toEqual(["linkedin","x"]);
});