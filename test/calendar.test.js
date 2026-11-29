import test from "node:test";
import assert from "node:assert/strict";
import {
  formatCountdown,
  getCountdown,
  getDayFilePaths,
  getUnlockDate,
  isDoorUnlocked,
} from "../src/calendar.js";

test("a door unlocks exactly at local midnight", () => {
  const unlockAt = getUnlockDate(2026, 1);

  assert.equal(isDoorUnlocked(new Date(unlockAt.getTime() - 1), 2026, 1), false);
  assert.equal(isDoorUnlocked(new Date(unlockAt.getTime()), 2026, 1), true);
});

test("calendar unlock dates use the configured local year and month", () => {
  const unlockAt = getUnlockDate(2026, 24);

  assert.equal(unlockAt.getFullYear(), 2026);
  assert.equal(unlockAt.getMonth(), 11);
  assert.equal(unlockAt.getDate(), 24);
  assert.equal(unlockAt.getHours(), 0);
  assert.equal(unlockAt.getMinutes(), 0);
});

test("a countdown handles day, month, and year boundaries without going negative", () => {
  const now = new Date(2026, 10, 30, 23, 59, 59);
  const countdown = getCountdown(now, new Date(2026, 11, 1, 0, 0, 0));

  assert.equal(countdown.totalMilliseconds, 1000);
  assert.equal(countdown.days, 0);
  assert.equal(countdown.hours, 0);
  assert.equal(countdown.minutes, 0);
  assert.equal(countdown.seconds, 1);
  assert.equal(formatCountdown(countdown), "00 Std. · 00 Min. · 01 Sek.");

  const expired = getCountdown(new Date(2027, 0, 1), new Date(2026, 11, 24));
  assert.equal(expired.totalMilliseconds, 0);
  assert.equal(formatCountdown(expired), "Jetzt verfügbar");
});

test("a countdown rounds partial seconds up so the display never reaches zero early", () => {
  const countdown = getCountdown(
    new Date(2026, 11, 2, 23, 59, 59, 600),
    new Date(2026, 11, 3, 0, 0, 0),
  );

  assert.equal(countdown.seconds, 1);
  assert.equal(formatCountdown(countdown), "00 Std. · 00 Min. · 01 Sek.");
});

test("invalid door numbers are rejected", () => {
  assert.throws(() => getUnlockDate(2026, 0), RangeError);
  assert.throws(() => getUnlockDate(2026, 25), RangeError);
  assert.throws(() => getUnlockDate(2026, 1.5), RangeError);
});

test("numbered day files include text and all supported image formats", () => {
  assert.deepEqual(getDayFilePaths(7), {
    text: "./assets/texts/7.txt",
    images: [
      "./assets/photos/7.jpg",
      "./assets/photos/7.jpeg",
      "./assets/photos/7.png",
      "./assets/photos/7.heic",
      "./assets/photos/7.JPG",
      "./assets/photos/7.JPEG",
      "./assets/photos/7.PNG",
      "./assets/photos/7.HEIC",
    ],
  });
  assert.throws(() => getDayFilePaths(25), RangeError);
});
