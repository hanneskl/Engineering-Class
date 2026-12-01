import type { TestLesson, TestTask } from '../model/types'
import type { Option } from '../model/frage'

/**
 * Test M7 — ten questions on Spuren im Internet, done at the start of the M4
 * lesson (Downloads briefing „Test M7"). Same shape as Test M6: one right
 * option per question, listed first — the screen shuffles per student — and a
 * `warum` on every option that says, for a wrong one, what is right instead.
 *
 * Ten questions, so with the repetition (`src/model/review.ts`) every student
 * gets all of them plus up to ten due ones from earlier tests. t8-02 shows one
 * line of a server log as an `ausschnitt`.
 */

const ok = (text: string, warum: string): Option => ({ text, ok: true, warum })
const no = (text: string, warum: string): Option => ({ text, ok: false, warum })

const frage = (id: string, text: string, optionen: Option[]): TestTask => ({
  id,
  frage: { id, text, optionen },
})

const TASKS: TestTask[] = [
  // Teil A — Was über dich mitgeschrieben wird
  frage('t8-01', 'Welche Spuren hinterlässt du bei jedem Besuch einer Webseite automatisch?', [
    ok('IP-Adresse, Uhrzeit, besuchte Seite und Browser', 'Richtig — das schreibt der Server bei jedem Besuch in sein Log, ganz ohne Anmeldung.'),
    no('Nur deinen Namen', 'Den gibst du gar nicht an — trotzdem bleiben Spuren: IP-Adresse, Uhrzeit, Seite und Browser.'),
    no('Gar keine, solange du dich nicht anmeldest', 'Das ist der Irrtum: Der Server schreibt immer mit, auch ohne Anmeldung.'),
    no('Nur die Seiten, die du als Lesezeichen speicherst', 'Lesezeichen liegen bei dir. Das Log liegt beim Server und kennt jeden Besuch.'),
  ]),
  {
    ...frage('t8-02', 'Welche zwei Angaben in dieser Log-Zeile führen zu dir als Person?', [
      ok('Die IP-Adresse und die Cookie-Nummer', 'Genau — die IP-Adresse kennt dein Provider, die Cookie-Nummer liegt in deinem Browser.'),
      no('Uhrzeit und Seite', 'Die sagen etwas über den Besuch, nicht wer es war. Zu dir führen IP-Adresse und Cookie.'),
      no('Browser und Uhrzeit', 'Chrome auf Windows benutzen Tausende gleichzeitig. Zu dir führen IP-Adresse und Cookie.'),
      no('Nur die Seite', 'Die Fußballseite besuchen viele. Zu dir führen IP-Adresse und Cookie.'),
    ]),
    ausschnitt: '24.11. 10:42:13   87.123.45.67   /sport/fussball   Chrome/Windows   Cookie: a7f3-91c2',
  },
  frage('t8-03', 'Wer kann aus einer IP-Adresse einen Namen und eine Wohnadresse machen?', [
    ok('Dein Internet-Anbieter (Provider)', 'Richtig — der Provider weiß, welcher Anschluss die Adresse zu welcher Zeit hatte.'),
    no('Der Betreiber der Webseite allein', 'Er sieht nur die Zahl. Wem sie gehört, weiß der Provider.'),
    no('Jeder, der die Zahl kennt', 'Die Zuordnung steht nur beim Provider, nicht frei im Internet.'),
    no('Niemand, IP-Adressen sind anonym', 'Genau das ist der Irrtum: Der Provider weiß, wem die Adresse gehört.'),
  ]),

  // Teil B — Cookies und Tracker
  frage('t8-04', 'Wo wird ein Cookie gespeichert?', [
    ok('In deinem Browser, auf deinem Gerät', 'Genau — deshalb kannst du ihn auch selbst löschen.'),
    no('Auf dem Webserver', 'Dann könntest du ihn nicht löschen. Der Cookie liegt in deinem Browser.'),
    no('Beim Provider', 'Der transportiert nur. Der Cookie liegt in deinem Browser.'),
    no('Im Router', 'Der leitet nur Pakete weiter. Der Cookie liegt in deinem Browser.'),
  ]),
  frage('t8-05', 'Was ist ein Tracker?', [
    ok('Eine Firma, die auf vielen Seiten eingebaut ist und dich dort am Cookie wiedererkennt', 'Richtig — so verbindet sie deine Besuche auf ganz verschiedenen Seiten.'),
    no('Ein Virus auf deinem Laptop', 'Ein Tracker ist Teil der Webseite, kein Virus. Er erkennt dich am Cookie wieder.'),
    no('Das Schloss in der Adresszeile', 'Das Schloss zeigt https. Ein Tracker ist eine Firma, die dich am Cookie wiedererkennt.'),
    no('Ein Programm, das deine IP-Adresse ändert', 'Das macht ein Tracker nicht. Er erkennt dich auf vielen Seiten am Cookie wieder.'),
  ]),
  frage('t8-06', 'Du warst auf einer Sport-, einer Musik- und einer Handwerkerseite. Wer kann alle drei Besuche zu einem Profil verbinden?', [
    ok('Der Tracker, der auf allen drei Seiten eingebaut ist', 'Genau — er sieht auf allen drei Seiten denselben Cookie.'),
    no('Jeder Seitenbetreiber', 'Jeder sieht nur seine eigene Seite. Verbinden kann sie der Tracker.'),
    no('Niemand, die Seiten haben nichts miteinander zu tun', 'Derselbe Cookie verbindet sie — beim Tracker, der überall eingebaut ist.'),
    no('Dein Browser schickt das Profil an alle Seiten', 'Das Profil baut der Tracker, nicht dein Browser.'),
  ]),

  // Teil C — Was hilft und was nicht
  frage('t8-07', 'Du tippst auf einer https-Seite dein Passwort ein. Was sieht dein Provider?', [
    ok('Dass du auf dieser Seite warst – aber nicht das Passwort', 'Richtig — https verschlüsselt den Inhalt, das Ziel bleibt sichtbar.'),
    no('Das Passwort im Klartext', 'Das wäre bei http so. Bei https sieht er nur, dass du dort warst.'),
    no('Gar nichts, https macht dich unsichtbar', 'Das Ziel bleibt sichtbar. Nur der Inhalt ist verschlüsselt.'),
    no('Nur die Uhrzeit', 'Auch welche Seite du besucht hast. Nur das Passwort sieht er nicht.'),
  ]),
  frage('t8-08', 'Du löschst alle Cookies. Was passiert mit den Einträgen im Log der Webseite?', [
    ok('Sie bleiben dort gespeichert', 'Genau — das Log liegt auf dem Server. Löschen kannst du nur, was bei dir liegt.'),
    no('Sie werden auch gelöscht', 'Das Log liegt auf dem Server, nicht bei dir. Die Einträge bleiben.'),
    no('Sie werden anonym', 'Die IP-Adresse steht weiter drin. Die Einträge bleiben, wie sie sind.'),
    no('Sie verschwinden nach einer Minute', 'Wie lange er sie aufhebt, entscheidet der Betreiber. Gelöscht werden sie dadurch nicht.'),
  ]),
  frage('t8-09', 'Was hilft am besten gegen zu viele Tracker-Spuren?', [
    ok('Beim Cookie-Banner nur notwendige Cookies erlauben und ab und zu Cookies löschen', 'Richtig — ohne Cookie kann der Tracker dich nicht wiedererkennen.'),
    no('Einen anderen Benutzernamen wählen', 'Tracker erkennen dich am Cookie, nicht am Namen.'),
    no('Den Bildschirm dunkler stellen', 'Das hat nichts mit Spuren zu tun. Hilfreich ist, Cookies abzulehnen und zu löschen.'),
    no('Nur im WLAN surfen', 'Das ändert nichts an Cookies. Hilfreich ist, Cookies abzulehnen und zu löschen.'),
  ]),
  frage('t8-10', 'Warum bist du im Internet nur vermeintlich anonym?', [
    ok('Jede Seite bekommt deine IP-Adresse, und der Provider weiß, wem sie gehört', 'Genau — keiner kennt dich allein, aber zusammengelegt führt die Spur zu dir.'),
    no('Weil man überall einen Ausweis zeigen muss', 'Niemand fragt dich danach — trotzdem führt die IP-Adresse über den Provider zu dir.'),
    no('Weil Webseiten deine Gedanken lesen', 'Sie lesen nur, was dein Browser schickt — und darin steht deine IP-Adresse.'),
    no('Man ist im Internet völlig anonym', 'Genau das ist der Irrtum: Über die IP-Adresse weiß der Provider, wer du bist.'),
  ]),
]

export const t8TestM7: TestLesson = {
  kind: 'test',
  id: 't8',
  module: 'T8',
  title: 'Test M7',
  quali:
    'Welche Spuren du hinterlässt, wer was über dich weiß und was dagegen hilft — ' +
    'genau so fragt die Quali nach Datenschutz im Internet.',
  intro: {
    heading: 'Spuren im Internet',
    body: [
      '10 Fragen zu M7, etwa 10 Minuten — dazu Wiederholungsfragen aus früheren Tests. Es gibt keine Hinweise.',
      'Bis zur Abgabe kannst du zwischen den Fragen blättern und Antworten ändern — danach stehen sie fest.',
      'Ob eine Antwort richtig war, siehst du erst am Ende — dann aber für jede Frage, mit Erklärung.',
    ],
  },
  tasks: TASKS,
}
