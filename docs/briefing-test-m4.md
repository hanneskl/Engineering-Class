# Briefing: Modul „Test M4“

## Ziel

Ein weiterer Test im Format von **Test M7** (`src/lessons/t8-test-m7.ts`), diesmal zum Stoff von **M4 – Binärzahlen**. Die Klasse macht ihn zu Beginn der M8-Stunde (Begriffe & Abkürzungen).

Das ist **reiner Inhalt**: eine neue Datei plus ein Eintrag in der Modulliste. Die Wiederholung (bis zu 10 eigene plus bis zu 10 fällige Fragen) greift automatisch. Deshalb sind es genau **10 Fragen**.

## Umsetzung

1. Neue Datei `src/lessons/t9-test-m4.ts`, aufgebaut wie `t8-test-m7.ts`: dieselben Helfer `ok()`, `no()` und `frage()`. Die richtige Option steht jeweils zuerst, der Bildschirm mischt pro Kind.
2. Kennwerte:
   - Export `t9TestM4`
   - `id: 't9'`
   - `module: 'T9'`
   - `title: 'Test M4'`
   - Aufgaben-IDs `t9-01` … `t9-10`
3. `quali`- und `intro`-Texte im Ton von Test M7: 10 Fragen, etwa 10 Minuten. Im Intro zusätzlich: „Rechne auf einem Zettel mit – schreib dir die Stellenwerte 64 32 16 8 4 2 1 oben hin.“
4. In `src/lessons/index.ts` den Test **ganz an den Anfang** der Liste setzen, vor Test M7. Kommentare anpassen: „Test M4 at the start of M8 — this week's test“, und die Aufzählung im Doc-Kommentar um Test M4 ergänzen.
5. Keine Bilder, kein `ausschnitt`. Binärzahlen in Fragen und Optionen ohne Leerzeichen schreiben.

## Die Fragen

Jede Option braucht ein `warum` im Ton der bisherigen Tests: kurz und freundlich. Bei falschen Antworten steht dazu, was stattdessen stimmt – bei Rechenaufgaben mit dem Rechenweg.

| ID | Frage | Richtig | Falsche Optionen (Kern des `warum`) |
|---|---|---|---|
| t9-01 | Warum arbeitet ein Computer mit dem Binärsystem? | Er wird durch elektrische Signale gesteuert, die nur zwei Zustände haben: Strom an (1) oder aus (0) | Weil Binärzahlen kürzer sind (*sie sind sogar länger als Dezimalzahlen*) · Weil Programmierer es so festgelegt haben (*der Grund ist die Technik: Strom an oder aus*) · Weil ein Computer nur bis 2 zählen kann (*er kann jede Zahl darstellen, nur eben mit 0 und 1*) |
| t9-02 | Wie viele verschiedene Zustände kann ein Bit haben? | 2 | 8 (*so viele Bit hat ein Byte*) · 10 (*das sind die Ziffern im Dezimalsystem*) · 16 (*das sind die Ziffern im Hexadezimalsystem*) |
| t9-03 | Welche Stellenwerte hat eine Binärzahl – von **rechts** nach links? | 1, 2, 4, 8, 16, … | 1, 10, 100, 1000, … (*das ist das Dezimalsystem*) · 1, 2, 3, 4, 5, … (*jeder Wert ist doppelt so groß wie der davor*) · 128, 64, 32, 16, … (*das ist von links gelesen; rechts steht die 1*) |
| t9-04 | Welche Dezimalzahl ist die Binärzahl 1101? | 13 | 11 (*von links gelesen; rechts steht die 1: 8 + 4 + 1 = 13*) · 1101 (*das ist die Binärzahl selbst, nicht umgerechnet*) · 7 (*die 8 ganz links fehlt: 8 + 4 + 1 = 13*) |
| t9-05 | Welche Binärzahl ist die Dezimalzahl 25? | 11001 | 10011 (*das ist rückwärts geschrieben und ergibt 19; 25 = 16 + 8 + 1*) · 11010 (*das ist 26; 25 = 16 + 8 + 1*) · 11101 (*das ist 29; 25 = 16 + 8 + 1*) |
| t9-06 | Die Binärzahl hat sieben Stellen: 1000000. Welchen Wert hat die 1 ganz links? | 64 | 7 (*das ist nur die Anzahl der Stellen*) · 128 (*das wäre die achte Stelle*) · 1000000 (*im Binärsystem ist das 64*) |
| t9-07 | Welche Binärzahl ist die Dezimalzahl 45? | 101101 | 110101 (*das ist 53; 45 = 32 + 8 + 4 + 1*) · 101011 (*das ist 43; 45 = 32 + 8 + 4 + 1*) · 111101 (*das ist 61; 45 = 32 + 8 + 4 + 1*) |
| t9-08 | Welche Dezimalzahl ist die Binärzahl 1010011? | 83 | 79 (*79 wäre 1001111; hier: 64 + 16 + 2 + 1 = 83*) · 85 (*85 wäre 1010101; hier: 64 + 16 + 2 + 1 = 83*) · 1010011 (*das ist die Binärzahl selbst; umgerechnet 83*) |
| t9-09 | Welche Zahl ist die größte, die du mit sieben Bit schreiben kannst? | 127 | 128 (*dafür bräuchtest du eine achte Stelle*) · 100 (*alle sieben Stellen auf 1: 64+32+16+8+4+2+1 = 127*) · 64 (*das ist nur der Wert der höchsten Stelle*) |
| t9-10 | Welches weitere Zahlensystem spielt in der Informatik eine Rolle? | Das Hexadezimalsystem | Der Morsecode (*ist kein Zahlensystem, sondern ein Code aus Strichen und Punkten*) · Die Pixel (*sind Bildpunkte, kein Zahlensystem*) · Die Uhrzeit (*hat 60 Minuten, ist aber kein Zahlensystem der Informatik*) |

## Fertig ist es, wenn

- `npm test` und `npm run build` grün sind.
- Die vorhandenen Test-Tests auch für Test M4 laufen: Jede Option hat ein `warum`, genau eine Option ist richtig.
- Test M4 auf der Startseite als erstes Modul erscheint und unter `#/t9` direkt erreichbar ist.
- Committet ist, aber **nicht gepusht**.
