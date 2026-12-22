# Ringwaage – Konzept und Aufbau

Kurz gehaltene Karte für Änderungen. **Für eine Änderung reicht es meist, diese Datei und die eine betroffene Datei aus `src/` zu lesen.**

## Grundsätze (nicht ändern ohne Absprache)
- Daten nur auf dem Gerät (`localStorage`, Schlüssel `ringwaage.v1`). Keine Server, keine Konten, nicht kommerziell.
- Wie Ringzeit: Energie nur als Spanne, nie unter dem Grundumsatz. Unter 18 kein Kalorienzählen und kein Abnehmen. Unter 15 keine Gewichtsziele und keine Gewichtsklasse. Bei Essstörung keine Zahlen. Keine Tipps zum Abkochen, Entwässern oder Hungern vor dem Wiegen.
- Ringzeit wird nur gelesen (Export-Datei `app: "ringzeit"`). Ringwaage schreibt nie nach Ringzeit.
- Keine Bibliotheken, kein Framework. Eine HTML-Datei zur Auslieferung.

## Ordner
```
src/shell.html        Grundgerüst (<head>, #app, #nav)
src/style.css         Alle Styles (Farben wie Ringzeit, Variablen in :root)
src/sw.js             Service Worker (offline, eigene Caches „ringwaage-…“)
src/icons/            App-Icons
tools/fonts/          Saira Condensed, Manrope (SIL Open Font License) – nur fürs README-Banner; die App nutzt die Systemschrift wie Ringzeit
src/data/             Reine Daten, keine Logik
  10-gerichte.js        ING (Zutaten je 100 g) und MEALS (Gerichte für den Wochenplan)
  11-ernaehrungsformen.js  DIETS, FAITH, INTOL, Namen der Mahlzeiten
  20-lebensmittel.js    Suchliste (Textblock FOOD_SRC) + foodSearch()
  30-wissen.js          Ratgeber: 17 Artikel DE/EN (WISSEN), Quellen (WSRC), „Für dich“-Kästen (WFD), Beispiel-Lebensmittel (WF, WPROT, WLISTS)
  90-englisch.js        Wörterbuch Deutsch => English (EN_TXT), # = Zahl oder Datum
src/app/              Logik und Ansichten, Ladereihenfolge = Dateiname
  10-basis.js           Datum/Zahlen-Helfer, toast, offerFile, ringSvg, Aktions-Register A
  11-zustand.js         S (alle Daten), ui (Ansicht), load/save/hydrate, Alter, showNums/deficitOK
  12-gewicht.js         Wiegen, 7-Tage-Schnitt, Trend (kg/Woche)
  13-energie.js         Bedarf (Mifflin-St Jeor × PAL + Training), Wasserziel
  14-ringzeit.js        Ringzeit lesen, Turniere, Gewichtsklasse, Import
  15-essen-daten.js     Essens-Einträge, kcal/Eiweiß pro Tag, Bedarf aus eigenen Daten
  16-plan-logik.js      Filter nach Ernährungsform/Glaube/Allergien, Wochenplan, Portionen
  17-diagramme.js       lineChart, barChart (SVG)
  18-ratgeber-logik.js  Ratgeber ohne Oberfläche: Platzhalter {PROT} {CARB} … passend zu Ernährung/Glaube/Allergien füllen, fdOn, Vorschläge, Saison-Fenster
  18-eigene-gerichte.js Eigene Gerichte (Zutaten-Korb), slotInfo() für Plan-Felder, Wochenvorlagen, leere Woche
  19-ziel-korrektur.js  Automatische Ziel-Korrektur (adjProposal/autoAdjust): eigene Daten oder Gewichtsverlauf gegen geplantes Tempo; Grenzen in ADJ
  19-abgleich.js        Abgleich mit Ringzeit über die Zwischenablage (Paketformat steht oben in der Datei)
  20-render.js          render(), Tabs, Sheet (Dialog), ask() (Rückfrage)
  21-heute.js … 26-fragebogen.js   je ein Bereich: Ansicht + seine Aktionen
  27-bericht.js         Bericht 7/30 Tage (Text und Bild 1080×1350)
  28-online.js          Open Food Facts (Suche, Barcode), Kamera-Scanner (BarcodeDetector oder vendor/zxing.min.js)
  29-sprache.js         Englisch: übersetzt fertige Oberfläche per MutationObserver (tr(), tr.miss)
  30-figur.js           Figur-Karte auf „Heute“ im Ringzeit-Stil (figState: welche Haltung und welcher Satz)
  31-hilfe.js           Hilfe (?) mit Fragen je Seite
  32-ratgeber.js        Ratgeber: Liste unter Profil, Artikel-Blatt, Hinweise auf „Heute“ (Saison, erstes Wiegen), wLink()
  90-ereignisse.js      Klick/Input → act() → A[name]
  99-start.js           Start
src/vendor/           zxing.min.js (MIT) – nur geladen, wenn ein iPhone scannt
tools/build.py        Baut index.html, sw.js, manifest + build/vorschau.html (für Claude)
tests/daten.mjs       Schnelltest ohne Browser (Pläne, Lebensmittel, Suche, Energie)
tests/e2e.py          Klicktest im Handy-Format, Bilder in build/shots/
```

## Wie eine Aktion funktioniert
Ein Knopf trägt `data-act="name" data-v="wert"`. Der Klick ruft `A.name(v, heuteISO)`. Jede Bereichsdatei legt ihre Aktionen selbst an (`A.saveW = (v, t) => {…}`). Neue Funktion also: Knopf im Ansichts-HTML + `A.xyz` in derselben Datei.

## Schwerpunkt
Kalorienzählen und selbst bestimmen. Der automatische Wochenplan ist nur ein Angebot (`profile.autoPlan`, Standard aus). Ohne ihn startet jede Woche leer oder mit der Vorlage „jede Woche“ (`S.autoTpl`). Selbst geplante Wochen (`plan.custom`) werden nie überschrieben.

## Abgleich mit Ringzeit
Zwei getrennte Apps (iOS gibt jeder Home-Bildschirm-App eigenen Speicher). „Abgleichen“ liest ein Paket aus der Zwischenablage und legt das eigene hinein. Ringzeit → Ringwaage: Einheiten (für die Trainings-kcal des Tages), Turniere, Gewichte, Profil. Ringwaage → Ringzeit: Gewichte, Profil (Geburtsdatum, Geschlecht, Größe; die neuere Änderung gewinnt). Gegenstück in Ringzeit: `src/app/38c-ringwaage-sync.js` im Repo ringzeit-dev. **Paketformat in beiden Apps gleich halten.**
Kein Hintergrund-Abgleich – nur auf Knopfdruck. Das Ringzeit-Paket nennt `range {from,to}` (ab Ringzeit Teil 63, sonst 120 Tage bis Paketdatum); `rzMergeLog` ersetzt genau diesen Zeitraum in `S.rz.log` (nichts doppelt, Geänderte/Gelöschte kommen an, Älteres bleibt). `rzCovers(d)`: nur diese Tage gelten ohne Einheit als Ruhetag; `rzPending(d)`: Tage danach rechnen mit dem Wochenschnitt („noch nicht abgeglichen“), ab 3 Tagen Hinweis auf „Heute“ (`rzStaleNote`). Status in Profil → Ringzeit (`syncStatusHtml`), Ergebnis-Ansicht trennt „übernommen“ und „kopiert“ (`syncSheet`).

## Schätzungen ehrlich halten (Review 01.12.2026)
- **Formel-Bedarf** (`energy`): Mifflin-St Jeor × PAL + Training; Grundlage aller Zielwerte. Vergangene Tage mit dem Gewicht dieses Tages (`kgAt`: 7-Tage-Schnitt), Alter/Größe/Einstellungen von heute.
- **Trainingsverbrauch** (`dayTrain`): Quellenwerte = MET (Compendium 2024); Modellannahmen = ±10 % je RPE-Stufe, (MET − 1) gegen Doppelzählung des Ruheanteils, ±15 % als Unsicherheit (keine Fehlergrenze). Überall als „geschätzt“ beschriftet. Keine genauere Formel erfinden.
- **Bedarf aus eigenen Daten** (`adaptive`, Konstanten `AD`): nur aus 14 zusammenhängenden, vom Nutzer als vollständig markierten Tagen (`S.done`, `isDone`, `setDone`, `foodChanged`) und ≥ 6 Wiegungen (je 2 in den ersten/letzten 4 Tagen) im selben Zeitraum; 7.700 kcal/kg als vereinfachte Annahme; unplausibel → keine Zahl, sondern Grund. Seit 22.12.2026 Grundlage der automatischen Korrektur (Weg A). Eine Kalorienschwelle ist kein Nachweis vollständiger Erfassung.
- **Automatische Ziel-Korrektur** (22.12.2026, `19-ziel-korrektur.js`): Die Waage hat das letzte Wort. Weg A aus `adaptive` (max. ±200 kcal je 7 Tage), sonst Weg B aus dem Gewichtstrend der letzten 21 Tage gegen `plannedRate` (ab 0,15 kg/Woche Abweichung ±100–150 kcal, frühestens 21 Tage nach `goalAt`, 14 Tage nach der letzten Änderung). Summe −600…+500 kcal, Ziel nie unter Grundumsatz; wer laut Tagebuch deutlich über dem Ziel lag, bekommt kein niedrigeres Ziel (`note`). Nicht bei `!showNums()`. Jede Änderung sichtbar (Hinweis „Heute“, Verlauf, zurücksetzbar).
- **Training beim Abnehmen** zählt nur zu 50 % ins Ziel (`TRAIN_SHARE_LOSE`); `need` bleibt der volle Bedarf.
- **Hilfe** (`31-hilfe.js`, `HELP_Q`): neue Begriffe dort erklären (DE hier, EN im Wörterbuch).
Regel: Dateien `src/app/1x-*.js` enthalten nur Logik ohne DOM-Zugriff beim Laden (so laufen sie in `tests/daten.mjs`).

## Häufige Änderungen – welche Datei?
| Änderung | Datei |
|---|---|
| Lebensmittel ergänzen | `src/data/20-lebensmittel.js`: eine Zeile `Name|kcal|Eiweiß|KH|Fett (je 100 g)|Portion:g|Suchwörter`, Markenartikel `=Name|kcal|Eiweiß|KH|Fett (je Stück)|Suchwörter` |
| Nährstoff-Ziele | `src/app/13-energie.js` (`macroGoals`) |
| Wochenleiste „Heute“ | `src/app/21-heute.js` (`weekStrip`, `ui.dayT`) |
| Gericht für den Plan | `src/data/10-gerichte.js` (Zutaten müssen in `ING` stehen, Kochzeit in `PREP_MIN`, 0 = ohne Kochen) |
| Kochtage/Reste-Logik | `src/app/16-plan-logik.js` (`makeDay`, `fitsCook`), Auswahl im Plan `23-plan.js`, Frage `26-fragebogen.js` |
| Update-Hinweis | `src/app/99-start.js` (`showUpdate`) |
| Neue Ernährungsform/Glaubensregel | `src/data/11-ernaehrungsformen.js` (+ ggf. `allowed()` in `16-plan-logik.js`) |
| Frage im Fragebogen | `src/app/26-fragebogen.js` (`ONB_STEPS`, `viewOnb`, `onbCheck`) |
| Essen-Dialog, Zutaten-Korb, Einheiten (g/Stück) | `src/app/22-essen.js` (`openPicker`, `showPick`, `renderBasket`) |
| Karte auf „Heute“ | `src/app/21-heute.js` |
| Diagramm/Auswertung | `src/app/24-verlauf.js` (`insights()`, `needPanel()`); Schätzung aus eigenen Daten `15-essen-daten.js` (`adaptive`, `AD`) |
| Hilfe-Frage ergänzen | `src/app/31-hilfe.js` (`HELP_Q`, Ziel für „Hinzeigen“ in `HELP_GO`) |
| Figuren-Karte „Heute“ | `src/app/30-figur.js` (`figState`) |
| Ratgeber-Artikel ändern/ergänzen | `src/data/30-wissen.js` (DE und EN im Artikel; Platzhalter und „Für dich“-Kästen oben erklärt); Tests in `tests/daten.mjs` Abschnitt 12 |
| Neue Ernährungsform | `DIETS` (`no:` Kennzeichen) + Kennzeichen `t:` an den Zutaten in `10-gerichte.js`; danach `node tests/daten.mjs` (prüft genug Gerichte je Kombination) |
| Rechenformel | `src/app/13-energie.js` |
| Farben/Abstände/Schriften | `src/style.css` (Variablen in `:root`) |
| Waagen-Skala, Mini-Verlauf | `src/app/17-diagramme.js` (`dialSvg`, `sparkSvg`) |
| Neuer Text in der Oberfläche | Deutsch schreiben wie immer, Englisch in `src/data/90-englisch.js` ergänzen. `RW_EN=1 RW_SAMMELN=1 python3 tests/e2e.py` schreibt fehlende nach `build/fehlende-uebersetzungen.txt` |
| Online-Suche/Barcode | `src/app/28-online.js` (`offFood` prüft fremde Werte) |
| Bericht | `src/app/27-bericht.js` (`reportRows`) |
| README-Bilder | `python3 tools/screenshots.py` (Beispieldaten, Banner) |

## Prüfen und ausliefern
```
python3 tools/build.py && node tests/daten.mjs && python3 tests/e2e.py && RW_EN=1 python3 tests/e2e.py
python3 tests/sicherheit.py && python3 tests/barcode_quellen.py && python3 tests/scanner.py   # scanner: ffmpeg + python-barcode
```
Danach im Repo nur die geänderten Dateien hochladen. Fürs iPhone zählen `index.html` und `sw.js`, die Quellen in `src/` sind fürs Weiterentwickeln da.

## Datenformat (S)
`profile` (Fragebogen; `cook[0..6]`: 2 kochen, 1 ≤ 15 Min., 0 nicht; `leftover`), `weights [{date,kg}]`, `food {Datum: [{id,s,n,k,p,kh?,fe?,plan?}]}` (kh = Kohlenhydrate, fe = Fett; ältere Einträge ohne), `water {Datum: Gläser à 250 ml}`, `sleep {Datum: h}`, `body [{date,waist,hip,…}]`, `plan {start,days:[[{s,id|r|empty,rest?}]],sig,custom?}`, `shop`, `myfoods`, `recipes [{id,n,items:[{n,k,p,unit,ml,a,cnt?,pn?}]}]`, `templates [{id,n,days}]`, `autoTpl`, `rz {at,ts,how,range{from,to},n,nw,log,comps,sync}`, `done {Datum: {at, mod?}}` (vollständig erfasste Tage), `copyAt` (zuletzt für Ringzeit kopiert), `offCache` (gefundene Online-Produkte), `syncAt`, `backupAt`/`backupSnooze` (Sicherungs-Erinnerung), `adj {k, at, chk, seen, log[{d,why,dk,k,obs,plan,tdee}], note}` (Ziel-Korrektur in kcal/Tag, −600…+500), `wseen {Schlüssel: Zeit}` (Ratgeber: `r-<artikel>` gelesen, `s<Jahr>h`/`s<Jahr>s` Saison-Hinweis erledigt, `x-wiegen` ausgeblendet); im Profil `goalAt` (seit wann das Ziel gilt), `pace` slow|mid|fast, `steps` (lt5|5to8|8to12|gt12, nur Hilfe zum Alltagsfaktor) und `seasonTips`; `myfoods[].ean` = selbst eingetragener Barcode. Neue Felder immer in `hydrate()` aufnehmen – es prüft Typen und Bereiche und lässt Unbekanntes weg (Security-Review 01.12.2026).
