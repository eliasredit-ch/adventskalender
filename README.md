# Adventskalender für Laura

Ein persönlicher, responsiver Adventskalender mit 24 Türen. Jede Tür öffnet sich
erst am entsprechenden Dezembertag um 00:00 Uhr in der lokalen Zeitzone des
Browsers.

## Lokal starten

Die Anwendung benötigt keine Abhängigkeiten:

```sh
python -m http.server 8000
```

Danach `http://localhost:8000` im Browser öffnen.

## Bilder und Beschreibungen pflegen

Die 24 Einträge und das Kalenderjahr liegen zentral in `src/content.js`. Lege
nummerierte Bilder in `assets/photos/` und nummerierte Textdateien in
`assets/texts/`:

```text
assets/photos/1.jpg
assets/photos/2.jpeg
assets/photos/3.png
assets/photos/4.heic
assets/texts/1.txt
assets/texts/2.txt
```

Die App erkennt die Bildendungen `.jpg`, `.jpeg`, `.png` und `.heic` automatisch,
auch mit Großbuchstaben wie `.JPG` oder `.HEIC`.
HEIC muss vom jeweiligen Browser unterstützt werden; andernfalls erscheint der
Platzhalter. JPG oder PNG bieten die breiteste Kompatibilität. Vorhandene
`.txt`-Dateien ersetzen automatisch die Platzhalterbeschreibung.

Alternativ können Inhalte direkt in `src/content.js` gepflegt werden:

```js
{
  day: 3,
  title: "Ein Tag, an den ich mich gerne erinnere",
  description: "Hier steht die kurze persönliche Geschichte.",
  image: "./assets/photos/3.jpg",
  imageAlt: "Ich bei einem Familienausflug"
}
```

Bis echte Bilder ergänzt werden, wird bewusst der neutrale Platzhalter
`assets/photo-placeholder.svg` verwendet. Das Kalenderjahr ist ebenfalls in
`src/content.js` konfigurierbar.

Für die Entwicklung kann `previewDays` in `src/content.js` einzelne Türen
vorzeitig öffnen. Aktuell ist dort Tag `1` eingetragen. Nach der Entwicklungsphase
kann die Liste auf `[]` gesetzt werden, damit wieder alle Türen datumsgebunden sind.

## Tests

```sh
npm test
```

Die Tests prüfen Freischaltungen an Monats- und Jahresgrenzen sowie die
Countdown- und Datumsformatierung ohne Abhängigkeiten.