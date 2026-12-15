import type { TestLesson, TestTask } from '../model/types'
import type { Option } from '../model/frage'

/**
 * Test M8 — ten questions on Begriffe & Abkürzungen, done at the start of the
 * M9 lesson (docs/briefing-test-m8.md). Same shape as Test M4: one right
 * option per question, listed first — the screen shuffles per student — and a
 * `warum` on every option that says, for a wrong one, what is right instead.
 *
 * Ten questions, so with the repetition (`src/model/review.ts`) every student
 * gets all of them plus up to ten due ones from earlier tests. Abbreviations
 * are spelled as in M8: www lower case, all others upper case.
 */

const ok = (text: string, warum: string): Option => ({ text, ok: true, warum })
const no = (text: string, warum: string): Option => ({ text, ok: false, warum })

const frage = (id: string, text: string, optionen: Option[]): TestTask => ({
  id,
  frage: { id, text, optionen },
})

const TASKS: TestTask[] = [
  // Teil A — Im Netzwerk
  frage('t10-01', 'Wofür steht die Abkürzung IP?', [
    ok('Internet Protocol', 'Richtig — ein Protokoll sind Regeln, nach denen Geräte miteinander sprechen.'),
    no('Internet Provider', 'Der Provider ist dein Anbieter. IP steht für die Regeln, nach denen Geräte sprechen: Internet Protocol.'),
    no('Intranet Program', 'Kein Programm, sondern Regeln: Internet Protocol.'),
    no('Internal Port', 'Ein Port ist ein Anschluss. IP heißt Internet Protocol.'),
  ]),
  frage('t10-02', 'Was ist der Unterschied zwischen LAN und WLAN?', [
    ok('Das WLAN funktioniert ohne Kabel, über Funk', 'Genau — das W steht für „wireless“, kabellos.'),
    no('Das WLAN ist weltweit, das LAN nur lokal', 'Beide sind lokal. Das W steht für „wireless“, also kabellos.'),
    no('Das WLAN ist immer schneller', 'Meist ist das Kabel sogar schneller. Der Unterschied ist: WLAN ist kabellos.'),
    no('Das WLAN braucht keinen Router', 'Auch das WLAN kommt vom Router oder Access Point. Der Unterschied ist: kabellos.'),
  ]),
  frage('t10-03', 'Welche Aufgabe hat das DNS?', [
    ok('Es übersetzt Namen wie google.com in IP-Adressen', 'Richtig — wie ein Telefonbuch: Name rein, Nummer raus.'),
    no('Es vergibt IP-Adressen an neue Geräte', 'Das macht DHCP. Das DNS übersetzt Namen in IP-Adressen.'),
    no('Es verschlüsselt Webseiten', 'Das macht HTTPS. Das DNS übersetzt Namen in IP-Adressen.'),
    no('Es speichert alle Webseiten', 'Die liegen auf Servern. Das DNS übersetzt nur Namen in IP-Adressen.'),
  ]),
  frage('t10-04', 'Dein Handy kommt ins WLAN und bekommt automatisch eine IP-Adresse. Welcher Dienst macht das?', [
    ok('DHCP', 'Genau — DHCP vergibt die Adressen automatisch. Im Heimnetz läuft es auf dem Router.'),
    no('DNS', 'DNS übersetzt Namen in IP-Adressen. Vergeben werden sie per DHCP.'),
    no('HTTP', 'Damit holt der Browser Webseiten. IP-Adressen vergibt DHCP.'),
    no('VoIP', 'Damit telefoniert man übers Internet. IP-Adressen vergibt DHCP.'),
  ]),

  // Teil B — Im Browser
  frage('t10-05', 'Wofür steht die Abkürzung www?', [
    ok('World Wide Web', 'Richtig — das weltweite Netz aus verlinkten Seiten.'),
    no('World Wide Window', 'Kein Fenster, sondern ein Netz aus Seiten: World Wide Web.'),
    no('Web Wide World', 'Die Reihenfolge stimmt nicht. Richtig ist World Wide Web.'),
    no('Wireless Wide Web', 'Das erste W steht für World, weltweit: World Wide Web.'),
  ]),
  frage('t10-06', 'Was ist eine URL?', [
    ok('Die Adresse einer Webseite, z. B. https://www.br.de', 'Genau — mit Protokoll, Domain und Pfad.'),
    no('Ein Browser wie Chrome oder Safari', 'Der Browser öffnet die URL. Die URL selbst ist die Adresse der Webseite.'),
    no('Die IP-Adresse deines Routers', 'Eine URL ist ein Name mit Pfad, die IP-Adresse eine Zahl.'),
    no('Ein Wert, der im Browser gespeichert wird', 'Das ist ein Cookie. Die URL ist die Adresse einer Webseite.'),
  ]),
  frage('t10-07', 'Wofür steht die Abkürzung HTTP?', [
    ok('Hypertext Transfer Protocol', 'Richtig — die Regeln, nach denen Webseiten übertragen werden.'),
    no('High Tech Transfer Program', 'H steht für Hypertext, P für Protocol: Hypertext Transfer Protocol.'),
    no('Home Text Transport Protocol', 'H steht für Hypertext, T für Transfer: Hypertext Transfer Protocol.'),
    no('Hypertext Transmission Port', 'Das P steht für Protocol, die Regeln zur Übertragung: Hypertext Transfer Protocol.'),
  ]),

  // Teil C — Geräte und Dienste
  frage('t10-08', 'Was ist ein NAS?', [
    ok('Ein Speicher, der im Netzwerk hängt (Network Attached Storage)', 'Genau — alle Geräte im Netz können dort Dateien ablegen.'),
    no('Ein Netzwerkkabel', 'Das wäre zum Beispiel ein RJ-45-Kabel. Ein NAS ist ein Speicher im Netzwerk.'),
    no('Ein Virenscanner', 'NAS heißt Network Attached Storage, ein Speicher im Netzwerk.'),
    no('Ein anderes Wort für Router', 'Der Router verbindet. Das NAS speichert Dateien für alle im Netz.'),
  ]),
  frage('t10-09', 'Was bedeutet VoIP?', [
    ok('Telefonieren über das Internet (Voice over IP)', 'Richtig — die Stimme wird in Paketen übers Internet geschickt.'),
    no('Videos im Internet anschauen', '„Vo“ steht für Voice, die Stimme: Telefonieren übers Internet.'),
    no('E-Mails versenden', '„Voice“ heißt Stimme. VoIP ist Telefonieren übers Internet.'),
    no('Eine Sicherungskopie erstellen', 'Das ist ein Backup. VoIP ist Telefonieren übers Internet.'),
  ]),
  frage('t10-10', 'Was ist ein Cookie, das von Internetseiten verwendet wird?', [
    ok('Ein Wert, der im Browser des Benutzers gespeichert wird', 'Genau — daran erkennt dich die Seite beim nächsten Besuch wieder.'),
    no('Ein kleines Icon auf der Webseite', 'Ein Cookie sieht man nicht. Es wird im Browser gespeichert.'),
    no('Eine Bezahlart', 'Bezahlt wird anders. Ein Cookie ist ein im Browser gespeicherter Wert.'),
    no('Ein Programm, das Viren findet', 'Das ist ein Virenscanner. Ein Cookie ist ein Wert im Browser.'),
  ]),
]

export const t10TestM8: TestLesson = {
  kind: 'test',
  id: 't10',
  module: 'T10',
  title: 'Test M8',
  quali:
    'Abkürzungen ausschreiben und wissen, was dahintersteckt — ' +
    'genau so fragt die Quali nach den Begriffen rund ums Netz.',
  intro: {
    heading: 'Begriffe & Abkürzungen',
    body: [
      '10 Fragen zu M8, etwa 10 Minuten — dazu Wiederholungsfragen aus früheren Tests. Es gibt keine Hinweise.',
      'Tipp: Lös jede Abkürzung Buchstabe für Buchstabe auf.',
      'Bis zur Abgabe kannst du zwischen den Fragen blättern und Antworten ändern — danach stehen sie fest.',
      'Ob eine Antwort richtig war, siehst du erst am Ende — dann aber für jede Frage, mit Erklärung.',
    ],
  },
  tasks: TASKS,
}
