/* Ernährungsformen, Glaubensregeln und Unverträglichkeiten */
const DIETS = {
  omni: { n: "Alles", d: "Fleisch, Fisch, Milch, Ei", no: [] },
  flexi: { n: "Wenig Fleisch", d: "Fleisch höchstens 2× pro Woche", no: [], flexi: true },
  pesc: { n: "Pescetarisch", d: "Fisch ja, Fleisch nein", no: ["meat", "beef", "pork", "poultry"] },
  veg: { n: "Vegetarisch", d: "Kein Fleisch, kein Fisch", no: ["meat", "beef", "pork", "poultry", "fish", "shellfish"] },
  vegan: { n: "Vegan", d: "Nichts vom Tier", no: ["meat", "beef", "pork", "poultry", "fish", "shellfish", "dairy", "egg", "honey"] },
  /* Paleo/Primal streng: auch kein Reis und kein Pseudogetreide (Quinoa). Schließt Vegetarisch/Vegan aus, weil es eine eigene Ernährungsform ist. */
  paleo: { n: "Paleo", d: "Fleisch, Fisch, Ei, Gemüse, Obst, Nüsse – ohne Getreide, Hülsenfrüchte, Milch, Zucker", no: ["grain", "legume", "dairy", "sugar"] },
  primal: { n: "Primal", d: "Wie Paleo, aber Milchprodukte erlaubt, gern vollfett oder fermentiert", no: ["grain", "legume", "sugar"] },
};
const FAITH = {
  none: { n: "Keine Vorgaben", no: [] },
  halal: { n: "Halal (Islam)", no: ["pork"], note: "Fleisch und Geflügel halal-zertifiziert kaufen. Gerichte ohne Alkohol und ohne Gelatine." },
  kosher: { n: "Koscher (Judentum)", no: ["pork", "shellfish"], noMix: true, note: "Fleisch nicht mit Milchprodukten in einer Mahlzeit – das berücksichtigt der Plan. Fleisch, Käse und Fertigprodukte mit Hechscher kaufen." },
  hindu: { n: "Hinduistisch", no: ["beef"], note: "Ohne Rind. Viele Hindus essen vegetarisch – das kannst du oben bei der Ernährungsform zusätzlich wählen." },
  nopork: { n: "Ohne Schwein", no: ["pork"] },
  friday: { n: "Christlich: freitags fleischlos", no: [], friday: true, note: "Freitags plant die App kein Fleisch (Fisch ist möglich)." },
};
const INTOL = {
  lactose: { n: "Laktose", mode: "sub", note: "Milchprodukte werden durch laktosefreie ersetzt; gereifter Käse ist von Natur aus nahezu laktosefrei." },
  gluten: { n: "Gluten / Zöliakie", mode: "sub", note: "Getreideprodukte werden durch glutenfreie ersetzt. Bei Zöliakie auf das Symbol „glutenfrei“ achten." },
  dairy: { n: "Milcheiweiß (Allergie)", mode: "no" },
  egg: { n: "Ei", mode: "no" },
  nuts: { n: "Nüsse", mode: "no" },
  peanut: { n: "Erdnüsse", mode: "no" },
  soy: { n: "Soja", mode: "no" },
  fish: { n: "Fisch", mode: "no" },
  shellfish: { n: "Meeresfrüchte", mode: "no" },
};
const SLOT_NAMES = { b: "Frühstück", l: "Mittagessen", d: "Abendessen", s: "Snack" };
const RAMADAN_NAMES = { b: "Suhur", d: "Iftar", s: "Snack nach Iftar" };
/* Sportarten (Fragebogen, Profil, Ringzeit-Import) */
const SPORTS = { kickboxing: "Kickboxen", boxing: "Boxen", taekwondo: "Taekwondo", other: "Anderer Sport", none: "Kein Kampfsport" };
