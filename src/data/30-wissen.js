/* ============ Ratgeber: kurze Artikel „Was steckt hinter den Zahlen?“ (Deutsch und Englisch) ============
   Aufbau wie der Ratgeber in Ringzeit: je Artikel Titel, Unterzeile, kurze Abschnitte [Überschrift, Text], dazu
   „Für dich“-Kästen je Ernährungsweise, Glaube oder Unverträglichkeit (fd), ein Satz „Was heißt das für dich?“ (you)
   und Quellen (src: Schlüssel aus WSRC). Allgemeine Information, keine Ernährungs- oder ärztliche Beratung.
   Platzhalter im Text werden passend zum Profil gefüllt (32-ratgeber.js):
   {PROT} Eiweißquellen · {CARB} Kohlenhydrate rund ums Training · {SNACK} kleiner Snack vorher · {CALC} Kalzium · {O3} Omega-3 · {STOCK} Vorrat
   Abgestimmt mit Ringzeit: Schlaf (mind. 7 h, Jugendliche 8–10 h), Entlastungswoche, Ramadan-Modus (Training 60–90 Min.
   vor dem Fastenbrechen oder 1–2 Std. danach). Inhaltlich geprüft gegen die Quellen am Ende jedes Artikels. */
const WSRC = {
  mifflin: ["Mifflin et al. (1990), Am J Clin Nutr – Grundumsatz-Formel", ""],
  dgepal: ["DGE: Referenzwerte Energie, PAL-Werte", ""],
  levine: ["Levine (2004): Non-exercise activity thermogenesis (NEAT), Nutr Rev", "https://pubmed.ncbi.nlm.nih.gov/15387473/"],
  paluch: ["Paluch et al. (2022): Daily steps and all-cause mortality, Lancet Public Health", "https://pubmed.ncbi.nlm.nih.gov/35247352/"],
  tudor: ["Tudor-Locke & Bassett (2004): How many steps/day are enough?, Sports Med", ""],
  acsm: ["Thomas, Erdman & Burke (2016): Nutrition and Athletic Performance, ACSM/AND/DC", "https://pubmed.ncbi.nlm.nih.gov/26891166/"],
  morton: ["Morton et al. (2018): Protein und Krafttraining, Meta-Analyse, Br J Sports Med", "https://pubmed.ncbi.nlm.nih.gov/28698222/"],
  issnprot: ["Jäger et al. (2017): ISSN Position Stand Protein and Exercise", "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8"],
  reds: ["Mountjoy et al. (2023): IOC-Konsens zu REDs, Br J Sports Med", "https://bjsm.bmj.com/content/57/17/1073"],
  reale: ["Reale, Slater & Burke (2017): Acute-Weight-Loss Strategies for Combat Sports, IJSPP", "https://pubmed.ncbi.nlm.nih.gov/27347784/"],
  issncombat: ["ISSN Position Stand (2025): Nutrition and weight cut strategies for combat sports", "https://pubmed.ncbi.nlm.nih.gov/40059405/"],
  acsmweight: ["Burke et al. (2021): ACSM Expert Consensus Statement on Weight Loss in Weight-Category Sports", ""],
  glyco: ["Fernández-Elías et al. (2015): Muskelwasser und Glykogen, Eur J Appl Physiol", ""],
  creatine: ["Kreider et al. (2017): ISSN Position Stand Creatine", "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z"],
  caffeine: ["Guest et al. (2021): ISSN Position Stand Caffeine and Exercise Performance", "https://jissn.biomedcentral.com/articles/10.1186/s12970-020-00383-4"],
  koeln: ["Kölner Liste: Nahrungsergänzungsmittel mit minimiertem Dopingrisiko", "https://www.koelnerliste.com/"],
  bfr: ["BfR: Ausgewählte Fragen und Antworten zu Vitamin D", "https://www.bfr.bund.de/veroeffentlichung/ausgewaehlte-fragen-und-antworten-zu-vitamin-d/"],
  dgevegan: ["DGE-Position vegane Ernährung (2024)", "https://publications.pik-potsdam.de/pubman/item/item_29966_1/component/file_29967/DGE_Position_Vegan_2024_Langversion.pdf"],
  dgevitd: ["DGE: Referenzwert Vitamin D (20 µg ohne eigene Bildung)", ""],
  spiegel: ["Spiegel et al. (2004): Sleep curtailment, leptin, ghrelin and appetite, Ann Intern Med", "https://pubmed.ncbi.nlm.nih.gov/15583226/"],
  nedel: ["Nedeltcheva et al. (2010): Schlafmangel und Abnehmen, Ann Intern Med", ""],
  aasm: ["AASM: Empfehlungen zur Schlafdauer", ""],
  dgewater: ["DGE: Richtwert Wasserzufuhr (rund 1,5 l aus Getränken)", ""],
  parr: ["Parr et al. (2014): Alcohol and post-exercise protein synthesis, PLoS One", "https://pubmed.ncbi.nlm.nih.gov/24533082/"],
  tipton: ["Tipton (2015): Nutritional Support for Exercise-Induced Injuries, Sports Med", "https://pubmed.ncbi.nlm.nih.gov/26553492/"],
  iocfast: ["Maughan et al. (2012): Fasting and sports, IOC-Workshop, Br J Sports Med", ""],
  lichtman: ["Lichtman et al. (1992): Self-reported vs. actual caloric intake and exercise, N Engl J Med", "https://pubmed.ncbi.nlm.nih.gov/1454084/"],
  schoeller: ["Schoeller (1995): Limitations in the assessment of dietary energy intake by self-report, Metabolism", "https://pubmed.ncbi.nlm.nih.gov/7869932/"],
  shcherbina: ["Shcherbina et al. (2017): Accuracy of wrist-worn devices for energy expenditure, J Pers Med", "https://pubmed.ncbi.nlm.nih.gov/28538708/"],
  ringzeit: ["Ringzeit: Ratgeber „Schlaf und Erholung“, Ramadan-Modus", ""],
};
const WSRC_EN = { mifflin: "Mifflin et al. (1990), Am J Clin Nutr – resting energy equation", dgepal: "German Nutrition Society (DGE): energy reference values, PAL", morton: "Morton et al. (2018): protein and resistance training, meta-analysis, Br J Sports Med",
  reds: "Mountjoy et al. (2023): IOC consensus on REDs, Br J Sports Med", glyco: "Fernández-Elías et al. (2015): muscle water and glycogen, Eur J Appl Physiol", koeln: "Cologne List: supplements with minimised doping risk",
  bfr: "German Federal Institute for Risk Assessment (BfR): Q&A on vitamin D", dgevegan: "DGE position on vegan diets (2024)", dgevitd: "DGE: reference value vitamin D (20 µg without own synthesis)",
  nedel: "Nedeltcheva et al. (2010): sleep loss and dieting, Ann Intern Med", aasm: "AASM: sleep duration recommendations", dgewater: "DGE: guideline for water intake (about 1.5 l from drinks)",
  iocfast: "Maughan et al. (2012): Fasting and sports, IOC workshop, Br J Sports Med", ringzeit: "Ringzeit: guide “Sleep and recovery”, Ramadan mode" };

/* Gruppen im Ratgeber */
const WGRP = [["energie", "Energie & Bewegung", "Energy & activity"], ["training", "Essen & Training", "Food & training"], ["gewicht", "Gewicht & Wettkampf", "Weight & competition"], ["alltag", "Gesund durchs Jahr", "Healthy all year"]];

/* „Für dich“-Kästen: Überschrift je Bedingung (Bedingungen in 32-ratgeber.js, fdOn) */
const WFD = {
  vegan: ["Weil du vegan isst", "Because you eat vegan"], veg: ["Weil du vegetarisch isst", "Because you eat vegetarian"], pesc: ["Weil du pescetarisch isst", "Because you eat pescatarian"],
  paleo: ["Weil du Paleo isst", "Because you eat paleo"], primal: ["Weil du Primal isst", "Because you eat primal"], nofish: ["Weil du keinen Fisch verträgst", "Because you can't eat fish"],
  lactose: ["Bei Laktoseintoleranz", "With lactose intolerance"], dairy: ["Bei Milcheiweiß-Allergie", "With a milk protein allergy"], gluten: ["Bei Zöliakie oder Glutenunverträglichkeit", "With coeliac disease or gluten intolerance"],
  gel: ["Weil du auf Herkunft und Zutaten achtest", "Because you check sources and ingredients"], hindu: ["Weil du hinduistisch isst", "Because you eat Hindu-style"], ramadan: ["Im Ramadan", "During Ramadan"],
  kidney: ["Bei einer Nierenerkrankung", "With kidney disease"], young: ["Unter 18", "Under 18"],
};

const WISSEN = [
  {
    k: "bedarf", g: "energie",
    de: {
      t: "Wie dein Bedarf entsteht", sub: "Grundumsatz, Alltag, Training – und warum die Waage das letzte Wort hat",
      secs: [
        ["Der Grundumsatz", "Das ist, was dein Körper in völliger Ruhe verbraucht: für Atmung, Herz, Gehirn und Körperwärme. Ringwaage schätzt ihn mit der Mifflin-St-Jeor-Formel aus Gewicht, Größe, Alter und Geschlecht. Für die meisten passt das gut, einzelne Menschen liegen aber 10 % und mehr daneben."],
        ["Der Alltagsfaktor", "Den Grundumsatz nimmt Ringwaage mal einem Faktor für deinen Alltag: 1,4 für überwiegend sitzend, 1,6 für viel stehend oder unterwegs, 1,8 für körperlich schwer (Werte der DGE). Gemeint ist der ganze Tag ohne Sport, nicht nur der Job. Beispiel: Bürojob, aber Stehpausen, jeden Tag draußen mit den Kindern und rund 10.000 Schritte – das passt eher zu 1,6."],
        ["Training kommt getrennt dazu", "Den Verbrauch deiner Einheiten rechnet Ringwaage aus Ringzeit dazu: Dauer, Art und Anstrengung. Weil der Alltagsfaktor den Sport nicht enthält, zählt nichts doppelt."],
        ["Beim Abnehmen", "Dann zählt das Training nur zur Hälfte ins Tagesziel. Trainingsschätzungen liegen oft zu hoch – und wer sie ganz nachisst, nimmt häufig nicht ab."],
        ["Die Waage hat das letzte Wort", "Jede Formel ist eine Schätzung. Darum vergleicht Ringwaage jede Woche deinen 7-Tage-Schnitt mit dem geplanten Tempo und passt dein Tagesziel automatisch in kleinen Schritten an. Hast du 14 Tage am Stück vollständig erfasst, nimmt sie dafür deine eigenen Daten."],
      ],
      you: "Wähle beim Alltag den Wert für deinen ganzen Tag, wieg dich regelmäßig – den Rest gleicht Ringwaage über die Wochen selbst nach.",
    },
    en: {
      t: "How your energy needs are worked out", sub: "Resting energy, daily life, training – and why the scale has the final say",
      secs: [
        ["Resting energy", "This is what your body burns at complete rest: for breathing, heart, brain and body heat. Ringwaage estimates it with the Mifflin-St Jeor equation from weight, height, age and sex. It fits most people well, but some are off by 10 % or more."],
        ["The daily-life factor", "Ringwaage multiplies resting energy by a factor for your daily life: 1.4 for mostly sitting, 1.6 for a lot of standing or moving around, 1.8 for physically hard work (German Nutrition Society values). It means your whole day without sport, not just your job. Example: desk job, but standing breaks, outdoors with the kids every day and around 10,000 steps – that fits 1.6 better."],
        ["Training is added separately", "Ringwaage adds the energy of your sessions from Ringzeit: duration, type and effort. Because the daily-life factor leaves out sport, nothing is counted twice."],
        ["When losing weight", "Then only half of your training counts towards your daily target. Training estimates are often too high – and people who eat all of it back often don't lose weight."],
        ["The scale has the final say", "Every equation is an estimate. That's why Ringwaage compares your 7-day average with the planned pace every week and adjusts your daily target automatically in small steps. Once you've fully logged 14 days in a row, it uses your own data for that."],
      ],
      you: "Pick the daily-life value for your whole day and weigh yourself regularly – Ringwaage fine-tunes the rest over the weeks.",
    },
    src: ["mifflin", "dgepal"],
  },
  {
    k: "neat", g: "energie",
    de: {
      t: "NEAT – der unterschätzte Verbrauch", sub: "Warum Alltagsbewegung oft mehr ausmacht als das Training",
      secs: [
        ["Was NEAT ist", "NEAT ist die Energie für alles außer Schlafen, Essen und Sport: Gehen, Stehen, Treppen, Haushalt, Einkaufen, mit den Kindern spielen – sogar Zappeln."],
        ["Wie viel es ausmacht", "Zwischen Menschen gleicher Größe kann NEAT um mehrere hundert bis über tausend kcal am Tag auseinanderliegen. Das ist oft mehr, als ein Training verbraucht."],
        ["Die Falle beim Abnehmen", "Im Defizit sinkt NEAT oft unbemerkt: Du sitzt mehr, nimmst eher den Aufzug, bist abends müder. Das bremst den Fortschritt, obwohl du gleich viel isst und trainierst."],
        ["So hältst du NEAT hoch", "Stehpausen, etwa jede halbe Stunde, und Telefonate im Gehen. Treppe statt Aufzug, Wege und Einkäufe zu Fuß oder mit dem Rad. Ein Spaziergang nach dem Essen, aktiv mit den Kindern. Ein Schrittziel bringt meist mehr als Zusatz-Cardio – und kostet kaum Erholung."],
        ["Bezug zur App", "Bist du über den Tag viel auf den Beinen, wähle bei „Dein Alltag“ „Viel stehend oder unterwegs“ – auch wenn dein Job sitzend ist."],
      ],
      you: "Achte im Defizit bewusst auf Bewegung im Alltag. Das schützt deinen Fortschritt, ohne dass du mehr trainieren musst.",
    },
    en: {
      t: "NEAT – the underrated burn", sub: "Why everyday movement often matters more than training",
      secs: [
        ["What NEAT is", "NEAT is the energy for everything except sleeping, eating and sport: walking, standing, stairs, housework, shopping, playing with the kids – even fidgeting."],
        ["How much it matters", "Between people of the same size, NEAT can differ by several hundred to over a thousand kcal a day. That's often more than a training session burns."],
        ["The dieting trap", "In a deficit, NEAT often drops without you noticing: you sit more, take the lift, feel more tired in the evening. That slows progress even though you eat and train the same."],
        ["How to keep NEAT up", "Standing breaks, roughly every half hour, and phone calls on the move. Stairs instead of the lift, errands and shopping on foot or by bike. A walk after meals, being active with the kids. A step goal usually does more than extra cardio – and costs hardly any recovery."],
        ["Link to the app", "If you're on your feet a lot during the day, choose “Mostly standing or on the move” under “Your daily life” – even if your job is a desk job."],
      ],
      you: "In a deficit, pay attention to everyday movement. It protects your progress without having to train more.",
    },
    src: ["levine"],
  },
  {
    k: "schritte", g: "energie",
    de: {
      t: "Schritte pro Tag – was sie bewirken", sub: "Gesundheit, Verbrauch und Erholung in Zahlen",
      secs: [
        ["Gesundheit", "Eine Auswertung von 15 Studien mit rund 47.000 Erwachsenen zeigt: Das Sterberisiko sinkt mit mehr Schritten. Unter 60 Jahren flacht der Nutzen bei etwa 8.000–10.000 ab, ab 60 bei etwa 6.000–8.000. Schon der Weg von ganz wenig auf rund 6.000 bringt viel."],
        ["Verbrauch", "Grob 30–50 kcal je 1.000 Schritte, je nach Gewicht und Tempo. 10.000 Schritte sind also etwa 300–500 kcal – ein großer Hebel fürs Abnehmen, ohne zusätzliche Belastung für Gelenke und Erholung. Ringwaage zählt Schritte nicht extra: Sie stecken im Alltagsfaktor."],
        ["Zum Einordnen", "Unter 5.000 gilt als sitzend, 7.500–10.000 als aktiv, über 12.000 als sehr aktiv."],
        ["Erholung", "Lockeres Gehen fördert die Regeneration zwischen harten Einheiten. Es zählt nicht als zusätzliches hartes Training – auch nicht in einer Entlastungswoche aus Ringzeit."],
      ],
      you: "Liegst du unter 5.000 Schritten, lohnt sich jeder zusätzliche Spaziergang. Trag deine ungefähre Schrittzahl im Fragebogen ein – Ringwaage schlägt dir dann den passenden Alltagsfaktor vor.",
    },
    en: {
      t: "Steps per day – what they do", sub: "Health, energy and recovery in numbers",
      secs: [
        ["Health", "An analysis of 15 studies with around 47,000 adults shows: the risk of death falls with more steps. Under 60, the benefit levels off at about 8,000–10,000; from 60 at about 6,000–8,000. Going from very few to around 6,000 already brings a lot."],
        ["Energy", "Roughly 30–50 kcal per 1,000 steps, depending on weight and pace. So 10,000 steps are about 300–500 kcal – a big lever for losing weight without extra strain on joints and recovery. Ringwaage doesn't count steps separately: they're part of the daily-life factor."],
        ["For orientation", "Under 5,000 counts as sedentary, 7,500–10,000 as active, over 12,000 as very active."],
        ["Recovery", "Easy walking helps recovery between hard sessions. It doesn't count as extra hard training – not even in a Ringzeit deload week."],
      ],
      you: "If you're under 5,000 steps, every extra walk pays off. Enter your rough step count in the questionnaire – Ringwaage will then suggest the matching daily-life factor.",
    },
    src: ["paluch", "tudor"],
  },
  {
    k: "kalorien", g: "energie",
    de: {
      t: "Warum Kalorienzählen oft nicht klappt", sub: "Formel, Tagebuch, Training – drei ehrliche Fehlerquellen und was Ringwaage dagegen tut",
      secs: [
        ["Die Formel kennt dich nicht", "Grundumsatz-Formeln treffen viele gut, einzelne Menschen aber um 10–20 % daneben. Bei 2.500 kcal sind das 250–500 kcal am Tag – genug, um ein geplantes Defizit komplett zu schlucken."],
        ["Das Tagebuch ist zu niedrig", "Fast alle schreiben weniger auf, als sie essen – nicht aus Absicht, sondern weil Öl in der Pfanne, Soßen, Getränke, Probierhäppchen und Portionsgrößen untergehen. Selbst bei sorgfältigen Erwachsenen liegt der Fehler oft bei etwa 20 %. In einer bekannten Studie hatten Menschen, die trotz „unter 1.200 kcal“ nicht abnahmen, ganz normale Stoffwechsel – sie hatten im Schnitt fast die Hälfte ihres Essens nicht notiert und ihre Bewegung überschätzt."],
        ["Training wird überschätzt", "Sportuhren und Rechner liegen beim Verbrauch oft 25 % und mehr daneben, meist zu hoch. Wer den „verdienten“ Verbrauch komplett nachisst, landet schnell beim Halten statt beim Abnehmen."],
        ["Der Körper spart mit", "Im Defizit sinkt der Verbrauch: Du wiegst weniger, bewegst dich unbewusst weniger, und der Körper arbeitet sparsamer. Was am Anfang funktioniert, reicht nach einigen Wochen oft nicht mehr."],
        ["Was Ringwaage deshalb tut", "Beim Abnehmen zählt das Training nur zur Hälfte. Jede Woche vergleicht Ringwaage deinen echten 7-Tage-Schnitt mit dem geplanten Tempo und passt das Ziel automatisch an – das funktioniert auch dann, wenn dein Tagebuch nicht perfekt ist, weil am Ende die Waage zählt. Grenzen: nie unter deinen Grundumsatz, höchstens 150 kcal alle zwei Wochen."],
      ],
      you: "Zähl so gut es geht, wieg dich mehrmals pro Woche und vertrau dem Schnitt. Die Zahl im Tagesziel ist ein Startwert, den Ringwaage mit dir zusammen einstellt.",
    },
    en: {
      t: "Why calorie counting often fails", sub: "Formula, food diary, training – three honest sources of error and what Ringwaage does about them",
      secs: [
        ["The formula doesn't know you", "Resting-energy equations fit many people well, but are off by 10–20 % for some. At 2,500 kcal that's 250–500 kcal a day – enough to swallow a planned deficit completely."],
        ["The diary is too low", "Almost everyone records less than they eat – not on purpose, but because oil in the pan, sauces, drinks, tasting bites and portion sizes slip through. Even among careful adults the error is often around 20 %. In a well-known study, people who didn't lose weight despite “under 1,200 kcal” had perfectly normal metabolisms – on average they had left almost half of their food unrecorded and overestimated their activity."],
        ["Training is overestimated", "Sports watches and calculators are often off by 25 % or more, usually too high. If you eat all of the “earned” calories back, you quickly end up maintaining instead of losing."],
        ["Your body saves too", "In a deficit your energy use drops: you weigh less, move less without noticing, and the body runs more economically. What works at first is often no longer enough after a few weeks."],
        ["What Ringwaage does about it", "When you want to lose weight, training only counts half. Every week Ringwaage compares your real 7-day average with the planned pace and adjusts your target automatically – this works even if your diary isn't perfect, because in the end the scale decides. Limits: never below your resting energy, at most 150 kcal every two weeks."],
      ],
      you: "Log as well as you can, weigh yourself several times a week and trust the average. The number in your daily target is a starting value that Ringwaage tunes together with you.",
    },
    src: ["lichtman", "schoeller", "shcherbina", "mifflin"],
  },
  {
    k: "rund", g: "training",
    de: {
      t: "Essen rund ums Training", sub: "Vorher, nachher, abends im Verein – und wann nüchtern okay ist",
      secs: [
        ["Vorher", "2–4 Stunden vorher eine normale Mahlzeit mit Kohlenhydraten, etwas Eiweiß und wenig Fett und Ballaststoffen – das liegt nicht schwer im Magen. Ist es länger her, hilft 30–60 Minuten vorher ein kleiner Snack, z. B. {SNACK}."],
        ["Abends im Verein", "Training um 18 oder 19 Uhr: mittags normal essen, gegen 16 Uhr einen Snack. Danach ruhig noch richtig essen, mit Eiweiß und Kohlenhydraten. Spätes Essen macht nicht dick – fürs Gewicht zählt, was du über den ganzen Tag isst."],
        ["Danach", "Eiweiß und Kohlenhydrate helfen beim Auffüllen und Reparieren. Besonders wichtig, wenn du zweimal am Tag oder am nächsten Morgen wieder trainierst. Gute Bausteine: {PROT}, dazu {CARB}."],
        ["Nüchtern trainieren", "Für lockere Einheiten am Morgen – Technik, Mobility, ein ruhiger Lauf – geht das. Für Sparring, Intervalle und Pratzen eher nicht: Schnelligkeit und Qualität leiden, das Verletzungsrisiko steigt. Unter 18 und in einem großen Defizit besser gar nicht nüchtern trainieren."],
      ],
      you: "Plane die Kohlenhydrate dorthin, wo die harten Einheiten sind, und iss nach dem Training eine richtige Mahlzeit – auch spät am Abend.",
    },
    en: {
      t: "Eating around training", sub: "Before, after, evening club sessions – and when fasted is fine",
      secs: [
        ["Before", "2–4 hours before, a normal meal with carbs, some protein and little fat and fibre – it won't sit heavy. If it's been longer, a small snack 30–60 minutes before helps, e.g. {SNACK}."],
        ["Evening club training", "Training at 6 or 7 pm: eat normally at lunch, have a snack around 4 pm. Afterwards it's fine to eat a proper meal with protein and carbs. Eating late doesn't make you fat – for your weight, what counts is what you eat over the whole day."],
        ["After", "Protein and carbs help you refuel and repair. Especially important if you train twice a day or again the next morning. Good building blocks: {PROT}, plus {CARB}."],
        ["Training fasted", "For easy morning sessions – technique, mobility, a calm run – that's fine. For sparring, intervals and pad work rather not: speed and quality suffer and the risk of injury rises. Under 18 and in a big deficit, better not to train fasted at all."],
      ],
      you: "Put your carbs where the hard sessions are, and eat a proper meal after training – even late in the evening.",
    },
    fd: {
      paleo: ["Paleo wird schnell unbeabsichtigt Low Carb. Plane vor und nach harten Einheiten gezielt Kartoffeln, Süßkartoffeln, Bananen, Datteln oder anderes Obst ein.", "Paleo easily turns low-carb by accident. Plan potatoes, sweet potatoes, bananas, dates or other fruit before and after hard sessions."],
      primal: ["Primal wird schnell unbeabsichtigt Low Carb. Plane vor und nach harten Einheiten gezielt Kartoffeln, Süßkartoffeln, Bananen oder Datteln ein; Joghurt oder Quark liefern danach das Eiweiß.", "Primal easily turns low-carb by accident. Plan potatoes, sweet potatoes, bananas or dates before and after hard sessions; yoghurt or quark provide the protein afterwards."],
      gluten: ["Vor dem Training gut verträglich: Reis, Kartoffeln, Hirse, Bananen. Haferflocken nur mit dem Zeichen „glutenfrei“.", "Easy before training: rice, potatoes, millet, bananas. Oats only when labelled “gluten-free”."],
      vegan: ["Nach dem Training Eiweißquellen kombinieren, z. B. Hülsenfrüchte mit Getreide – so kommen alle Bausteine zusammen.", "After training, combine protein sources, e.g. legumes with grains – that way you get all the building blocks."],
      ramadan: ["Wann du im Ramadan trainierst und isst, steht im Artikel „Fasten und Ramadan“.", "When to train and eat during Ramadan is covered in the article “Fasting and Ramadan”."],
    },
    src: ["acsm"],
  },
  {
    k: "eiweiss", g: "training",
    de: {
      t: "Eiweiß – wie viel und woher", sub: "1,6–2,2 g pro kg, verteilt, ohne Pulverzwang",
      secs: [
        ["Wie viel", "Für Kraftsportler und Kampfsportler gelten 1,6–2,2 g Eiweiß pro kg Körpergewicht als gut belegt. Über etwa 1,6 g bringt mehr im Schnitt nur noch wenig dazu. Im Defizit hilft das obere Ende, Muskeln zu halten."],
        ["Gut verteilt", "Am besten auf 3–4 Mahlzeiten mit je etwa 20–40 g. Eine eiweißreiche Mahlzeit nach dem Training ist sinnvoll, ein festes „Zeitfenster“ gibt es aber nicht."],
        ["Woher", "Für dich passen zum Beispiel: {PROT}. Pulver ist bequem, aber kein Muss – wer genug isst, braucht keins."],
        ["Zu viel?", "Für Gesunde ist 2,2 g pro kg unbedenklich. Mehr verdrängt vor allem Kohlenhydrate, die du fürs Training brauchst."],
      ],
      you: "Schau, ob jede Hauptmahlzeit eine Eiweißquelle hat. Dann liegst du meist schon im Ziel, das Ringwaage dir anzeigt.",
    },
    en: {
      t: "Protein – how much and from where", sub: "1.6–2.2 g per kg, spread out, no powder needed",
      secs: [
        ["How much", "For strength and combat athletes, 1.6–2.2 g of protein per kg of body weight is well supported. Above about 1.6 g, more adds little on average. In a deficit, the upper end helps keep muscle."],
        ["Spread it out", "Ideally over 3–4 meals with about 20–40 g each. A protein-rich meal after training makes sense, but there's no fixed “window”."],
        ["From where", "Good options for you: {PROT}. Powder is convenient but not a must – if you eat enough, you don't need it."],
        ["Too much?", "For healthy people 2.2 g per kg is safe. More mainly crowds out carbs you need for training."],
      ],
      you: "Check that every main meal has a protein source. Then you're usually already within the target Ringwaage shows you.",
    },
    fd: {
      vegan: ["Kombiniere mehrere Quellen mit Getreide, z. B. {PROT} – so ergänzen sie sich. Setz den Bedarf eher am oberen Ende an (um 2 g pro kg), weil pflanzliches Eiweiß etwas schlechter verwertet wird.", "Combine several sources with grains, e.g. {PROT} – that way they complement each other. Aim for the upper end (around 2 g per kg), as plant protein is used slightly less efficiently."],
      veg: ["Ohne Fleisch und Fisch kommst du gut hin, wenn jede Mahlzeit eine Quelle hat: {PROT}.", "Without meat and fish you will do fine if every meal has a source: {PROT}."],
      paleo: ["Eiweiß ist bei Paleo leicht zu decken: {PROT}. Nüsse liefern aber viel Fett und eher wenig Eiweiß.", "Protein is easy to cover with paleo: {PROT}. Nuts, though, provide lots of fat and fairly little protein."],
      primal: ["Bei Primal liefern auch Milchprodukte viel Eiweiß – praktisch für Frühstück und Snacks. Deine Quellen: {PROT}.", "With primal, dairy also provides lots of protein – handy for breakfast and snacks. Your sources: {PROT}."],
      hindu: ["Gute Quellen ohne Rind: {PROT}.", "Good sources without beef: {PROT}."],
      kidney: ["Ringwaage zeigt dir kein Eiweißziel. Wie viel Eiweiß für dich richtig ist, besprich bitte mit deiner Ärztin oder deinem Arzt.", "Ringwaage shows you no protein target. Please discuss with your doctor how much protein is right for you."],
    },
    src: ["morton", "issnprot"],
  },
  {
    k: "abnehmen", g: "training",
    de: {
      t: "Abnehmen ohne Leistungseinbruch", sub: "Tempo, Warnzeichen und wann du das Defizit kleiner machst",
      secs: [
        ["Das richtige Tempo", "Etwa 0,5–1 % des Körpergewichts pro Woche, bei 75 kg also rund 0,4–0,75 kg. Langsamer schützt Kraft und Schnelligkeit besser. Ringwaage bietet „sanft“ (0,25 kg), „moderat“ (0,5 kg) und „zügig“ (knapp 1 % pro Woche) an. Zügig klappt gut für einige Wochen, vor Turnieren und in harten Phasen lieber moderat."],
        ["So bleibt die Leistung", "Viel Eiweiß, Kohlenhydrate rund um die harten Einheiten, das Defizit eher an ruhigen Tagen. Schlaf zählt mit: Wer wenig schläft, verliert beim Abnehmen mehr Muskeln."],
        ["Warnzeichen", "Dauernd müde, schlechter Schlaf, die Leistung bricht ein, du wirst oft krank, bist gereizt oder frierst ständig. Einzelne schlechte Tage sind normal – mehrere Zeichen über eine Woche nicht."],
        ["Wenn es nicht klappt", "Sinkt dein Schnitt über 3 Wochen langsamer als geplant, senkt Ringwaage dein Tagesziel automatisch um 100–150 kcal – nie unter deinen Grundumsatz. Lagst du laut Tagebuch deutlich darüber, bleibt das Ziel, und du siehst einen Hinweis. Ehrlich bleiben hilft: Öl, Soßen, Getränke und Snacks zwischendurch werden am häufigsten vergessen."],
        ["Wann du das Defizit kleiner machst", "Treffen mehrere Warnzeichen zu, geh für 1–2 Wochen auf „Halten“. Das kostet kaum Fortschritt und bringt die Leistung zurück. Eine Entlastungswoche in Ringzeit ist ein guter Zeitpunkt, um das Tempo zu prüfen."],
      ],
      you: "Lieber langsam und stark als schnell und leer. Wenn du mehr als 1 % pro Woche verlierst, warnt dich Ringwaage auf „Heute“.",
    },
    en: {
      t: "Losing weight without losing performance", sub: "Pace, warning signs and when to shrink the deficit",
      secs: [
        ["The right pace", "About 0.5–1 % of body weight per week, so around 0.4–0.75 kg at 75 kg. Slower protects strength and speed better. Ringwaage offers “gentle” (0.25 kg), “moderate” (0.5 kg) and “brisk” (just under 1 % a week). Brisk works well for a few weeks; before tournaments and in hard phases, moderate is better."],
        ["Keeping performance", "Plenty of protein, carbs around the hard sessions, the deficit rather on quiet days. Sleep counts too: people who sleep little lose more muscle while dieting."],
        ["Warning signs", "Constantly tired, poor sleep, performance drops, often ill, irritable or always cold. Single bad days are normal – several signs over a week are not."],
        ["When it isn't working", "If your average drops more slowly than planned over 3 weeks, Ringwaage automatically lowers your daily target by 100–150 kcal – never below your resting energy. If your diary shows you were clearly above target, the target stays and you'll see a note. Being honest helps: oil, sauces, drinks and snacks in between are forgotten most often."],
        ["When to shrink the deficit", "If several warning signs apply, switch to “Maintain” for 1–2 weeks. It costs hardly any progress and brings performance back. A Ringzeit deload week is a good time to check the pace."],
      ],
      you: "Better slow and strong than fast and empty. If you lose more than 1 % a week, Ringwaage warns you on “Today”.",
    },
    fd: {
      young: ["Unter 18 bietet Ringwaage kein Abnehmen an. Im Wachstum braucht dein Körper genug Energie – sprich mit Trainer und Eltern, wenn es um Gewicht geht.", "Under 18, Ringwaage offers no weight loss. While growing, your body needs enough energy – talk to your coach and parents about weight."],
    },
    src: ["acsm", "nedel", "reds"],
  },
  {
    k: "ergaenzung", g: "training",
    de: {
      t: "Nahrungsergänzung mit Augenmaß", sub: "Was belegt ist, was du dir sparen kannst – und worauf Wettkämpfer achten",
      secs: [
        ["Gut belegt", "Kreatin: 3–5 g täglich, eine Ladephase ist nicht nötig. Es bindet 1–2 kg Wasser im Muskel – wichtig, wenn du zur Gewichtsklasse musst; das planst du mit deinem Trainer. Koffein: etwa 3 mg pro kg rund eine Stunde vor dem Training wirkt bei vielen. Bei Abendtraining lieber weglassen, sonst leidet der Schlaf. Vitamin D im Winter: siehe „Ergänzen je Jahreszeit“."],
        ["Fragwürdig oder unnötig", "Fatburner, BCAA bei ausreichend Eiweiß und Detox-Produkte. Sie kosten Geld und bringen kaum etwas – manche Fatburner sind sogar riskant."],
        ["Für Wettkämpfer", "Nahrungsergänzungsmittel können mit Dopingsubstanzen verunreinigt sein. Achte auf Produkte aus der Kölner Liste – eine Garantie ist auch das nicht, aber das Risiko ist deutlich kleiner."],
        ["Erst das Essen", "Ergänzungen schließen Lücken, sie ersetzen kein gutes Essen. Eisen oder hoch dosierte Vitamine nur nach Blutwert und ärztlicher Rücksprache."],
      ],
      you: "Wenn überhaupt: Kreatin und im Winter Vitamin D. Alles andere erst, wenn eine echte Lücke da ist.",
    },
    en: {
      t: "Supplements with a sense of proportion", sub: "What's proven, what you can skip – and what competitors need to know",
      secs: [
        ["Well proven", "Creatine: 3–5 g daily, no loading phase needed. It binds 1–2 kg of water in the muscle – important if you have to make weight; plan that with your coach. Caffeine: about 3 mg per kg roughly an hour before training works for many. Skip it for evening sessions, or your sleep suffers. Vitamin D in winter: see “Supplements by season”."],
        ["Questionable or unnecessary", "Fat burners, BCAAs if you get enough protein, and detox products. They cost money and do little – some fat burners are even risky."],
        ["For competitors", "Supplements can be contaminated with doping substances. Look for products on the Cologne List – that's no guarantee either, but the risk is much lower."],
        ["Food first", "Supplements close gaps, they don't replace good food. Iron or high-dose vitamins only after a blood test and medical advice."],
      ],
      you: "If anything: creatine, and vitamin D in winter. Everything else only once there's a real gap.",
    },
    fd: {
      vegan: ["Vitamin B12 immer ergänzen – das gilt ohne Ausnahme. Omega-3 aus Algenöl ist eine Überlegung wert. Kapseln oft aus Gelatine: auf „vegan“ achten.", "Always supplement vitamin B12 – no exceptions. Omega-3 from algae oil is worth considering. Capsules are often gelatine: look for “vegan”."],
      gel: ["Kapseln, Gummibärchen und Proteinriegel enthalten oft Gelatine. Es gibt pflanzliche oder zertifizierte Alternativen – ein Blick auf die Zutaten lohnt sich.", "Capsules, gummies and protein bars often contain gelatine. There are plant-based or certified alternatives – it pays to check the ingredients."],
      paleo: ["Whey und Casein passen nicht zu Paleo. Alternativen sind Ei-, Rinder- oder Fleischprotein – wer genug isst, braucht keins. Kreatin passt. Paleo-Riegel enthalten oft viel Zucker aus Datteln und Honig.", "Whey and casein don't fit paleo. Alternatives are egg, beef or meat protein – if you eat enough you don't need any. Creatine fits. Paleo bars often contain lots of sugar from dates and honey."],
      primal: ["Whey und Casein passen zu Primal, Kreatin auch. Paleo- und Primal-Riegel enthalten oft viel Zucker aus Datteln und Honig – Etiketten lesen.", "Whey and casein fit primal, so does creatine. Paleo and primal bars often contain lots of sugar from dates and honey – read the labels."],
      young: ["Unter 18 brauchst du keine Ergänzungen zur Leistung, auch kein Koffein. Ausnahme: was die Ärztin empfiehlt, z. B. Vitamin D.", "Under 18 you don't need performance supplements, not even caffeine. Exception: what your doctor recommends, e.g. vitamin D."],
    },
    src: ["creatine", "caffeine", "koeln"],
  },
  {
    k: "paleo", g: "training",
    de: {
      t: "Paleo und Primal im Kampfsport", sub: "Kohlenhydrate, Kalzium, Jod – und was die Waage am Anfang macht",
      secs: [
        ["Eiweiß ist leicht", "Paleo: Fleisch, Geflügel, Fisch, Eier, Nüsse. Primal zusätzlich Joghurt, Quark und Käse. Dein Eiweißziel erreichst du damit meist ohne Mühe."],
        ["Kohlenhydrate – der größte Stolperstein", "Paleo und Primal werden oft unbeabsichtigt Low Carb. Harte Einheiten wie Sparring, Intervalle und Pratzen leben aber von Kohlenhydraten. Plane vor und nach dem Training gezielt Kartoffeln, Süßkartoffeln, Bananen, Datteln und Obst ein. Warnzeichen: Die Leistung bricht in Runde 2–3 ein, die Beine sind schwer, die Erholung dauert länger."],
        ["Die Waage am Anfang", "Beim Umstieg fallen in den ersten Tagen oft 1–3 kg. Das ist überwiegend Wasser, weil die Glykogenspeicher sinken – kein Fett. Beim Auffüllen kommt es genauso schnell zurück. Deute das weder als Erfolg noch als Rückschlag. Ein Umstieg kurz vor dem Wettkampf ist riskant."],
        ["Nährstoffe im Blick", "Jod: Wer nur Meersalz oder Steinsalz nimmt, bekommt wenig Jod – besser Jodsalz oder regelmäßig Seefisch. Ballaststoffe: ohne Getreide und Hülsenfrüchte über reichlich Gemüse, Obst, Nüsse und Samen. Omega-3, B12, Eisen und Zink sind durch Fisch und Fleisch meist gut gedeckt."],
        ["Energiedichte", "Nüsse, Öle und fettes Fleisch bringen schnell viele Kalorien. Beim Abnehmen die Portionen im Blick behalten – beim Zunehmen ist das praktisch."],
        ["Einordnung", "Es gibt keine gesicherten Belege, dass Paleo oder Primal für die Leistung im Kampfsport besser ist als eine andere ausgewogene Ernährung. Wer damit gut zurechtkommt, kann es gut umsetzen, wenn Kohlenhydrate, Kalzium und Jod stimmen."],
      ],
      you: "Zähl bei Paleo oder Primal nicht nur Eiweiß, sondern achte vor allem auf die Kohlenhydrate rund um die harten Einheiten.",
    },
    en: {
      t: "Paleo and primal in combat sports", sub: "Carbs, calcium, iodine – and what the scale does at first",
      secs: [
        ["Protein is easy", "Paleo: meat, poultry, fish, eggs, nuts. Primal also yoghurt, quark and cheese. You usually reach your protein target without effort."],
        ["Carbs – the biggest pitfall", "Paleo and primal often turn low-carb by accident. Yet hard sessions like sparring, intervals and pad work run on carbs. Plan potatoes, sweet potatoes, bananas, dates and fruit before and after training. Warning signs: performance drops in rounds 2–3, heavy legs, slower recovery."],
        ["The scale at first", "When switching, you often drop 1–3 kg in the first days. That's mostly water, because glycogen stores fall – not fat. When you refill, it comes back just as fast. Don't read it as success or setback. Switching shortly before a competition is risky."],
        ["Nutrients to watch", "Iodine: using only sea salt or rock salt gives little iodine – better iodised salt or sea fish regularly. Fibre: without grains and legumes, from plenty of vegetables, fruit, nuts and seeds. Omega-3, B12, iron and zinc are usually well covered by fish and meat."],
        ["Energy density", "Nuts, oils and fatty meat add up to lots of calories quickly. When losing weight, watch the portions – when gaining, it's handy."],
        ["Perspective", "There's no solid evidence that paleo or primal is better for combat-sport performance than any other balanced diet. If it suits you, you can do it well as long as carbs, calcium and iodine are right."],
      ],
      you: "With paleo or primal, don't just count protein – above all, watch the carbs around your hard sessions.",
    },
    fd: {
      paleo: ["Ohne Milch braucht Kalzium Aufmerksamkeit. Gute Quellen: {CALC}.", "Without dairy, calcium needs attention. Good sources: {CALC}."],
      primal: ["Mit Milchprodukten ist Kalzium meist gut gedeckt. Vollfett und fermentiert (Joghurt, Käse) passt gut zu Primal.", "With dairy, calcium is usually well covered. Full-fat and fermented (yoghurt, cheese) suits primal well."],
    },
    src: ["glyco", "acsm"],
  },
  {
    k: "wiegen", g: "gewicht",
    de: {
      t: "Richtig wiegen, Schwankungen verstehen", sub: "Warum ein Tag nichts sagt und der Schnitt viel",
      secs: [
        ["So wiegst du vergleichbar", "Morgens, nach der Toilette, vor dem Essen und Trinken, mit derselben Waage und wenig oder ohne Kleidung. Täglich oder mehrmals pro Woche – mehr Werte machen den Schnitt ruhiger."],
        ["Warum das Gewicht springt", "1–2 kg von Tag zu Tag sind normal. Gründe: Wasser, Salz, Kohlenhydrate (jedes Gramm Speicherzucker bindet etwa 3 g Wasser), ein spätes Essen, hartes Training, Verdauung und bei Frauen der Zyklus."],
        ["Warum Ringwaage den 7-Tage-Schnitt zeigt", "Der Schnitt glättet diese Sprünge und zeigt die echte Richtung. Die wöchentliche Änderung rechnet Ringwaage aus den letzten drei Wochen."],
        ["Nach dem Training leichter?", "Was nach dem Training fehlt, ist Schweiß – nach dem Trinken ist es wieder da. Fett verlierst du über Wochen, nicht in einer Einheit."],
      ],
      you: "Wieg dich immer unter gleichen Bedingungen und schau auf den Schnitt. Ein einzelner Tag ist kein Grund zur Freude oder zum Ärger.",
    },
    en: {
      t: "Weighing right, understanding swings", sub: "Why one day says nothing and the average says a lot",
      secs: [
        ["Weigh comparably", "In the morning, after the toilet, before eating and drinking, on the same scale, in little or no clothing. Daily or several times a week – more values make the average steadier."],
        ["Why weight jumps", "1–2 kg from day to day is normal. Reasons: water, salt, carbs (each gram of stored sugar binds about 3 g of water), a late meal, hard training, digestion and, for women, the cycle."],
        ["Why Ringwaage shows the 7-day average", "The average smooths these jumps and shows the real direction. Ringwaage calculates the weekly change from the last three weeks."],
        ["Lighter after training?", "What's missing after training is sweat – it's back once you drink. You lose fat over weeks, not in one session."],
      ],
      you: "Always weigh under the same conditions and look at the average. A single day is no reason to celebrate or be annoyed.",
    },
    fd: {
      paleo: ["Beim Umstieg auf Paleo fallen anfangs oft 1–3 kg Wasser, weil die Glykogenspeicher sinken. Das ist kein Fett – und kommt beim Auffüllen zurück.", "When switching to paleo, you often lose 1–3 kg of water at first, because glycogen stores fall. That's not fat – and it comes back when you refill."],
      primal: ["Beim Umstieg auf Primal fallen anfangs oft 1–3 kg Wasser, weil die Glykogenspeicher sinken. Das ist kein Fett – und kommt beim Auffüllen zurück.", "When switching to primal, you often lose 1–3 kg of water at first, because glycogen stores fall. That's not fat – and it comes back when you refill."],
    },
    src: ["glyco"],
  },
  {
    k: "turnier", g: "gewicht",
    de: {
      t: "Gewichtsklasse und Turnier", sub: "Was sicher ist, was gefährlich – und wie du nach dem Wiegen auffüllst",
      secs: [
        ["Früh planen", "Wochen statt Tage: Wer zur Klasse abnehmen muss, plant das mit dem Trainer, sobald das Turnier feststeht. Mehr als 1 % pro Woche kostet Kraft – ab da meldet sich Ringwaage. Je näher du in der Turnierwoche schon am Limit liegst, desto weniger musst du kurzfristig machen."],
        ["Gefährlich", "Extremes Entwässern, Sauna, Schwitzanzug, Ausspucken, Hungern sowie Abführ- und Entwässerungsmittel. Austrocknen senkt Kraft, Ausdauer und Reaktion, erhöht das Risiko für Kreislaufprobleme und Verletzungen – auch am Kopf. Entwässerungsmittel stehen zudem auf der Dopingliste."],
        ["Nach dem Wiegen", "Schluckweise trinken, gern mit etwas Salz oder einem Elektrolytgetränk. Dazu leicht verdauliche Kohlenhydrate wie {SNACK}. Nur Bekanntes essen, nichts Neues am Turniertag. Wie viel geht, hängt von der Zeit bis zum ersten Kampf ab."],
        ["Zwischen den Kämpfen", "Kleine Snacks und schluckweise trinken, warm halten. Große, fettige Mahlzeiten liegen schwer."],
        ["Wer hilft", "Trainer, Ärztin oder Arzt und eine Ernährungsfachkraft mit Erfahrung im Kampfsport. Unter 18 gilt: kein Gewichtmachen – die Klasse richtet sich nach deinem normalen Gewicht."],
      ],
      you: "Starte früh, bleib unter 1 % pro Woche und verzichte auf Entwässern. Ringwaage zeigt dir auf „Heute“, wie viel bis zum Limit fehlt.",
    },
    en: {
      t: "Weight class and tournament", sub: "What's safe, what's dangerous – and how to refuel after weigh-in",
      secs: [
        ["Plan early", "Weeks, not days: if you have to lose weight for your class, plan it with your coach as soon as the tournament is fixed. More than 1 % per week costs strength – Ringwaage flags it from there. The closer you already are to the limit in tournament week, the less you need to do at short notice."],
        ["Dangerous", "Extreme dehydration, sauna, sweat suits, spitting, starving, laxatives and diuretics. Drying out lowers strength, endurance and reaction, and raises the risk of circulation problems and injuries – including to the head. Diuretics are also on the doping list."],
        ["After weigh-in", "Drink in sips, ideally with a little salt or an electrolyte drink. Add easily digestible carbs such as {SNACK}. Only eat familiar foods, nothing new on tournament day. How much you can take depends on the time until your first fight."],
        ["Between fights", "Small snacks and sips of fluid, keep warm. Big, fatty meals sit heavy."],
        ["Who helps", "Your coach, a doctor and a dietitian with combat-sport experience. Under 18: no weight cutting – your class follows your normal weight."],
      ],
      you: "Start early, stay under 1 % per week and don't dehydrate. On “Today”, Ringwaage shows you how far you are from the limit.",
    },
    fd: {
      paleo: ["Wechsle nicht kurz vor dem Turnier zu Paleo: Die ersten Kilos sind Wasser und kommen beim Auffüllen zurück. Nach dem Wiegen helfen Bananen, Datteln, Kartoffeln oder Süßkartoffeln.", "Don't switch to paleo shortly before a tournament: the first kilos are water and come back when you refuel. After weigh-in, bananas, dates, potatoes or sweet potatoes help."],
      primal: ["Wechsle nicht kurz vor dem Turnier zu Primal: Die ersten Kilos sind Wasser und kommen beim Auffüllen zurück. Nach dem Wiegen helfen Bananen, Datteln, Kartoffeln oder Süßkartoffeln.", "Don't switch to primal shortly before a tournament: the first kilos are water and come back when you refuel. After weigh-in, bananas, dates, potatoes or sweet potatoes help."],
      ramadan: ["Fällt ein Turnier in den Ramadan, sprich früh mit Trainer und Gemeinde. Gewichtmachen und Fasten zusammen ist besonders belastend.", "If a tournament falls in Ramadan, talk to your coach and community early. Making weight and fasting together is especially demanding."],
    },
    src: ["reale", "issncombat", "acsmweight"],
  },
  {
    k: "reds", g: "gewicht",
    de: {
      t: "Zu wenig Energie im Sport (RED-S)", sub: "Wenn der Körper auf Sparflamme schaltet",
      secs: [
        ["Was dahintersteckt", "Bleibt nach dem Training zu wenig Energie für den Körper übrig, schaltet er Funktionen herunter. Das heißt „relatives Energiedefizit im Sport“ (RED-S). Es trifft nicht nur sehr dünne Menschen – auch Normalgewichtige, oft ungewollt bei viel Training und wenig Appetit."],
        ["Die Folgen", "Weniger Leistung, mehr Verletzungen bis zu Ermüdungsbrüchen, schwächere Knochen, gestörte Hormone (der Zyklus bleibt aus, Testosteron sinkt), häufige Infekte, schlechte Stimmung."],
        ["Warnzeichen", "Die Periode bleibt aus oder wird unregelmäßig – das ist im Sport nie „normal“. Dazu: oft krank, ständig müde oder kalt, Leistung stagniert trotz Training, das Gewicht sinkt ungewollt, die Gedanken kreisen ums Essen."],
        ["Wann zum Arzt", "Bei einer ausbleibenden Periode über drei Monate, einem Ermüdungsbruch oder wenn mehrere Zeichen zusammenkommen – am besten zu einer Sportmedizinerin oder einem Sportmediziner."],
        ["Was Ringwaage tut", "Ringwaage zeigt nie weniger als deinen Grundumsatz an und warnt, wenn du schneller als 1 % pro Woche abnimmst. Wenn Essen und Gewicht dich stark beschäftigen, sprich mit Ärztin, Arzt oder einer Beratungsstelle für Essstörungen."],
      ],
      you: "Iss an Trainingstagen eher mehr und nimm Warnzeichen ernst – früh erkannt lässt sich RED-S gut behandeln.",
    },
    en: {
      t: "Too little energy in sport (RED-S)", sub: "When your body switches to power-saving mode",
      secs: [
        ["What's behind it", "If too little energy is left for the body after training, it turns functions down. This is called “relative energy deficiency in sport” (RED-S). It doesn't only affect very thin people – normal-weight athletes too, often unintentionally with lots of training and little appetite."],
        ["The consequences", "Lower performance, more injuries up to stress fractures, weaker bones, disturbed hormones (periods stop, testosterone drops), frequent infections, low mood."],
        ["Warning signs", "Periods stop or become irregular – that's never “normal” in sport. Also: often ill, constantly tired or cold, performance stalls despite training, weight drops unintentionally, thoughts revolve around food."],
        ["When to see a doctor", "If your period has been missing for over three months, after a stress fracture, or when several signs come together – ideally a sports medicine doctor."],
        ["What Ringwaage does", "Ringwaage never shows less than your resting energy and warns you if you lose more than 1 % a week. If food and weight weigh heavily on your mind, talk to a doctor or an eating-disorder counselling service."],
      ],
      you: "Eat rather more on training days and take warning signs seriously – caught early, RED-S responds well to treatment.",
    },
    fd: {
      young: ["Gerade im Wachstum braucht dein Körper genug Energie. Sprich mit Eltern, Trainer oder Ärztin, wenn dir Warnzeichen auffallen.", "Especially while you're growing, your body needs enough energy. Talk to your parents, coach or doctor if you notice warning signs."],
    },
    src: ["reds"],
  },
  {
    k: "saison", g: "alltag",
    de: {
      t: "Ergänzen je Jahreszeit", sub: "Vitamin D im Winter, Sonne und Hitze im Sommer",
      secs: [
        ["Herbst und Winter (Oktober bis März)", "In Deutschland reicht die Sonne in dieser Zeit nicht, damit der Körper selbst Vitamin D bildet. Der DGE-Schätzwert ohne eigene Bildung ist 20 µg (800 IE) pro Tag. Eine Ergänzung ist vor allem sinnvoll bei wenig Zeit draußen, dunkler Haut oder bedeckender Kleidung. Präparate bis etwa 20 µg täglich, keine hoch dosierten Einmalgaben ohne ärztliche Rücksprache. Wer unsicher ist, lässt den Wert beim Arzt messen."],
        ["Erkältungszeit", "Genug Energie und Eiweiß, Schlaf, Obst und Gemüse helfen mehr als jedes Mittel. Zink oder Vitamin C höchstens kurz und ohne Wunder zu erwarten."],
        ["Frühling", "Vitamin D auslaufen lassen, sobald du wieder regelmäßig draußen bist. Ein guter Zeitpunkt für einen Blutwerte-Check (Eisen, B12, Vitamin D), besonders bei veganer oder vegetarischer Ernährung."],
        ["Sommer", "Sonne statt Präparat: mehrmals pro Woche 5–25 Minuten Gesicht, Hände und Teile von Armen und Beinen in die Sonne, ohne Sonnenbrand. Bei Hitze mehr trinken, bei langem Training mit viel Schweiß auch Natrium (Salz, Elektrolytgetränk). Vor dem Wiegen vorsichtig mit Salz und Wasser umgehen."],
        ["Ganzjährig", "Eisen nur nach Blutwert ergänzen, nicht auf Verdacht. Jodsalz im Haushalt hilft allen."],
      ],
      you: "Ab Oktober Vitamin D überlegen, ab Juni an Trinken und Salz denken. Ringwaage erinnert dich zum Saisonwechsel – abschalten kannst du das unter Profil → Ratgeber.",
    },
    en: {
      t: "Supplements by season", sub: "Vitamin D in winter, sun and heat in summer",
      secs: [
        ["Autumn and winter (October to March)", "In Germany the sun isn't strong enough during this time for the body to make its own vitamin D. The DGE estimate without own synthesis is 20 µg (800 IU) per day. Supplementing makes most sense if you spend little time outdoors, have darker skin or wear covering clothes. Products up to about 20 µg daily, no high single doses without medical advice. If unsure, have your level measured."],
        ["Cold season", "Enough energy and protein, sleep, fruit and vegetables help more than any remedy. Zinc or vitamin C at most briefly, without expecting miracles."],
        ["Spring", "Phase out vitamin D once you're regularly outdoors again. A good time for a blood check (iron, B12, vitamin D), especially if you eat vegan or vegetarian."],
        ["Summer", "Sun instead of supplements: several times a week 5–25 minutes of sun on face, hands and parts of arms and legs, without sunburn. In heat drink more, and with long, sweaty sessions also sodium (salt, electrolyte drink). Be careful with salt and water before weigh-ins."],
        ["All year", "Only supplement iron after a blood test, not on suspicion. Iodised salt at home helps everyone."],
      ],
      you: "From October think about vitamin D, from June about drinking and salt. Ringwaage reminds you when the season changes – you can switch that off under Profile → Guide.",
    },
    fd: {
      vegan: ["Ganzjährig: B12 immer ergänzen, Jod über Jodsalz, Omega-3 aus Algenöl erwägen. Einmal im Jahr Blutwerte checken.", "All year: always supplement B12, iodine from iodised salt, consider omega-3 from algae oil. Check your blood levels once a year."],
      veg: ["Ganzjährig: Eisen und Jod im Blick behalten, bei wenig Milch und Ei auch B12. Omega-3 aus {O3}.", "All year: keep an eye on iron and iodine, and B12 if you eat little dairy and egg. Omega-3 from {O3}."],
      nofish: ["Ohne Fisch fehlen leicht Omega-3 und Jod. Omega-3 aus {O3}, Jod über Jodsalz.", "Without fish, omega-3 and iodine can fall short. Omega-3 from {O3}, iodine from iodised salt."],
      paleo: ["Fetter Fisch hilft beim Vitamin D, reicht im Winter allein aber meist nicht. Im Sommer bei wenig Kohlenhydraten und viel Schweiß besonders auf Natrium und Elektrolyte achten.", "Fatty fish helps with vitamin D but usually isn't enough alone in winter. In summer, with few carbs and lots of sweat, pay special attention to sodium and electrolytes."],
      primal: ["Fetter Fisch hilft beim Vitamin D, reicht im Winter allein aber meist nicht. Im Sommer bei wenig Kohlenhydraten und viel Schweiß besonders auf Natrium und Elektrolyte achten.", "Fatty fish helps with vitamin D but usually isn't enough alone in winter. In summer, with few carbs and lots of sweat, pay special attention to sodium and electrolytes."],
      lactose: ["Kalzium über laktosefreie Milchprodukte, gereiften Käse, Mineralwasser mit viel Kalzium (über 150 mg/l), Grünkohl und Brokkoli.", "Calcium from lactose-free dairy, aged cheese, mineral water high in calcium (over 150 mg/l), kale and broccoli."],
    },
    src: ["bfr", "dgevitd", "dgevegan"],
  },
  {
    k: "schlaf", g: "alltag",
    de: {
      t: "Schlaf, Hunger und Erholung", sub: "Warum eine kurze Nacht den nächsten Tag teurer macht",
      secs: [
        ["Weniger Schlaf, mehr Hunger", "Schon zwei kurze Nächte verschieben die Hungerhormone: Das Sättigungshormon Leptin sinkt, das Hungerhormon Ghrelin steigt. Der Hunger nimmt zu, vor allem auf Süßes und Energiedichtes – und abends fällt „Nein“ schwerer."],
        ["Schlaf und Abnehmen", "In einer Studie verloren Menschen im Defizit bei wenig Schlaf mehr Muskeln und weniger Fett als mit ausreichend Schlaf – bei gleicher Kalorienmenge."],
        ["Wie viel?", "Erwachsene mindestens 7 Stunden, Jugendliche 8–10 Stunden – wie im Ringzeit-Ratgeber."],
        ["Besser schlafen nach spätem Training", "Feste Zeiten, dunkles und kühles Zimmer, Koffein ab dem Nachmittag weglassen. Nach dem Abendtraining lieber etwas Leichtes essen als hungrig ins Bett – mit leerem Magen schläft man schlecht. Alkohol stört den Tiefschlaf."],
      ],
      you: "Trag deinen Schlaf auf „Heute“ ein. Liegst du oft unter deinem Schlafziel, ist das oft der einfachste Hebel – für Hunger, Gewicht und Leistung.",
    },
    en: {
      t: "Sleep, hunger and recovery", sub: "Why a short night makes the next day more expensive",
      secs: [
        ["Less sleep, more hunger", "Just two short nights shift your hunger hormones: the satiety hormone leptin drops, the hunger hormone ghrelin rises. Hunger increases, especially for sweet and energy-dense food – and saying “no” gets harder in the evening."],
        ["Sleep and dieting", "In one study, people in a deficit lost more muscle and less fat when they slept little than with enough sleep – on the same calories."],
        ["How much?", "Adults at least 7 hours, teenagers 8–10 hours – as in the Ringzeit guide."],
        ["Sleeping better after late training", "Fixed times, a dark and cool room, no caffeine from the afternoon. After evening training, eat something light rather than going to bed hungry – it's hard to sleep on an empty stomach. Alcohol disrupts deep sleep."],
      ],
      you: "Log your sleep on “Today”. If you're often below your sleep goal, that's often the easiest lever – for hunger, weight and performance.",
    },
    src: ["spiegel", "nedel", "aasm", "ringzeit"],
  },
  {
    k: "trinken", g: "alltag",
    de: {
      t: "Trinken und Alkohol", sub: "Wie viel im Alltag und beim Training – und was ein Bier wirklich kostet",
      secs: [
        ["Im Alltag", "Die DGE nennt für Erwachsene rund 1,5 Liter aus Getränken; dazu kommt etwa ein Liter Wasser aus dem Essen. Ringwaage schlägt dir rund 35 ml pro kg vor, weil Training und Schwitzen dazukommen. Ein guter Anzeiger: heller Urin."],
        ["Rund ums Training", "Etwa 4 Stunden vorher 5–7 ml pro kg trinken, bei 75 kg also rund ein großes Glas bis eine kleine Flasche. Im Training schluckweise nach Durst. Danach etwa das 1,25- bis 1,5-Fache von dem, was du an Gewicht verloren hast. Bei Hitze oder über 60–90 Minuten mit viel Schweiß hilft Natrium: ein Elektrolytgetränk oder etwas Salz zum Essen."],
        ["Alkohol – ehrlich", "Alkohol hat 7 kcal pro Gramm, ein halber Liter Bier rund 200 kcal. Er stört den Tiefschlaf, wirkt entwässernd und kann in größeren Mengen nach dem Training den Muskelaufbau bremsen. Ein Bier ab und zu ist kein Drama – am Abend nach harten Einheiten und vor Wettkämpfen besser verzichten."],
      ],
      you: "Hab beim Training immer eine Flasche dabei und trag deine Gläser auf „Heute“ ein. Alkohol plane wie eine Mahlzeit ein – nicht wie Wasser.",
    },
    en: {
      t: "Drinking and alcohol", sub: "How much in daily life and training – and what a beer really costs",
      secs: [
        ["Daily life", "The DGE recommends about 1.5 litres from drinks for adults, plus about one litre of water from food. Ringwaage suggests around 35 ml per kg because training and sweating come on top. A good indicator: pale urine."],
        ["Around training", "About 4 hours before, drink 5–7 ml per kg – at 75 kg roughly a large glass to a small bottle. During training, sip according to thirst. Afterwards, about 1.25 to 1.5 times the weight you've lost. In heat or over 60–90 minutes with lots of sweat, sodium helps: an electrolyte drink or some salt with your food."],
        ["Alcohol – honestly", "Alcohol has 7 kcal per gram, half a litre of beer about 200 kcal. It disrupts deep sleep, dehydrates and, in larger amounts after training, can slow muscle building. A beer now and then is no big deal – skip it on evenings after hard sessions and before competitions."],
      ],
      you: "Always take a bottle to training and log your glasses on “Today”. Plan alcohol like a meal – not like water.",
    },
    fd: {
      young: ["Unter 18: kein Alkohol. Er schadet im Wachstum besonders und bremst die Erholung.", "Under 18: no alcohol. It is especially harmful while growing and slows recovery."],
      ramadan: ["Im Ramadan zwischen Iftar und Suhur über den Abend verteilt trinken, nicht alles auf einmal. Bei Schwindel im Training sofort aufhören.", "During Ramadan, spread your drinking over the evening between iftar and suhur, not all at once. Stop training immediately if you feel dizzy."],
    },
    src: ["dgewater", "acsm", "parr"],
  },
  {
    k: "verletzt", g: "alltag",
    de: {
      t: "Verletzt – was jetzt essen?", sub: "Heilung braucht Energie",
      secs: [
        ["Kein großes Defizit", "Auch ohne Training braucht Heilung Energie, und mit Krücken unterwegs zu sein kostet mehr als gedacht. Der Verbrauch sinkt weniger, als man meint. Geh eher auf „Halten“ als aufs Abnehmen."],
        ["Genug Eiweiß", "Gerade wenn ein Arm oder Bein ruhiggestellt ist, baut der Körper schnell Muskeln ab. Bleib bei 1,6–2,2 g pro kg und verteile es auf 4 Mahlzeiten: {PROT}."],
        ["Kein Wundermittel", "Für Omega-3 und Kreatin gibt es erste Hinweise, dass sie Muskelabbau bremsen oder den Wiederaufbau unterstützen. Wundermittel für die Heilung gibt es nicht. Alkohol bremst die Erholung."],
        ["Bewegen, was geht", "Was nicht verletzt ist, darf weiter trainieren – in Absprache mit Ärztin oder Physiotherapie. Das erhält Muskeln und Stimmung."],
      ],
      you: "Stell dein Ziel in Ringwaage auf „Halten“, bis du wieder normal trainierst, und achte auf Eiweiß in jeder Mahlzeit.",
    },
    en: {
      t: "Injured – what to eat now?", sub: "Healing needs energy",
      secs: [
        ["No big deficit", "Even without training, healing needs energy, and getting around on crutches costs more than you'd think. Energy needs drop less than you'd expect. Aim to maintain rather than lose weight."],
        ["Enough protein", "Especially when an arm or leg is immobilised, the body loses muscle quickly. Stay at 1.6–2.2 g per kg and spread it over 4 meals: {PROT}."],
        ["No miracle cure", "There are early signs that omega-3 and creatine slow muscle loss or support rebuilding. There's no miracle cure for healing. Alcohol slows recovery."],
        ["Move what you can", "What isn't injured can keep training – in agreement with your doctor or physio. That preserves muscle and mood."],
      ],
      you: "Set your goal in Ringwaage to “Maintain” until you train normally again, and make sure every meal has protein.",
    },
    src: ["tipton"],
  },
  {
    k: "fasten", g: "alltag",
    de: {
      t: "Fasten und Ramadan", sub: "Suhur, Iftar, Trinken und der richtige Trainingszeitpunkt",
      secs: [
        ["Suhur", "So spät wie möglich und sättigend: langsam verdauliche Kohlenhydrate wie {CARB}, dazu Eiweiß wie {PROT} und reichlich Wasser. Sehr salziges Essen macht tagsüber durstig."],
        ["Iftar", "Traditionell mit Datteln und Wasser beginnen – das liefert schnell Energie. Danach eine normale Mahlzeit, lieber nicht alles auf einmal. Zwischen Iftar und Suhur über den Abend verteilt trinken."],
        ["Training", "Halte das Training leichter: Technik statt harter Kondition. Am besten 60–90 Minuten vor dem Fastenbrechen oder 1–2 Stunden danach – wie im Ramadan-Modus von Ringzeit. Bei Schwindel sofort aufhören."],
        ["Gewicht", "Im Ramadan eher das Gewicht halten, keine großen Abnehmziele. Kurzes oder zeitweises Fasten hat für die meisten Sportler wenig Einfluss auf Gesundheit und Leistung, wenn Essen, Trinken und Schlaf gut geplant sind."],
        ["Ausnahmen", "Unter 18, bei Erkrankungen, in Schwangerschaft oder Stillzeit gelten oft Ausnahmen – frag deine Gemeinde oder deine Ärztin."],
        ["Andere Fastenformen", "Intervallfasten hat bei gleicher Kalorienmenge keinen besonderen Vorteil beim Abnehmen. Harte Einheiten nüchtern leiden – leg das Essen-Fenster um das Training herum."],
      ],
      you: "Wähle im Fragebogen „Halal (Islam)“ und bei „Ist gerade Ramadan?“ „Ja“: Dann plant Ringwaage Suhur, Iftar und einen Snack nach dem Iftar ein.",
    },
    en: {
      t: "Fasting and Ramadan", sub: "Suhur, iftar, drinking and the right time to train",
      secs: [
        ["Suhur", "As late as possible and filling: slowly digested carbs such as {CARB}, plus protein such as {PROT} and plenty of water. Very salty food makes you thirsty during the day."],
        ["Iftar", "Traditionally start with dates and water – that gives quick energy. Then a normal meal, ideally not everything at once. Spread your drinking over the evening between iftar and suhur."],
        ["Training", "Keep training lighter: technique rather than hard conditioning. Ideally 60–90 minutes before breaking the fast or 1–2 hours after – as in Ringzeit's Ramadan mode. Stop immediately if you feel dizzy."],
        ["Weight", "During Ramadan, aim to maintain, no big weight-loss goals. For most athletes, short or intermittent fasting has little effect on health and performance if food, drink and sleep are well planned."],
        ["Exceptions", "Under 18, with illness, during pregnancy or breastfeeding there are often exceptions – ask your community or your doctor."],
        ["Other forms of fasting", "Intermittent fasting has no special advantage for weight loss at the same calories. Hard sessions suffer when fasted – put your eating window around training."],
      ],
      you: "In the questionnaire, choose “Halal (Islam)” and answer “Yes” to “Is it Ramadan right now?”: Ringwaage then plans suhur, iftar and a snack after iftar.",
    },
    src: ["iocfast", "ringzeit"],
  },
  {
    k: "familie", g: "alltag",
    de: {
      t: "Alltag mit Familie und Job", sub: "Einfach statt perfekt",
      secs: [
        ["Der Baukasten", "Jede Hauptmahlzeit aus drei Teilen: eine Eiweißquelle, eine Kohlenhydratquelle, Gemüse oder Obst. Das reicht – ohne Rezepte und ohne Waage."],
        ["Vorrat", "Mit einem kleinen Vorrat ist in 15 Minuten etwas auf dem Tisch: {STOCK}."],
        ["Vorkochen", "Doppelt kochen und am nächsten Tag mitnehmen. Ringwaage plant das ein, wenn du im Fragebogen „Reste vom Vortag“ wählst."],
        ["Unterwegs", "Für lange Tage eine Dose mit Resten, Obst und einem Eiweiß-Snack einpacken. Beim Bäcker oder in der Kantine: eine Eiweißquelle und Gemüse dazu wählen."],
        ["Familienessen statt Extra-Diät", "Alle essen dasselbe, du passt nur deine Portion an: erst Gemüse und Eiweiß, dann nach Hunger. Kinder brauchen keine Diät-Gespräche am Tisch – sie lernen am meisten davon, was du isst."],
      ],
      you: "Plane lieber drei einfache Gerichte, die immer gehen, als sieben perfekte. Ringwaage hilft mit Wochenplan und Einkaufsliste.",
    },
    en: {
      t: "Daily life with family and work", sub: "Simple beats perfect",
      secs: [
        ["The building kit", "Every main meal from three parts: a protein source, a carb source, vegetables or fruit. That's enough – no recipes, no scale."],
        ["Pantry", "With a small stock you'll have something on the table in 15 minutes: {STOCK}."],
        ["Batch cooking", "Cook double and take the rest the next day. Ringwaage plans this if you choose to plan leftovers from the day before in the questionnaire."],
        ["On the go", "For long days, pack a box of leftovers, fruit and a protein snack. At the bakery or canteen: choose a protein source and add vegetables."],
        ["Family meals instead of a special diet", "Everyone eats the same, you just adjust your portion: vegetables and protein first, then by hunger. Children don't need diet talk at the table – they learn most from what you eat."],
      ],
      you: "Plan three simple dishes that always work rather than seven perfect ones. Ringwaage helps with a weekly plan and shopping list.",
    },
    src: ["acsm"],
  },
];

/* Lebensmittel-Beispiele für die Platzhalter: [Deutsch, Englisch, Kennzeichen wie bei den Gerichten] */
const WF = {
  meat: ["Fleisch", "meat", ["meat"]], poultry: ["Geflügel", "poultry", ["poultry"]], fish: ["Fisch", "fish", ["fish"]], egg: ["Eier", "eggs", ["egg"]],
  quark: ["Quark", "quark", ["dairy"], 1], skyr: ["Skyr", "skyr", ["dairy"], 1], yog: ["Joghurt", "yoghurt", ["dairy"], 1], cheese: ["Käse", "cheese", ["dairy"]], milk: ["Milch", "milk", ["dairy"], 1], paneer: ["Paneer", "paneer", ["dairy"]],
  lentil: ["Linsen", "lentils", ["legume"]], chick: ["Kichererbsen", "chickpeas", ["legume"]], beans: ["Bohnen", "beans", ["legume"]],
  tofu: ["Tofu", "tofu", ["soy", "legume"]], tempeh: ["Tempeh", "tempeh", ["soy", "legume"]], seitan: ["Seitan", "seitan", ["gluten", "grain", "seitan"]], soy: ["Sojaprodukte", "soy products", ["soy", "legume"]], pea: ["Erbsenprotein", "pea protein", ["legume"]],
  nuts: ["Nüsse", "nuts", ["nuts"]],
  oats: ["Haferflocken", "oats", ["grain", "gluten"], 0, ["glutenfreie Haferflocken", "gluten-free oats"]], rice: ["Reis", "rice", ["grain"]], bread: ["Brot", "bread", ["grain", "gluten"], 0, ["glutenfreies Brot", "gluten-free bread"]],
  pasta: ["Nudeln", "pasta", ["grain", "gluten"], 0, ["glutenfreie Nudeln", "gluten-free pasta"]], millet: ["Hirse", "millet", ["grain"]], pot: ["Kartoffeln", "potatoes", []], swp: ["Süßkartoffeln", "sweet potatoes", []],
  ban: ["eine Banane", "a banana", []], dates: ["ein paar Datteln", "a few dates", []], fruit: ["Obst", "fruit", []], ricecake: ["Reiswaffeln", "rice cakes", ["grain"]], honeybread: ["ein Brötchen mit Honig", "a roll with honey", ["grain", "gluten", "honey"], 0, ["ein glutenfreies Brötchen mit Honig", "a gluten-free roll with honey"]],
  mineral: ["Mineralwasser mit viel Kalzium (über 150 mg/l)", "mineral water high in calcium (over 150 mg/l)", []], kale: ["Grünkohl", "kale", []], broc: ["Brokkoli", "broccoli", []],
  sardine: ["Sardinen mit Gräten", "sardines with bones", ["fish"]], almonds: ["Mandeln", "almonds", ["nuts"]], ctofu: ["Tofu mit Kalzium", "calcium-set tofu", ["soy", "legume"]], pdrink: ["Pflanzendrinks mit Kalziumzusatz", "plant drinks with added calcium", ["vegonly", "legume"]],
  ffish: ["fettem Seefisch (Lachs, Hering, Makrele)", "fatty sea fish (salmon, herring, mackerel)", ["fish"]], linseed: ["Leinöl", "linseed oil", []], walnut: ["Walnüssen", "walnuts", ["nuts"]], algae: ["Algenöl", "algae oil", ["nofishonly"]],
  tkveg: ["TK-Gemüse", "frozen vegetables", []], tins: ["Dosen-Hülsenfrüchte", "tinned legumes", ["legume"]], tuna: ["Thunfisch", "tuna", ["fish"]],
};
const WPROT = { omni: ["meat", "poultry", "fish", "egg", "quark", "cheese", "lentil", "chick"], flexi: ["poultry", "fish", "egg", "quark", "cheese", "lentil", "chick", "tofu"], pesc: ["fish", "egg", "quark", "skyr", "cheese", "lentil", "chick", "tofu"],
  veg: ["egg", "quark", "skyr", "cheese", "lentil", "chick", "tofu", "tempeh", "seitan"], vegan: ["lentil", "chick", "beans", "tofu", "tempeh", "seitan", "soy", "pea"],
  paleo: ["meat", "poultry", "fish", "egg", "nuts"], primal: ["meat", "poultry", "fish", "egg", "yog", "quark", "cheese", "nuts"] };
const WLISTS = { CARB: ["oats", "rice", "bread", "pasta", "millet", "pot", "swp", "fruit"], SNACK: ["ban", "dates", "ricecake", "honeybread"], CALC: ["milk", "yog", "cheese", "mineral", "kale", "broc", "almonds", "sardine", "ctofu", "pdrink"],
  O3: ["ffish", "linseed", "walnut", "algae"], STOCK: ["tkveg", "egg", "tins", "tuna", "oats", "rice", "pasta", "pot", "swp", "quark", "tofu", "nuts"] };
