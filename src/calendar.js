const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "heic",
  "JPG",
  "JPEG",
  "PNG",
  "HEIC",
];

export function getDayFilePaths(day) {
  if (!Number.isInteger(day) || day < 1 || day > 24) {
    throw new RangeError("Kalendertag muss zwischen 1 und 24 liegen.");
  }

  return {
    text: `./assets/texts/${day}.txt`,
    images: IMAGE_EXTENSIONS.map(
      (extension) => `./assets/photos/${day}.${extension}`,
    ),
  };
}

export function getUnlockDate(year, day) {
  if (!Number.isInteger(year) || !Number.isInteger(day) || day < 1 || day > 24) {
    throw new RangeError("Kalendertag und Jahr müssen gültige ganze Zahlen sein.");
  }

  return new Date(year, 11, day, 0, 0, 0, 0);
}

export function isDoorUnlocked(now, year, day) {
  return now.getTime() >= getUnlockDate(year, day).getTime();
}

export function getCountdown(now, unlockAt) {
  const totalMilliseconds = Math.max(0, unlockAt.getTime() - now.getTime());
  const totalSeconds = Math.ceil(totalMilliseconds / SECOND);

  return {
    totalMilliseconds,
    days: Math.floor(totalSeconds * SECOND / DAY),
    hours: Math.floor((totalSeconds * SECOND % DAY) / HOUR),
    minutes: Math.floor((totalSeconds * SECOND % HOUR) / MINUTE),
    seconds: totalSeconds % 60,
  };
}

export function formatCountdown(countdown) {
  if (countdown.totalMilliseconds === 0) {
    return "Jetzt verfügbar";
  }

  const parts = [
    countdown.days ? `${countdown.days} T` : null,
    `${String(countdown.hours).padStart(2, "0")} Std.`,
    `${String(countdown.minutes).padStart(2, "0")} Min.`,
  ];

  if (countdown.days === 0 && countdown.hours === 0) {
    parts.push(`${String(countdown.seconds).padStart(2, "0")} Sek.`);
  }

  return parts.filter(Boolean).join(" · ");
}

export function formatUnlockDate(year, day) {
  return new Intl.DateTimeFormat("de-CH", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(getUnlockDate(year, day));
}
