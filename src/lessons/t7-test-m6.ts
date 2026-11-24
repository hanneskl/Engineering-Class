import type { TestLesson, TestTask } from '../model/types'
import type { Option } from '../model/frage'

/**
 * Test M6 — ten questions on Der Weg einer Internetseite, done at the start of
 * the M7 lesson (Downloads briefing „Test M6"). Same shape as Test M5: one
 * right option per question, listed first — the screen shuffles per student —
 * and a `warum` on every option that says, for a wrong one, what is right
 * instead.
 *
 * Ten, not twelve: the repetition (`src/model/review.ts`) takes up to ten of a
 * test's own questions, so all of these reach every student, and adds up to
 * ten due ones from earlier tests.
 */

const ok = (text: string, warum: string): Option => ({ text, ok: true, warum })
const no = (text: string, warum: string): Option => ({ text, ok: false, warum })

const frage = (id: string, text: string, optionen: Option[]): TestTask => ({
  id,
  frage: { id, text, optionen },
})

const TASKS: TestTask[] = [
  // Teil A — Adresse und Namen
  frage('t7-01', 'In der Adresse https://www.wikipedia.org/wiki/Bayern: Welcher Teil ist die Domain?', [
    ok('www.wikipedia.org', 'Richtig — die Domain ist der Name des Servers, nach dem der DNS-Server gefragt wird.'),
    no('https://', 'Das ist das Protokoll. Die Domain ist www.wikipedia.org.'),
    no('/wiki/Bayern', 'Das ist der Pfad, also welche Seite auf dem Server. Die Domain ist www.wikipedia.org.'),
    no('Bayern', 'Das ist nur das Ende des Pfads. Die Domain ist www.wikipedia.org.'),
  ]),
  frage('t7-02', 'Was macht der DNS-Server?', [
    ok('Er übersetzt den Namen einer Webseite in ihre IP-Adresse', 'Genau — wie ein Telefonbuch: Name rein, Nummer raus.'),
    no('Er schickt die fertige Webseite', 'Das macht der Webserver. Der DNS-Server übersetzt nur den Namen in die IP-Adresse.'),
    no('Er verschlüsselt die Verbindung', 'Das macht https. Der DNS-Server übersetzt Namen in IP-Adressen.'),
    no('Er gibt den Geräten im Heimnetz ihre Adresse', 'Das macht der Router per DHCP. Der DNS-Server übersetzt Namen in IP-Adressen.'),
  ]),
  frage('t7-03', 'Warum braucht der Browser überhaupt einen DNS-Server?', [
    ok('Pakete im Internet gehen nur an Nummern, also an IP-Adressen', 'Richtig — mit dem Namen allein weiß kein Router, wohin das Paket soll.'),
    no('Weil Webseiten sonst zu groß wären', 'DNS ändert nichts an der Größe. Er liefert die IP-Adresse, an die das Paket gehen muss.'),
    no('Damit niemand mitliest', 'Dafür ist https da. DNS liefert die IP-Adresse, weil Pakete nur an Nummern gehen.'),
    no('Weil der Router keine Namen anzeigen kann', 'Es geht um die Zieladresse, nicht um die Anzeige: Pakete gehen nur an IP-Adressen.'),
  ]),

  // Teil B — Anfrage und Antwort
  frage('t7-04', 'Wer ist beim Aufruf einer Webseite der Client?', [
    ok('Dein Browser, der die Seite anfragt', 'Genau — der Client fragt an, der Server antwortet.'),
    no('Der Webserver', 'Der antwortet, er ist der Server. Der Client ist dein Browser.'),
    no('Der DNS-Server', 'Auch ein Server: Er beantwortet Namensfragen. Der Client ist dein Browser.'),
    no('Das Kabel zum Router', 'Ein Kabel stellt keine Anfrage. Der Client ist dein Browser.'),
  ]),
  frage('t7-05', 'Wie heißt die Nachricht, mit der der Webserver die Seite zurückschickt?', [
    ok('HTTP-Response', 'Richtig — Response heißt Antwort. Die Anfrage hin ist der HTTP-Request.'),
    no('HTTP-Request', 'Das ist die Anfrage hin zum Server. Zurück kommt die HTTP-Response.'),
    no('DNS-Anfrage', 'Die fragt nach der IP-Adresse. Die Seite kommt mit der HTTP-Response zurück.'),
    no('Ping', 'ping prüft nur, ob jemand antwortet. Die Seite kommt mit der HTTP-Response.'),
  ]),
  frage('t7-06', 'Was passiert direkt nachdem du eine URL eingetippt und Enter gedrückt hast?', [
    ok('Der Browser fragt den DNS-Server nach der IP-Adresse', 'Genau — ohne die IP-Adresse kann der Browser noch nichts losschicken.'),
    no('Der Webserver schickt die Seite', 'Der weiß noch gar nichts von dir. Zuerst fragt der Browser den DNS-Server.'),
    no('Der Browser zeigt die Seite an', 'Das ist der letzte Schritt. Zuerst fragt der Browser den DNS-Server.'),
    no('Der Router startet neu', 'Der Router leitet nur weiter. Zuerst fragt der Browser den DNS-Server.'),
  ]),
  frage('t7-07', 'Welche Reihenfolge stimmt?', [
    ok('DNS fragen → Request an den Webserver → Response zurück → Seite anzeigen', 'Richtig — erst den Namen klären, dann anfragen, dann kommt die Antwort, dann die Anzeige.'),
    no('Request an den Webserver → DNS fragen → Response zurück → Seite anzeigen', 'DNS und Request sind vertauscht: Ohne DNS weiß der Browser die IP noch nicht.'),
    no('DNS fragen → Response zurück → Request an den Webserver → Seite anzeigen', 'Request und Response sind vertauscht: Erst kommt die Anfrage, dann die Antwort.'),
    no('DNS fragen → Request an den Webserver → Seite anzeigen → Response zurück', 'Response und Anzeige sind vertauscht: Anzeigen kann der Browser erst, was zurückgekommen ist.'),
  ]),

  // Teil C — Sicherheit und Grenze
  frage('t7-08', 'Woran erkennst du im Browser eine verschlüsselte Verbindung?', [
    ok('Die Adresse beginnt mit https und es ist ein Schloss zu sehen', 'Genau — das s steht für „secure“, das Schloss zeigt es auf einen Blick.'),
    no('Die Seite lädt besonders schnell', 'Tempo sagt nichts über Verschlüsselung. Achte auf https und das Schloss.'),
    no('Die Adresse endet auf .de', 'Die Endung zeigt nur das Land. Verschlüsselt ist es bei https mit Schloss.'),
    no('Es gibt keine Werbung', 'Das hat mit Verschlüsselung nichts zu tun. Achte auf https und das Schloss.'),
  ]),
  frage('t7-09', 'Du loggst dich auf einer Seite mit http (ohne s) ein. Was kann ein Mitleser im WLAN sehen?', [
    ok('Benutzername und Passwort im Klartext', 'Richtig — bei http ist nichts verschlüsselt. Passwörter gehören nur auf https-Seiten.'),
    no('Nur Zeichensalat', 'Das wäre bei https so. Bei http steht alles im Klartext.'),
    no('Gar nichts, das WLAN schützt alles', 'Im offenen WLAN liest jeder mit. Bei http sieht er Benutzername und Passwort.'),
    no('Nur die Uhrzeit', 'Bei http ist der ganze Inhalt lesbar, auch Benutzername und Passwort.'),
  ]),
  frage('t7-10', 'Wo hört dein Heimnetz (LAN) auf und fängt das Internet (WAN) an?', [
    ok('Hinter dem Router bzw. Modem, ab dem Provider', 'Genau — bis Router und Modem bist du zu Hause, ab dem Provider im Internet.'),
    no('Am Laptop', 'Der Laptop ist mitten im Heimnetz. Das Internet fängt erst hinter Router und Modem an.'),
    no('Am WLAN-Repeater', 'Der gehört noch zu dir nach Hause. Das Internet fängt hinter Router und Modem an.'),
    no('Am Webserver', 'Bis dahin warst du längst im Internet. Es fängt hinter Router und Modem an.'),
  ]),
]

export const t7TestM6: TestLesson = {
  kind: 'test',
  id: 't7',
  module: 'T7',
  title: 'Test M6',
  quali:
    'Vom Eintippen der URL bis zur fertigen Seite den Weg beschreiben, DNS, Request ' +
    'und Response auseinanderhalten — genau so fragt die Quali nach dem Internet.',
  intro: {
    heading: 'Der Weg einer Internetseite',
    body: [
      '10 Fragen zu M6, etwa 10 Minuten — dazu Wiederholungsfragen aus früheren Tests. Es gibt keine Hinweise.',
      'Bis zur Abgabe kannst du zwischen den Fragen blättern und Antworten ändern — danach stehen sie fest.',
      'Ob eine Antwort richtig war, siehst du erst am Ende — dann aber für jede Frage, mit Erklärung.',
    ],
  },
  tasks: TASKS,
}
