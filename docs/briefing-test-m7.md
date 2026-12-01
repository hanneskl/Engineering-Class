# Briefing: Modul „Test M7“

## Ziel

Ein weiterer Test im Format von **Test M6** (`src/lessons/t7-test-m6.ts`), diesmal zum Stoff von **M7 – Spuren im Internet**. Die Klasse macht ihn zu Beginn der M4-Stunde (Binärzahlen).

Das ist **reiner Inhalt**: eine neue Datei plus ein Eintrag in der Modulliste. Die Wiederholung (bis zu 10 eigene plus bis zu 10 fällige Fragen) greift automatisch. Deshalb sind es genau **10 Fragen**.

## Umsetzung

1. Neue Datei `src/lessons/t8-test-m7.ts`, aufgebaut wie `t7-test-m6.ts`: dieselben Helfer `ok()`, `no()` und `frage()`. Die richtige Option steht jeweils zuerst, der Bildschirm mischt pro Kind.
2. Kennwerte:
   - Export `t8TestM7`
   - `id: 't8'`
   - `module: 'T8'`
   - `title: 'Test M7'`
   - Aufgaben-IDs `t8-01` … `t8-10`
3. `quali`- und `intro`-Texte im Ton von Test M6: 10 Fragen, etwa 10 Minuten.
4. In `src/lessons/index.ts` den Test **ganz an den Anfang** der Liste setzen, vor Test M6. Kommentare anpassen: „Test M7 at the start of M4 — this week's test“, und die Aufzählung im Doc-Kommentar um Test M7 ergänzen.
5. Keine Bilder. Für t8-02 ein `ausschnitt` wie bei t3-11, mit dieser Log-Zeile:

   ```
   24.11. 10:42:13   87.123.45.67   /sport/fussball   Chrome/Windows   Cookie: a7f3-91c2
   ```

## Die Fragen

Jede Option braucht ein `warum` im Ton der bisherigen Tests: kurz und freundlich. Bei falschen Antworten steht dazu, was stattdessen stimmt.

| ID | Frage | Richtig | Falsche Optionen (Kern des `warum`) |
|---|---|---|---|
| t8-01 | Welche Spuren hinterlässt du bei jedem Besuch einer Webseite automatisch? | IP-Adresse, Uhrzeit, besuchte Seite und Browser | Nur deinen Namen (*den gibst du gar nicht an – trotzdem bleiben Spuren*) · Gar keine, solange du dich nicht anmeldest (*das ist der Irrtum: der Server schreibt immer mit*) · Nur die Seiten, die du als Lesezeichen speicherst (*Lesezeichen liegen bei dir, das Log beim Server*) |
| t8-02 | *(mit Ausschnitt)* Welche zwei Angaben in dieser Log-Zeile führen zu dir als Person? | Die IP-Adresse und die Cookie-Nummer | Uhrzeit und Seite (*sagen etwas über den Besuch, nicht wer es war*) · Browser und Uhrzeit (*benutzen Tausende gleichzeitig*) · Nur die Seite (*die besuchen viele*) |
| t8-03 | Wer kann aus einer IP-Adresse einen Namen und eine Wohnadresse machen? | Dein Internet-Anbieter (Provider) | Der Betreiber der Webseite allein (*er sieht nur die Zahl*) · Jeder, der die Zahl kennt (*die Zuordnung steht nur beim Provider*) · Niemand, IP-Adressen sind anonym (*genau das ist der Irrtum*) |
| t8-04 | Wo wird ein Cookie gespeichert? | In deinem Browser, auf deinem Gerät | Auf dem Webserver (*dann könntest du ihn nicht löschen*) · Beim Provider (*der transportiert nur*) · Im Router (*der leitet nur Pakete weiter*) |
| t8-05 | Was ist ein Tracker? | Eine Firma, die auf vielen Seiten eingebaut ist und dich dort am Cookie wiedererkennt | Ein Virus auf deinem Laptop (*ein Tracker ist Teil der Webseite, kein Virus*) · Das Schloss in der Adresszeile (*das zeigt https*) · Ein Programm, das deine IP-Adresse ändert (*das macht ein Tracker nicht*) |
| t8-06 | Du warst auf einer Sport-, einer Musik- und einer Spieleseite. Wer kann alle drei Besuche zu **einem** Profil verbinden? | Der Tracker, der auf allen drei Seiten eingebaut ist | Jeder Seitenbetreiber (*jeder sieht nur seine eigene Seite*) · Niemand, die Seiten haben nichts miteinander zu tun (*derselbe Cookie verbindet sie*) · Dein Browser schickt das Profil an alle Seiten (*das Profil baut der Tracker*) |
| t8-07 | Du tippst auf einer **https**-Seite dein Passwort ein. Was sieht dein Provider? | Dass du auf dieser Seite warst – aber nicht das Passwort | Das Passwort im Klartext (*das wäre bei http so*) · Gar nichts, https macht dich unsichtbar (*das Ziel bleibt sichtbar*) · Nur die Uhrzeit (*auch welche Seite*) |
| t8-08 | Du löschst alle Cookies. Was passiert mit den Einträgen im Log der Webseite? | Sie bleiben dort gespeichert | Sie werden auch gelöscht (*das Log liegt auf dem Server, nicht bei dir*) · Sie werden anonym (*die IP-Adresse steht weiter drin*) · Sie verschwinden nach einer Minute (*der Betreiber entscheidet, wie lange er sie aufhebt*) |
| t8-09 | Was hilft am besten gegen zu viele Tracker-Spuren? | Beim Cookie-Banner nur notwendige Cookies erlauben und ab und zu Cookies löschen | Einen anderen Benutzernamen wählen (*Tracker erkennen dich am Cookie, nicht am Namen*) · Den Bildschirm dunkler stellen (*hat nichts mit Spuren zu tun*) · Nur im WLAN surfen (*das ändert nichts an Cookies*) |
| t8-10 | Warum bist du im Internet nur **vermeintlich** anonym? | Jede Seite bekommt deine IP-Adresse, und der Provider weiß, wem sie gehört | Weil man überall einen Ausweis zeigen muss (*niemand fragt dich danach – trotzdem*) · Weil Webseiten deine Gedanken lesen (*sie lesen nur, was dein Browser schickt*) · Man ist im Internet völlig anonym (*genau das ist der Irrtum*) |

## Fertig ist es, wenn

- `npm test` und `npm run build` grün sind.
- Die vorhandenen Test-Tests auch für Test M7 laufen: Jede Option hat ein `warum`, genau eine Option ist richtig.
- Test M7 auf der Startseite als erstes Modul erscheint und unter `#/t8` direkt erreichbar ist.
- Committet ist, aber **nicht gepusht**.
