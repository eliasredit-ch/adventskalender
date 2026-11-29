import {
  calendarEntries,
  calendarSettings,
} from "./content.js?v=20261129-1720";
import {
  formatCountdown,
  formatUnlockDate,
  getCountdown,
  getDayFilePaths,
  getUnlockDate,
  isDoorUnlocked,
} from "./calendar.js?v=20261129-1720";

const calendar = document.querySelector("#calendar");
const template = document.querySelector("#door-template");
const dialog = document.querySelector("#memory-dialog");
const closeDialogButton = dialog.querySelector(".close-dialog");
const openedDoorsKey = `laura-advent-${calendarSettings.year}-opened`;

function getOpenedDoors() {
  try {
    const value = JSON.parse(localStorage.getItem(openedDoorsKey) ?? "[]");
    return new Set(
      Array.isArray(value)
        ? value.filter((day) => Number.isInteger(day) && day >= 1 && day <= 24)
        : [],
    );
  } catch {
    return new Set();
  }
}

const openedDoors = getOpenedDoors();
const entryAssets = new Map();

function saveOpenedDoors() {
  try {
    localStorage.setItem(openedDoorsKey, JSON.stringify([...openedDoors]));
  } catch {
    // The calendar remains usable if private browsing blocks storage.
  }
}

function isPreviewDay(day) {
  return calendarSettings.previewDays.includes(day);
}

function isEntryUnlocked(entry, now = new Date()) {
  return isPreviewDay(entry.day)
    || isDoorUnlocked(now, calendarSettings.year, entry.day);
}

async function showMemory(entry) {
  const assets = entryAssets.get(entry.day) ?? await loadDayAsset(entry);
  document.querySelector("#memory-day").textContent =
    `${entry.day}. Dezember ${calendarSettings.year}`;
  document.querySelector("#memory-title").textContent =
    `Erinnerung zum ${entry.day}. Dezember`;
  const image = document.querySelector("#memory-image");
  const imageLink = document.querySelector("#memory-image-link");
  image.src = assets?.image ?? entry.image;
  image.alt = assets?.image
    ? `Persönliches Erinnerungsfoto zum ${entry.day}. Dezember`
    : entry.imageAlt;
  imageLink.href = image.src;
  imageLink.setAttribute(
    "aria-label",
    `Foto zum ${entry.day}. Dezember in neuem Tab vergrößern`,
  );
  document.querySelector("#memory-description").textContent =
    assets?.description ?? entry.description;

  openedDoors.add(entry.day);
  saveOpenedDoors();
  updateCalendar();
  document.body.classList.add("dialog-open");
  dialog.showModal();
}

function renderCalendar() {
  calendarEntries.forEach((entry) => {
    const fragment = template.content.cloneNode(true);
    const door = fragment.querySelector(".door");
    const button = fragment.querySelector(".door-button");
    const number = fragment.querySelector(".door-number");

    door.dataset.day = String(entry.day);
    number.textContent = String(entry.day);
    button.addEventListener("click", async () => {
      if (isEntryUnlocked(entry)) {
        await showMemory(entry);
      }
    });
    calendar.append(fragment);
  });
}

async function loadTextFile(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      return null;
    }

    const content = await response.text();
    return content.trim() || null;
  } catch {
    return null;
  }
}

function loadImage(path) {
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = setTimeout(() => resolve(null), 15000);
    image.onload = () => {
      clearTimeout(timeout);
      resolve(path);
    };
    image.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    image.src = path;
  });
}

async function getAvailableImages(paths) {
  return Promise.all(
    paths.map(async (path) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(path, {
          method: "HEAD",
          signal: controller.signal,
        });
        return response.ok ? path : null;
      } catch {
        return null;
      } finally {
        clearTimeout(timeout);
      }
    }),
  );
}

async function loadDayAsset(entry) {
  const paths = getDayFilePaths(entry.day);
  const [description, availableImages] = await Promise.all([
    loadTextFile(paths.text),
    getAvailableImages(paths.images),
  ]);
  let image = null;

  for (const path of availableImages) {
    if (!path) {
      continue;
    }

    image = await loadImage(path);
    if (image) {
      break;
    }
  }

  const assets = {
    description,
    image,
  };
  entryAssets.set(entry.day, assets);
  return assets;
}

function updateCalendar() {
  const now = new Date();

  calendar.querySelectorAll(".door").forEach((door) => {
    const entry = calendarEntries.find(
      (candidate) => candidate.day === Number(door.dataset.day),
    );
    const button = door.querySelector(".door-button");
    const symbol = door.querySelector(".door-symbol");
    const label = door.querySelector(".door-label");
    const countdownElement = door.querySelector(".countdown");
    const hint = door.querySelector(".door-hint");
    const unlocked = isEntryUnlocked(entry, now);
    const unlockAt = getUnlockDate(calendarSettings.year, entry.day);
    const wasOpened = unlocked && openedDoors.has(entry.day);

    door.classList.toggle("is-unlocked", unlocked);
    door.classList.toggle("is-opened", wasOpened);
    const previewImage = door.querySelector(".door-preview img");
    const previewDay = door.querySelector(".door-preview-day");
    if (wasOpened) {
      const assets = entryAssets.get(entry.day);
      previewImage.src = assets?.image ?? entry.image;
      previewImage.alt = "";
      previewDay.textContent = `${entry.day}. Dezember`;
    }
    button.setAttribute("aria-disabled", String(!unlocked));
    symbol.textContent = unlocked ? (wasOpened ? "✓" : "✦") : "🔒";

    if (unlocked) {
      label.textContent = wasOpened ? "Wieder ansehen" : "Erinnerung freigeschaltet";
      countdownElement.textContent = wasOpened
        ? "Du hast dieses Türchen geöffnet"
        : isPreviewDay(entry.day)
          ? "Vorschau jetzt öffnen"
          : "Jetzt öffnen";
      hint.textContent = "Tippen oder Enter drücken";
      button.setAttribute(
        "aria-label",
        `Tür ${entry.day} ${wasOpened ? "erneut" : "jetzt"} öffnen`,
      );
    } else {
      const countdown = getCountdown(now, unlockAt);
      label.textContent = `${entry.day}. Dezember`;
      countdownElement.textContent = formatCountdown(countdown);
      hint.textContent = `Öffnet am ${formatUnlockDate(calendarSettings.year, entry.day)} um 00:00 Uhr`;
      button.setAttribute(
        "aria-label",
        `Tür ${entry.day} gesperrt. ${hint.textContent}. Noch ${formatCountdown(countdown)}.`,
      );
    }
  });
}

closeDialogButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

document.querySelector("#calendar-year").textContent =
  `Dezember ${calendarSettings.year}`;
renderCalendar();
updateCalendar();
calendarEntries
  .filter((entry) => openedDoors.has(entry.day))
  .forEach(async (entry) => {
    await loadDayAsset(entry);
    updateCalendar();
  });
setInterval(updateCalendar, 1000);
