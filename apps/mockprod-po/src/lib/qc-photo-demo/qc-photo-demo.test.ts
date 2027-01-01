import assert from "node:assert/strict";
import { test } from "node:test";
import { buildInitialQcPhotoDemoState } from "@/lib/qc-photo-demo/fixtures";
import {
  approveShareEmail,
  capturePhoto,
  commitErpPhotoNote,
  completeTagRead,
  confirmTagAndCapture,
  draftShareGallery,
  nextUnit,
  shutterTag,
  statusLine,
} from "@/lib/qc-photo-demo/reducer";

test("idle status shows Tessaro unit summary", () => {
  const s = buildInitialQcPhotoDemoState();
  assert.match(statusLine(s), /24-131, unit 2: 34 photos filed/);
});

test("tag read confirms Kessler-Dunn folder path", () => {
  let s = buildInitialQcPhotoDemoState();
  s = shutterTag(s);
  s = completeTagRead(s, "24-127", 1);
  assert.equal(s.active?.phase, "tag_confirmed");
  assert.match(s.active?.folderPath ?? "", /Kessler-Dunn\/24-127\/Unit 1/);
});

test("capture increments photos on job", () => {
  let s = buildInitialQcPhotoDemoState();
  s = completeTagRead(shutterTag(s), "24-127", 1);
  s = confirmTagAndCapture(s);
  const before = s.jobs.find((j) => j.jobNumber === "24-127")!.photos.length;
  s = capturePhoto(s);
  const after = s.jobs.find((j) => j.jobNumber === "24-127")!.photos.length;
  assert.equal(after, before + 1);
  assert.match(statusLine(s), /24-127, unit 1/);
});

test("share draft approves to outbox", () => {
  let s = buildInitialQcPhotoDemoState();
  s = draftShareGallery(s, "job-24-131");
  assert.ok(s.shareDraft);
  s = approveShareEmail(s);
  assert.equal(s.outbox.length, 1);
  assert.match(s.outbox[0]!.subject, /QC photos/);
});

test("erp timeout then retry succeeds", () => {
  let s = buildInitialQcPhotoDemoState();
  s = { ...s, erpSimulateTimeout: true };
  s = commitErpPhotoNote(s, "job-24-131");
  assert.equal(s.erpWriteStatus, "timeout");
  s = commitErpPhotoNote(s, "job-24-131");
  assert.equal(s.erpWriteStatus, "success");
});

test("next unit clears session to waiting line", () => {
  let s = buildInitialQcPhotoDemoState();
  s = confirmTagAndCapture(completeTagRead(shutterTag(s), "24-127", 1));
  s = nextUnit(s);
  assert.equal(s.active, null);
  assert.equal(statusLine(s), "Waiting for the next job tag");
});