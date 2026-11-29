export const calendarSettings = {
  recipient: "Laura",
  year: 2026,
  previewDays: [1],
};

const placeholderImage = "./assets/photo-placeholder.svg";
const placeholderDescription =
  "Hier kann bald eine persönliche Erinnerung aus meiner Vergangenheit stehen.";

export const calendarEntries = Array.from({ length: 24 }, (_, index) => {
  const day = index + 1;

  return {
    day,
    title: `Erinnerung für Tag ${day}`,
    description: placeholderDescription,
    image: placeholderImage,
    imageAlt: `Foto-Platzhalter für die Erinnerung am ${day}. Dezember`,
  };
});
