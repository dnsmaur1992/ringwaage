/* ----- Hilfe & Fragen – aufgebaut wie in Ringzeit -----
   Ein „?“ oben neben DE/EN öffnet die Hilfe: zuerst die Fragen zu dieser Seite, dann alle nach Thema, mit Suche.
   Wo eine Antwort zu einer Funktion gehört, führt „Hinzeigen ›“ dorthin und markiert die Stelle.
   Texte auf Deutsch hier, Englisch im Wörterbuch (90-englisch.js). Eintrag: [Schlüssel, Thema, Seiten, Ziel, Frage, Antwort] */
const HELP_TOPICS = [["start", "Erste Schritte"], ["essen", "Essen & Kalorien"], ["bedarf", "Bedarf & Auswertung"], ["training", "Training & Ringzeit"], ["gewicht", "Gewicht & Gewichtsklasse"], ["daten", "Daten, Sicherung & Sprache"]];
const HELP_GO = {
  done: { tab: "food", sel: ".donebox, .wknav" }, need: { tab: "stats", sel: "#needPanel" }, free: { tab: "food", sel: "[data-act=addFood]" },
  online: { tab: "me", sec: "online", sel: "[data-act=onlineToggle]" }, rz: { tab: "me", sec: "rz", sel: "[data-act=syncRun]" }, weight: { tab: "today", sel: "#wIn" },
  comp: { tab: "me", sec: "comp", sel: "#cD" }, backup: { tab: "me", sec: "data", sel: "[data-act=export]" }, lang: { sel: ".lang" }, about: { tab: "me", sec: "about", sel: "[data-act=editOnb]" },
  report: { tab: "stats", sel: "[data-act=report]" }, guide: { tab: "me", sec: "guide", sel: ".plist" },
};
const HELP_Q = [
  ["kcalgoal", "bedarf", ["today", "food"], "about", "Wie entsteht mein Kalorienziel?",
    "Ringwaage schätzt deinen Grundumsatz mit der Mifflin-St-Jeor-Formel (aus Gewicht, Größe, Alter, Geschlecht) und multipliziert ihn mit einem Faktor für deinen Alltag (sitzend 1,4, stehend 1,6, körperlich 1,8). Dazu kommt der geschätzte Trainingsverbrauch. Je nach Ziel wird ein maßvolles Minus oder Plus abgezogen bzw. aufgeschlagen – nie unter den Grundumsatz. Das alles sind Schätzungen; dein Gewichtsverlauf zeigt nach einigen Wochen, ob die Menge passt."],
  ["trainkcal", "training", ["today"], "rz", "Wie wird der Trainingsverbrauch geschätzt?",
    "Gezeigt wird der geschätzte zusätzliche Verbrauch durch Training. Aus der Quelle (Compendium of Physical Activities 2024) stammen die MET-Werte: Kickboxen 7,3, Kampfkunst mittleres Tempo 10,3, Sandsack 5,8, Boxen-Sparring 7,8, Zirkel/Kondition 8,0, Krafttraining ca. 5, Mobility ca. 2,5. Annahmen von Ringwaage selbst: Je Stufe der eingetragenen Anstrengung (RPE) über oder unter 5 werden 10 % auf- oder abgeschlagen, und die Spanne ±15 % zeigt die Unsicherheit der Schätzung – sie ist keine garantierte Fehlergrenze. Gerechnet wird (MET − 1) × Gewicht × Stunden: Das „− 1“ zieht den Ruheanteil ab, der schon im Grundumsatz steckt, damit nichts doppelt zählt. Ohne Ringzeit nimmt Ringwaage den Wochenschnitt deiner Angaben aus dem Fragebogen mit 5 MET über Ruhe an. Willst du abnehmen, rechnet Ringwaage den Trainingsverbrauch nur zur Hälfte ins Tagesziel: Solche Schätzungen liegen oft zu hoch, und wer sie ganz nachisst, nimmt häufig nicht ab. Verbrauchst du wirklich so viel, merkt das die automatische Korrektur und hebt dein Ziel an."],
  ["trainhist", "training", ["stats"], "", "Ändern sich alte Tage, wenn ich ab- oder zunehme?",
    "Nein, beim Gewicht nicht: Für jeden Tag rechnet Ringwaage mit dem 7-Tage-Schnitt deines Gewichts an diesem Tag (gibt es keinen, mit der letzten Wiegung davor). Alter, Größe und deine Einstellungen (Alltag, Ziel, Tempo) sind dagegen immer die heutigen – änderst du sie, verschieben sich auch die Zielspannen vergangener Tage. Eingetragenes Essen ändert sich nie."],
  ["done", "bedarf", ["food", "stats"], "done", "Was bedeutet „Tag vollständig erfasst“?",
    "Etwas eingetragen heißt nicht, dass alles eingetragen ist. Hast du an einem vergangenen Tag wirklich alles erfasst, was du gegessen und getrunken hast, hakst du ihn im Tagebuch ab. Das ist freiwillig. Nur abgehakte Tage zählen für die Schätzung deines Bedarfs aus deinen eigenen Daten. Änderst du einen abgehakten Tag, bleibt das Häkchen mit einem Hinweis. Tage aus alten Sicherungen gelten nicht als vollständig."],
  ["ownneed", "bedarf", ["stats"], "need", "Wie schätzt Ringwaage meinen Bedarf aus meinen Daten?",
    "Aus 14 vollständig erfassten Tagen am Stück und mindestens 6 Wiegungen im selben Zeitraum (je 2 in den ersten und letzten 4 Tagen): Durchschnitt der gegessenen kcal minus Gewichtsänderung × 7.700 kcal pro kg. Die 7.700 sind eine vereinfachte Modellannahme. Das Ergebnis ist eine grobe Schätzung: Vergessene Einträge, Wasser, Salz und Verdauung können es verzerren, und mehr Daten machen es nicht genauer, wenn sie unvollständig sind. Ringwaage gleicht dein Tagesziel damit automatisch an, in Schritten von höchstens 200 kcal pro Woche. Ergibt sich ein unplausibler Wert, zeigt Ringwaage keine Zahl, sondern was fehlt."],
  ["formula", "bedarf", ["stats", "me"], "need", "Was ist der Unterschied zwischen Formel und Schätzung aus meinen Daten?",
    "Die Formel-Schätzung rechnet aus Körperdaten, Alltag und Training – sie steht sofort zur Verfügung, kennt dich aber nicht persönlich. Die Schätzung aus deinen Daten nutzt, was du wirklich gegessen hast und wie sich dein Gewicht entwickelt hat – sie braucht dafür 14 vollständige Tage und ist ebenfalls nur eine Schätzung. Dein Tagesziel startet mit der Formel und wird dann automatisch korrigiert: mit deinen Daten, sobald 14 vollständige Tage da sind, sonst anhand deines Gewichtsverlaufs."],
  ["autoadj", "bedarf", ["stats", "today"], "need", "Warum hat sich mein Tagesziel geändert?",
    "Ringwaage vergleicht jede Woche, wie sich dein 7-Tage-Schnitt in den letzten 3 Wochen wirklich entwickelt hat, mit deinem geplanten Tempo. Nimmst du langsamer ab als geplant, sinkt das Ziel um 100–150 kcal, nimmst du schneller ab, steigt es. Das passiert höchstens alle 2 Wochen und frühestens 3 Wochen nach einem neuen Ziel, insgesamt um höchstens −600 bis +500 kcal, und nie unter deinen Grundumsatz. Lagst du laut Tagebuch deutlich über dem Ziel, senkt Ringwaage es nicht weiter. Unter Verlauf → Dein Bedarf siehst du jede Anpassung und kannst sie zurücksetzen."],
  ["macros", "essen", ["food", "today"], "", "Woher kommen die Ziele für Eiweiß, Kohlenhydrate und Fett?",
    "Eiweiß 1,6–2,2 g pro kg Körpergewicht (Sporternährung, Morton et al. 2018), Fett 25–35 % der Energie und mindestens 0,8 g pro kg, Kohlenhydrate der Rest deiner Zielspanne. Bei einer Nierenerkrankung setzt Ringwaage kein Eiweißziel."],
  ["free", "essen", ["food"], "free", "Ein Lebensmittel fehlt – was tun?",
    "Unten im Eintragen-Dialog „Freies Lebensmittel eintragen“ öffnen und Name, kcal und – wenn du sie hast – Eiweiß, Kohlenhydrate und Fett angeben. Mit dem Häkchen „merken“ steht es danach in der Suche. Mehr Produkte findest du mit der Online-Suche."],
  ["scan", "essen", ["food"], "online", "Wie funktioniert der Barcode-Scan?",
    "Online-Suche unter Profil einschalten, dann im Eintragen-Dialog auf das Barcode-Symbol tippen. Etwa 15–20 cm Abstand halten, mit zwei Fingern oder dem Regler zoomen und einmal aufs Ziel tippen zum Scharfstellen. Gesucht wird auf dem Handy, bei Open Food Facts, den anderen Open-…-Facts-Datenbanken und zuletzt bei UPCitemdb (nur Name). Unbekannte Produkte trägst du einmal ein – danach kennt Ringwaage den Barcode."],
  ["sync", "training", ["me", "today"], "rz", "Wie kommt mein Training aus Ringzeit hierher?",
    "Über die Zwischenablage, nicht automatisch im Hintergrund: In Ringzeit unter Profil → Ringwaage „Abgleichen“ tippen, dann hier unter Profil → Ringzeit „Abgleichen“. Danach in Ringzeit noch einmal, damit dein Gewicht dort ankommt. Unter Profil → Ringzeit siehst du, wann zuletzt übernommen wurde und bis zu welchem Tag Trainings bekannt sind. Für Tage danach rechnet Ringwaage mit deinem Wochenschnitt – sie gelten nicht als Ruhetage, und ab 3 Tagen erinnert „Heute“ ans Abgleichen. Wiederholtes Abgleichen zählt nichts doppelt; in Ringzeit geänderte oder gelöschte Einheiten werden übernommen."],
  ["weightavg", "gewicht", ["today", "stats"], "weight", "Warum zeigt Ringwaage den 7-Tage-Schnitt?",
    "Das Gewicht schwankt von Tag zu Tag um 1–2 kg (Wasser, Salz, Verdauung). Der Schnitt der letzten 7 Tage zeigt die echte Richtung. Am besten morgens nach dem Aufstehen wiegen."],
  ["class", "gewicht", ["today", "me"], "comp", "Was zeigt die Karte Gewichtsklasse?",
    "Abstand deines 7-Tage-Schnitts zum Limit und wie viel pro Woche bis zum Turnier nötig wäre. Ab mehr als 1 % deines Gewichts pro Woche rät Ringwaage, mit dem Trainer über die Klasse zu sprechen. Abkochen, Sauna oder Hungern vor dem Wiegen empfiehlt Ringwaage nie."],
  ["nonums", "start", ["today", "food"], "about", "Warum sehe ich keine Kalorien?",
    "Unter 18 Jahren, bei einer angegebenen Essstörung oder wenn du „ohne Zahlen“ gewählt hast, zeigt Ringwaage keine Kalorien und keine Abnehmziele – nur, was und wann du isst, dazu Trinken und Schlaf. In Schwangerschaft und Stillzeit gibt es kein Defizit, bei einer Nierenerkrankung kein Eiweißziel."],
  ["guide", "start", ["me", "today"], "guide", "Wo finde ich Hintergründe zu Essen, Gewicht und Training?",
    "Unter Profil → Ratgeber: kurze Artikel, z. B. wie dein Bedarf entsteht, Eiweiß, Essen rund ums Training, Gewichtsklasse und Turnier, Ergänzen je Jahreszeit oder Fasten und Ramadan. Die Beispiele passen zu deiner Ernährungsweise. Oben stehen die Themen, die gerade zu dir passen."],
  ["advice", "start", ["me"], "", "Ersetzt Ringwaage eine Beratung?",
    "Nein. Alle Werte sind Schätzungen und gerundete Richtwerte. Bei gesundheitlichen Fragen, Erkrankungen oder einem Gewichtsmachen vor Turnieren sprich mit Ärztin, Arzt oder Trainer."],
  ["report", "bedarf", ["stats"], "report", "Wie teile ich meine Woche mit dem Trainer?",
    "Oben im Verlauf „Bericht teilen“ tippen, 7 oder 30 Tage wählen und als Text oder Bild teilen. Es geht nur das raus, was dort steht."],
  ["backup", "daten", ["me"], "backup", "Wo sind meine Daten und wie sichere ich sie?",
    "Alles liegt nur auf diesem Handy. Unter Profil → App & Daten „Exportieren“ speichert eine Sicherung, z. B. in iCloud Drive; „Importieren“ lädt sie wieder. Alle 14 Tage erinnert Ringwaage dezent daran."],
  ["lang", "daten", ["today", "food", "plan", "stats", "me"], "lang", "Wie stelle ich auf Englisch um?",
    "Oben rechts DE/EN antippen oder unter Profil → App & Daten. Namen von Lebensmitteln und Gerichten bleiben Deutsch."],
];
function helpItem(q, open) {
  const [k, , , go, qq, a] = q;
  return `<details class="hq" data-q="${esc((tr(qq) + " " + tr(a) + " " + qq + " " + a).toLowerCase())}"${open ? " open" : ""}><summary>${esc(qq)}</summary><div><p>${esc(a)}</p>${go ? `<button type="button" class="btn sec" data-act="helpGo" data-v="${go}">Hinzeigen ›</button>` : ""}</div></details>`;
}
function helpHtml(focus) {
  const page = ui.tab, here = HELP_Q.filter((q) => q[2].includes(page));
  let h = `<input id="helpQ" type="search" placeholder="Hilfe durchsuchen" autocomplete="off" aria-label="Hilfe durchsuchen"><p class="sub hnone" hidden>Nichts gefunden.</p>`;
  if (focus) { const q = HELP_Q.find((x) => x[0] === focus); if (q) h += `<div class="hsec hhere">${helpItem(q, true)}</div>`; }
  else if (here.length) h += `<div class="hsec hhere"><div class="lab">Auf dieser Seite</div>${here.map((q) => helpItem(q)).join("")}</div>`;
  h += HELP_TOPICS.map(([k, l]) => `<details class="hgrp"><summary>${l}</summary>${HELP_Q.filter((q) => q[1] === k).map((q) => helpItem(q)).join("")}</details>`).join("");
  return h;
}
/* Suche filtert an Ort und Stelle (kein Neuzeichnen, die Tastatur bleibt offen) */
function helpFilter(v) {
  const box = document.getElementById("sheet"); if (!box) return;
  const words = (v || "").trim().toLowerCase().split(/\s+/).filter(Boolean), here = box.querySelector(".hhere");
  if (here) here.hidden = words.length > 0;
  let n = 0;
  box.querySelectorAll(".hgrp").forEach((g) => {
    let m = 0;
    g.querySelectorAll(".hq").forEach((it) => { const hit = !words.length || words.every((w) => it.dataset.q.includes(w)); it.hidden = !hit; if (hit) m++; });
    g.hidden = !m; g.open = words.length > 0 && m > 0; n += m;
  });
  const none = box.querySelector(".hnone"); if (none) none.hidden = !words.length || n > 0;
}
A.help = (v) => { ui.sheet = { kind: "html", title: "Hilfe & Fragen", html: helpHtml(typeof v === "string" && v ? v : null) }; render(); };
A.helpGo = (v) => {
  const g = HELP_GO[v]; if (!g) return;
  ui.sheet = null;
  if (g.tab) { ui.tab = g.tab; if (g.tab === "me") ui.meSec = g.sec || null; }
  render(); window.scrollTo(0, 0);
  setTimeout(() => {
    const el = g.sel && document.querySelector(g.sel); if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("hlp"); setTimeout(() => el.classList.remove("hlp"), 3200);
  }, 60);
};
