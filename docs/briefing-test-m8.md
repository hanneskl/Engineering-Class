# Briefing: Modul „Test M8“

## Ziel

Ein weiterer Test im Format von **Test M4** (`src/lessons/t9-test-m4.ts`), diesmal zum Stoff von **M8 – Begriffe & Abkürzungen**. Die Klasse macht ihn zu Beginn der M9-Stunde (Flussdiagramme).

Das ist **reiner Inhalt**: eine neue Datei plus ein Eintrag in der Modulliste. Die Wiederholung (bis zu 10 eigene plus bis zu 10 fällige Fragen) greift automatisch. Deshalb sind es genau **10 Fragen**.

## Umsetzung

1. Neue Datei `src/lessons/t10-test-m8.ts`, aufgebaut wie `t9-test-m4.ts`: dieselben Helfer `ok()`, `no()` und `frage()`. Die richtige Option steht jeweils zuerst, der Bildschirm mischt pro Kind.
2. Kennwerte:
   - Export `t10TestM8`
   - `id: 't10'`
   - `module: 'T10'`
   - `title: 'Test M8'`
   - Aufgaben-IDs `t10-01` … `t10-10`
3. `quali`- und `intro`-Texte im Ton von Test M4: 10 Fragen, etwa 10 Minuten. Im Intro zusätzlich: „Tipp: Lös jede Abkürzung Buchstabe für Buchstabe auf.“
4. In `src/lessons/index.ts` den Test **ganz an den Anfang** der Liste setzen, vor Test M4. Kommentare anpassen: „Test M8 at the start of M9 — this week's test“, und die Aufzählung im Doc-Kommentar um „Test M8 at the start of M9“ ergänzen.
5. Keine Bilder, kein `ausschnitt`. Abkürzungen so schreiben wie in M8 (`www` klein, alle anderen groß).

## Die Fragen

Jede Option braucht ein `warum` im Ton der bisherigen Tests: kurz und freundlich. Bei falschen Antworten steht dazu, was stattdessen stimmt.

| ID | Frage | Richtig | Falsche Optionen (Kern des `warum`) |
|---|---|---|---|
| t10-01 | Wofür steht die Abkürzung IP? | Internet Protocol | Internet Provider (*der Provider ist dein Anbieter; IP steht für die Regeln, nach denen Geräte sprechen: Internet Protocol*) · Intranet Program (*kein Programm, sondern Regeln: Internet Protocol*) · Internal Port (*ein Port ist ein Anschluss; IP = Internet Protocol*) |
| t10-02 | Was ist der Unterschied zwischen LAN und WLAN? | Das WLAN funktioniert ohne Kabel, über Funk | Das WLAN ist weltweit, das LAN nur lokal (*beide sind lokal; das W steht für „wireless“, kabellos*) · Das WLAN ist immer schneller (*meist ist das Kabel sogar schneller; der Unterschied ist: WLAN ist kabellos*) · Das WLAN braucht keinen Router (*auch das WLAN kommt vom Router oder Access Point; der Unterschied ist: kabellos*) |
| t10-03 | Welche Aufgabe hat das DNS? | Es übersetzt Namen wie google.com in IP-Adressen | Es vergibt IP-Adressen an neue Geräte (*das macht DHCP; DNS übersetzt Namen in IP-Adressen*) · Es verschlüsselt Webseiten (*das macht HTTPS; DNS übersetzt Namen in IP-Adressen*) · Es speichert alle Webseiten (*die liegen auf Servern; DNS übersetzt nur Namen in IP-Adressen*) |
| t10-04 | Dein Handy kommt ins WLAN und bekommt automatisch eine IP-Adresse. Welcher Dienst macht das? | DHCP | DNS (*DNS übersetzt Namen in IP-Adressen; vergeben werden sie per DHCP*) · HTTP (*damit holt der Browser Webseiten; IP-Adressen vergibt DHCP*) · VoIP (*damit telefoniert man übers Internet; IP-Adressen vergibt DHCP*) |
| t10-05 | Wofür steht die Abkürzung www? | World Wide Web | World Wide Window (*kein Fenster, sondern ein Netz aus Seiten: Web*) · Web Wide World (*die Reihenfolge stimmt nicht: World Wide Web*) · Wireless Wide Web (*das erste W steht für World, weltweit*) |
| t10-06 | Was ist eine URL? | Die Adresse einer Webseite, z. B. https://www.br.de | Ein Browser wie Chrome oder Safari (*der Browser öffnet die URL; die URL ist die Adresse*) · Die IP-Adresse deines Routers (*eine URL ist ein Name mit Pfad, die IP-Adresse eine Zahl*) · Ein Wert, der im Browser gespeichert wird (*das ist ein Cookie; die URL ist die Adresse einer Webseite*) |
| t10-07 | Wofür steht die Abkürzung HTTP? | Hypertext Transfer Protocol | High Tech Transfer Program (*H steht für Hypertext, P für Protocol*) · Home Text Transport Protocol (*H steht für Hypertext, T für Transfer*) · Hypertext Transmission Port (*das P steht für Protocol, Regeln zur Übertragung*) |
| t10-08 | Was ist ein NAS? | Ein Speicher, der im Netzwerk hängt (Network Attached Storage) | Ein Netzwerkkabel (*das wäre z. B. ein RJ-45-Kabel; ein NAS ist ein Speicher im Netzwerk*) · Ein Virenscanner (*NAS = Network Attached Storage, ein Speicher*) · Ein anderes Wort für Router (*der Router verbindet; das NAS speichert Dateien für alle im Netz*) |
| t10-09 | Was bedeutet VoIP? | Telefonieren über das Internet (Voice over IP) | Videos im Internet anschauen (*„Vo“ steht für Voice, die Stimme*) · E-Mails versenden (*„Voice“ heißt Stimme: Telefonieren übers Internet*) · Eine Sicherungskopie erstellen (*das ist ein Backup; VoIP ist Telefonieren übers Internet*) |
| t10-10 | Was ist ein Cookie, das von Internetseiten verwendet wird? | Ein Wert, der im Browser des Benutzers gespeichert wird | Ein kleines Icon auf der Webseite (*ein Cookie sieht man nicht; es wird im Browser gespeichert*) · Eine Bezahlart (*bezahlt wird anders; ein Cookie ist ein im Browser gespeicherter Wert*) · Ein Programm, das Viren findet (*das ist ein Virenscanner; ein Cookie ist ein Wert im Browser*) |

## Fertig ist es, wenn

- `npm test` und `npm run build` grün sind.
- Die vorhandenen Test-Tests auch für Test M8 laufen: Jede Option hat ein `warum`, genau eine Option ist richtig.
- Test M8 auf der Startseite als erstes Modul erscheint und unter `#/t10` direkt erreichbar ist.
- Committet ist, aber **nicht gepusht**.
