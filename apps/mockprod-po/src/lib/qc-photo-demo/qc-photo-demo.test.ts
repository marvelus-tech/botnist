import assert from "node:assert/strict";
import { test } from "node:test";
import { buildInitialQcPhotoDemoState } from "@/lib/qc-photo-demo/fixtures";
import {
  approveShareEmail,
  capturePhoto,
  commitErpPhotoNote,
  completeTagRead,
  confirmTagAndCapture,
  draftDentClaimReply,
  openGallery,
  nextUnit,
  shutterTag,
  statusPanel,
} from "@/lib/qc-photo-demo/reducer";

test("idle status shows Tessaro unit summary", () => {
  const s = buildInitialQcPhotoDemoState();
  assert.match(statusPanel(s).primary, /24-131, unit 2: 34 photos filed/);
});

test("tag read confirms Kessler-Dunn folder path", () => {
  let s = buildInitialQcPhotoDemoState();
  s = shutterTag(s);
  s = completeTagRead(s, "24-127", 1);
  assert.equal(s.active?.phase, "tag_confirmed");
  assert.match(s.active?.folderPath ?? "", /Kessler-Dunn\/24-127\/Unit 1/);
});

test("start capture seeds checklist from folder photos", () => {
  let s = buildInitialQcPhotoDemoState();
  s = completeTagRead(shutterTag(s), "24-127", 1);
  s = confirmTagAndCapture(s);
  assert.equal(s.active?.phase, "capturing");
  assert.equal(s.active?.checklistDone.front, true);
  assert.equal(s.active?.checklistDone.packaging, true);
});

test("capture increments photos on job", () => {
  let s = buildInitialQcPhotoDemoState();
  s = completeTagRead(shutterTag(s), "24-127", 1);
  s = confirmTagAndCapture(s);
  const before = s.jobs.find((j) => j.jobNumber === "24-127")!.photos.length;
  s = capturePhoto(s);
  const after = s.jobs.find((j) => j.jobNumber === "24-127")!.photos.length;
  assert.equal(after, before + 1);
  assert.match(statusPanel(s).primary, /24-127, unit 1/);
  assert.ok(capturePhoto(s).jobs.find((j) => j.jobNumber === "24-127")!.photos.at(-1)!.src.includes("/qc/generated/"));
});

test("dent claim reply approves to outbox", () => {
  let s = buildInitialQcPhotoDemoState();
  s = draftDentClaimReply(s);
  assert.ok(s.shareDraft);
  s = approveShareEmail(s);
  assert.equal(s.outbox.length, 1);
  assert.match(s.outbox[0]!.subject, /Dent|24-127/i);
  assert.match(s.outbox[0]!.to, /claims@kessler-dunn/i);
  assert.match(s.outbox[0]!.approvedAtIso, /2027-01-21T/);
  assert.match(s.shareDraft?.bodyHtml ?? "", /7 timestamped/i);
});

test("erp timeout then retry succeeds", () => {
  let s = buildInitialQcPhotoDemoState();
  s = { ...s, erpSimulateTimeout: true };
  s = commitErpPhotoNote(s, "job-24-131");
  assert.equal(s.erpWriteStatus, "timeout");
  s = commitErpPhotoNote(s, "job-24-131");
  assert.equal(s.erpWriteStatus, "success");
});

test("erp note uses open gallery job", () => {
  let s = buildInitialQcPhotoDemoState();
  s = openGallery(s, "job-24-129");
  s = commitErpPhotoNote(s, "job-24-129");
  assert.match(s.erpWriteDetail ?? "", /24-129/);
  assert.match(s.erpWriteDetail ?? "", /Greer-Lowe/);
  assert.match(s.erpWriteDetail ?? "", /COUNT 5/);
});

test("next unit clears session to waiting line", () => {
  let s = buildInitialQcPhotoDemoState();
  s = confirmTagAndCapture(completeTagRead(shutterTag(s), "24-127", 1));
  s = nextUnit(s);
  assert.equal(s.active, null);
  assert.equal(statusPanel(s).primary, "Waiting for the next job tag");
});

test("blocked tag uses human copy", () => {
  let s = buildInitialQcPhotoDemoState();
  s = completeTagRead(shutterTag(s), "24-999", 1);
  const panel = statusPanel(s);
  assert.doesNotMatch(panel.primary, /unreadable_tag|unknown_job/);
  assert.match(panel.primary, /Unknown job/i);
});