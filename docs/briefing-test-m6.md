# Briefing: Modul „Test M6“

## Ziel

Ein weiterer Test im Format von **Test M5** (`src/lessons/t4-test-m5.ts`), diesmal zum Stoff von **M6 – Der Weg einer Internetseite**. Die Klasse macht ihn zu Beginn der M7-Stunde.

Das ist **reiner Inhalt**: eine neue Datei plus ein Eintrag in der Modulliste. Die Wiederholung (bis zu 10 eigene plus bis zu 10 fällige Fragen aus früheren Tests) greift automatisch. Deshalb sind es genau **10 Fragen**.

## Umsetzung

1. Neue Datei `src/lessons/t7-test-m6.ts`, aufgebaut wie `t4-test-m5.ts`: dieselben Helfer `ok()`, `no()` und `frage()`. Die richtige Option steht jeweils zuerst, der Bildschirm mischt pro Kind.
2. Kennwerte:
   - Export `t7TestM6`
   - `id: 't7'`
   - `module: 'T7'`
   - `title: 'Test M6'`
   - Aufgaben-IDs `t7-01` … `t7-10`
3. `quali`- und `intro`-Texte im Ton von Test M5: 10 Fragen, etwa 10 Minuten.
4. In `src/lessons/index.ts` den Test **ganz an den Anfang** der Liste setzen, vor Test M5. Kommentare anpassen: „Test M6 at the start of M7 — this week's test“, und die Aufzählung im Doc-Kommentar um Test M6 ergänzen.
5. Keine Bilder, kein `ausschnitt`.

## Die Fragen

Jede Option braucht ein `warum` im Ton der bisherigen Tests: kurz und freundlich. Bei falschen Antworten steht dazu, was stattdessen stimmt.

| ID | Frage | Richtig | Falsche Optionen (Kern des `warum`) |
|---|---|---|---|
| t7-01 | In der Adresse `https://www.wikipedia.org/wiki/Bayern`: Welcher Teil ist die Domain? | www.wikipedia.org | https:// (*das ist das Protokoll*) · /wiki/Bayern (*das ist der Pfad, also welche Seite*) · Bayern (*nur das Ende des Pfads*) |
| t7-02 | Was macht der DNS-Server? | Er übersetzt den Namen einer Webseite in ihre IP-Adresse | Er schickt die fertige Webseite (*das macht der Webserver*) · Er verschlüsselt die Verbindung (*das macht https*) · Er gibt den Geräten im Heimnetz ihre Adresse (*das macht der Router per DHCP*) |
| t7-03 | Warum braucht der Browser überhaupt einen DNS-Server? | Pakete im Internet gehen nur an Nummern, also an IP-Adressen | Weil Webseiten sonst zu groß wären (*DNS ändert nichts an der Größe*) · Damit niemand mitliest (*dafür ist https da*) · Weil der Router keine Namen anzeigen kann (*es geht um die Zieladresse, nicht um die Anzeige*) |
| t7-04 | Wer ist beim Aufruf einer Webseite der **Client**? | Dein Browser, der die Seite anfragt | Der Webserver (*der antwortet, er ist der Server*) · Der DNS-Server (*auch ein Server, er beantwortet Namensfragen*) · Das Kabel zum Router (*ein Kabel stellt keine Anfrage*) |
| t7-05 | Wie heißt die Nachricht, mit der der Webserver die Seite zurückschickt? | HTTP-Response | HTTP-Request (*das ist die Anfrage hin zum Server*) · DNS-Anfrage (*die fragt nach der IP*) · Ping (*ping prüft nur, ob jemand antwortet*) |
| t7-06 | Was passiert **direkt nachdem** du eine URL eingetippt und Enter gedrückt hast? | Der Browser fragt den DNS-Server nach der IP-Adresse | Der Webserver schickt die Seite (*er weiß noch gar nichts von dir*) · Der Browser zeigt die Seite an (*das ist der letzte Schritt*) · Der Router startet neu (*er leitet nur weiter*) |
| t7-07 | Welche Reihenfolge stimmt? | DNS fragen → Request an den Webserver → Response zurück → Seite anzeigen | Drei Varianten, in denen jeweils zwei Schritte vertauscht sind (*das `warum` nennt den vertauschten Schritt*) |
| t7-08 | Woran erkennst du im Browser eine verschlüsselte Verbindung? | Die Adresse beginnt mit https und es ist ein Schloss zu sehen | Die Seite lädt besonders schnell (*Tempo sagt nichts über Verschlüsselung*) · Die Adresse endet auf .de (*die Endung zeigt nur das Land*) · Es gibt keine Werbung (*hat mit Verschlüsselung nichts zu tun*) |
| t7-09 | Du loggst dich auf einer Seite mit **http** (ohne s) ein. Was kann ein Mitleser im WLAN sehen? | Benutzername und Passwort im Klartext | Nur Zeichensalat (*das wäre bei https so*) · Gar nichts, das WLAN schützt alles (*im offenen WLAN liest jeder mit*) · Nur die Uhrzeit (*bei http ist der ganze Inhalt lesbar*) |
| t7-10 | Wo hört dein Heimnetz (LAN) auf und fängt das Internet (WAN) an? | Hinter dem Router bzw. Modem, ab dem Provider | Am Laptop (*der Laptop ist mitten im Heimnetz*) · Am WLAN-Repeater (*der gehört noch zu dir nach Hause*) · Am Webserver (*bis dahin warst du längst im Internet*) |

## Fertig ist es, wenn

- `npm test` und `npm run build` grün sind.
- Die vorhandenen Test-Tests auch für Test M6 laufen: Jede Option hat ein `warum`, genau eine Option ist richtig.
- Test M6 auf der Startseite als erstes Modul erscheint und unter `#/t7` direkt erreichbar ist.
- Committet ist, aber **nicht gepusht**.
