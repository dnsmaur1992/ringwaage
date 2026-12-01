/* ============ Lebensmittel-Liste für die Suche ============
   Je Zeile: Name | kcal je 100 g | Eiweiß g je 100 g | Portionen (Name:Gramm, durch Komma) | Suchwörter
   Gerundete Richtwerte aus üblichen Nährwerttabellen und typischen Packungsangaben; Getränke je 100 ml.
   Gerichte (Döner, Pizza …) sind Durchschnittswerte – echte Portionen schwanken stark.
   Proteinshakes: Pulver je 100 g nach Herstellerangaben einer typischen Sorte (01.12.2026) – je nach Geschmack ±5 %. */
const FOOD_SRC = `
#Brot & Backwaren
Vollkornbrot|220|8|Scheibe:50|schwarzbrot
Roggenmischbrot|215|7|Scheibe:45|graubrot
Weizenmischbrot|240|8|Scheibe:40|
Toastbrot (Weizen)|260|8|Scheibe:25|toast
Vollkorntoast|245|9|Scheibe:28|toast
Pumpernickel|190|5|Scheibe:40|
Knäckebrot|360|10|Scheibe:10|
Brötchen (Weizen)|270|9|Stück:55|semmel,schrippe,weck
Vollkornbrötchen|250|9|Stück:60|semmel
Laugenbrezel|280|8|Stück:80|brezel,breze
Laugenbrötchen|285|9|Stück:70|
Croissant|410|8|Stück:60|
Baguette|260|9|Stück (1/4):60|
Ciabatta|255|9|Stück:80|
Fladenbrot|260|9|Viertel:100|pide
Vollkorn-Wrap|300|9|Stück:60|tortilla
Weizen-Tortilla|310|8|Stück:60|wrap
Reiswaffel|385|8|Stück:8|
Maiswaffel|380|8|Stück:7.5|maiswaffeln,corn cakes
Zwieback|400|10|Scheibe:10|
Bagel|265|10|Stück:90|
Burger-Brötchen|280|9|Stück:60|bun
Glutenfreies Brot|240|3|Scheibe:40|gf
#Getreide, Nudeln, Reis, Kartoffeln
Haferflocken|370|13|EL:10,Portion:50|oats
Müsli ohne Zucker|360|10|Portion:60|
Knuspermüsli|440|9|Portion:50|crunchy
Cornflakes|375|7|Portion:30|
Schoko-Cerealien|390|8|Portion:30|
Reis (roh)|350|7|Portion:75|
Reis (gekocht)|130|2.7|Portion:200|
Vollkornreis (roh)|350|8|Portion:75|naturreis
Basmatireis (gekocht)|130|3|Portion:200|
Nudeln (roh)|355|12|Portion:100|pasta,spaghetti
Nudeln (gekocht)|150|5|Portion:250|pasta,spaghetti
Vollkornnudeln (roh)|350|13|Portion:100|pasta
Vollkornnudeln (gekocht)|140|6|Portion:250|pasta
Eiernudeln (gekocht)|155|5.5|Portion:250|
Spätzle (gekocht)|165|6|Portion:250|
Gnocchi|155|4|Portion:200|
Couscous (roh)|360|12|Portion:70|
Couscous (gekocht)|112|4|Portion:200|
Bulgur (roh)|350|12|Portion:70|
Bulgur (gekocht)|85|3|Portion:200|
Quinoa (roh)|370|14|Portion:70|
Quinoa (gekocht)|120|4.4|Portion:180|
Hirse (roh)|355|10|Portion:70|
Grieß (roh)|330|11|EL:12|
Mehl (Weizen)|340|10|EL:10|
Kartoffeln (gekocht)|75|2|Stück:80,Portion:250|
Süßkartoffel (gegart)|90|2|Stück:200|
Kartoffelpüree (zubereitet)|90|2|Portion:200|stampf
Bratkartoffeln|150|3|Portion:200|
Pommes frites|290|3.5|Portion klein:120,Portion groß:200|fritten
Kroketten|200|3|Stück:20|
Kartoffelsalat (mit Mayo)|180|2|Portion:200|
Kartoffelsalat (Essig-Öl)|110|2|Portion:200|
Reisnudeln (gekocht)|110|1|Portion:200|
Polenta (gekocht)|70|1.5|Portion:200|
#Milch & Milchprodukte
Milch 1,5 %|47|3.4|Glas:200,Schuss:20|
Milch 3,5 %|64|3.3|Glas:200,Schuss:20|vollmilch
Laktosefreie Milch 1,5 %|47|3.4|Glas:200|
Buttermilch|38|3.5|Glas:200|
Kakao (fertig)|75|3.5|Glas:250|kakaomilch
Kefir|60|3.4|Glas:200|
Ayran|35|1.7|Glas:250|
Naturjoghurt 1,5 %|50|4|Becher:150,EL:15|joghurt
Naturjoghurt 3,5 %|65|3.8|Becher:150,EL:15|joghurt
Griechischer Joghurt 10 %|125|4.5|EL:20,Becher:150|
Fruchtjoghurt|95|3.5|Becher:150|
Skyr|63|11|Becher:150,Portion:250|
Magerquark|67|12|EL:20,Portion:250|quark
Speisequark 20 %|110|12|Portion:150|quark
Speisequark 40 %|160|11|Portion:150|quark
Körniger Frischkäse (Hüttenkäse)|90|12|Becher:200,EL:30|cottage,huttenkase,körniger
Proteinpudding|75|10|Becher:200|
Pudding (Fertig)|105|3|Becher:125|
Milchreis (fertig)|110|3.5|Becher:200|
Gouda|350|25|Scheibe:25|käse
Emmentaler|380|28|Scheibe:25|käse
Edamer|330|26|Scheibe:25|käse
Butterkäse|320|21|Scheibe:25|
Mozzarella|250|18|Kugel:125|
Mozzarella light|165|19|Kugel:125|
Feta|260|17|Portion:50|schafskäse
Hirtenkäse|270|17|Portion:50|
Halloumi|320|22|Portion:60|grillkäse
Parmesan|400|35|EL:5|
Camembert|300|20|Portion:30|
Frischkäse Doppelrahm|250|5|EL:20|philadelphia
Frischkäse light|130|9|EL:20|
Harzer Käse|110|28|Portion:50|
Schmand|240|2.7|EL:15|
Saure Sahne|115|3|EL:15|
Sahne (Schlagsahne)|310|2.4|EL:15,Becher:200|
Crème fraîche|290|2.5|EL:15|
Butter|740|0.7|TL:5,Portion:10|
Halbfettbutter|360|0.7|TL:5|
Margarine|720|0.2|TL:5|
#Pflanzliche Alternativen
Sojadrink|39|3.3|Glas:200|sojamilch
Haferdrink|45|0.5|Glas:200|hafermilch
Mandeldrink|20|0.5|Glas:200|mandelmilch
Sojajoghurt natur|50|4|Becher:150|
Kokosjoghurt|110|1|Becher:150|
Tofu natur|120|13|Portion:150|
Räuchertofu|160|16|Portion:100|
Tempeh|190|19|Portion:100|
Seitan|140|25|Portion:100|
Veggie-Burger-Patty|210|16|Stück:110|
Veggie-Hack|180|17|Portion:100|
Veggie-Nuggets|230|13|Stück:20|
Vegane Wurst-Aufschnitt|200|14|Scheibe:15|
Edamame|120|11|Portion:100|
#Eier
Ei (gekocht)|140|13|Stück:60|eier
Rührei (mit Butter)|200|12|Portion (2 Eier):130|eier
Spiegelei|190|13|Stück:55|eier
Omelett (2 Eier)|170|11|Stück:140|eier
Eiklar|50|11|Stück:35|eiweiß
#Fleisch & Geflügel
Hähnchenbrust (roh)|110|23|Stück:150|chicken,huhn
Hähnchenbrust (gebraten)|165|31|Stück:120|chicken,huhn
Hähnchenschenkel (mit Haut)|215|18|Stück:200|keule
Putenbrust (roh)|105|24|Stück:150|truthahn
Putenbrust (gebraten)|150|30|Stück:120|
Rinderhack (mager)|150|21|Portion:125|hackfleisch
Rinderhack (normal)|250|18|Portion:125|hackfleisch
Gemischtes Hack|260|18|Portion:125|hackfleisch
Rindersteak (Hüfte)|120|22|Stück:200|steak
Rindersteak (Entrecôte)|200|20|Stück:250|steak
Rinderroulade|160|21|Stück:180|
Gulasch (Rind)|150|17|Portion:250|
Lammfleisch (mager)|200|20|Portion:150|
Lammkotelett|280|17|Stück:80|
Schweinefilet|120|22|Stück:150|
Schweineschnitzel (natur)|110|22|Stück:150|schnitzel
Wiener Schnitzel (paniert)|240|16|Stück:180|schnitzel
Schweinebauch|380|14|Portion:150|
Kotelett (Schwein)|190|20|Stück:200|
Kalbsschnitzel|105|21|Stück:150|
Hähnchen-Nuggets|260|15|Stück:20|nuggets
Chicken Wings|240|19|Stück:40|
Döner-Fleisch (Kalb/Hähnchen)|215|18|Portion:150|
Frikadelle|240|15|Stück:90|bulette,fleischpflanzerl
#Wurst & Aufschnitt
Kochschinken|110|19|Scheibe:20|schinken
Putenbrust-Aufschnitt|100|20|Scheibe:15|geflügel
Hähnchenbrust-Aufschnitt|100|20|Scheibe:15|geflügel
Rinderschinken|120|22|Scheibe:15|halal
Lachsschinken|125|21|Scheibe:12|
Roher Schinken|250|25|Scheibe:15|serrano,parma
Salami|380|20|Scheibe:10|
Geflügelsalami|260|18|Scheibe:10|
Rindersalami|330|20|Scheibe:10|halal
Sucuk|360|18|Scheibe:15|
Mortadella|300|14|Scheibe:15|
Fleischwurst|280|12|Portion:100|lyoner
Leberwurst|320|13|Portion:30|
Teewurst|380|13|Portion:30|
Bratwurst|280|14|Stück:150|grillwurst
Currywurst mit Soße|220|8|Portion:250|
Wiener Würstchen|260|13|Stück:50|würstchen
Geflügelwürstchen|200|14|Stück:50|
Leberkäse|300|12|Scheibe:120|fleischkäse
Speck|450|13|Scheibe:10|bacon
#Fisch & Meeresfrüchte
Lachsfilet|200|20|Stück:125|lachs
Räucherlachs|180|22|Scheibe:20|lachs
Thunfisch (im eigenen Saft)|110|25|Dose:150|
Thunfisch in Öl|200|25|Dose:150|
Seelachs|80|18|Stück:150|alaska
Kabeljau|80|18|Stück:150|dorsch
Forelle|110|20|Stück:200|
Makrele (geräuchert)|230|20|Stück:150|
Hering in Tomatensoße|180|14|Dose:200|
Matjes|260|16|Stück:60|
Sardinen in Öl|220|24|Dose:90|
Fischstäbchen|190|13|Stück:30|
Backfisch|220|14|Stück:150|
Garnelen|70|16|Portion:150|shrimps,crevetten
Tintenfisch|80|16|Portion:150|calamari
Calamari (frittiert)|230|12|Portion:150|
Surimi|100|8|Stück:17|
#Hülsenfrüchte & Nüsse
Rote Linsen (roh)|340|25|Portion:70|linsen
Linsen (gekocht)|115|9|Portion:200|
Kichererbsen (Dose)|120|7|Dose (abgetropft):240|
Kidneybohnen (Dose)|100|7|Dose (abgetropft):250|bohnen
Weiße Bohnen (Dose)|90|6|Dose (abgetropft):250|bohnen
Schwarze Bohnen (Dose)|100|7|Dose (abgetropft):250|bohnen
Erbsen (TK)|80|5|Portion:150|
Hummus|250|7|EL:20|
Falafel|330|13|Stück:25|
Erdnüsse (geröstet)|600|25|Handvoll:30|
Erdnussmus|600|25|EL:15,TL:7|erdnussbutter
Mandeln|600|21|Handvoll:30|
Walnüsse|650|15|Handvoll:30|
Haselnüsse|640|15|Handvoll:30|
Cashewkerne|570|18|Handvoll:30|
Pistazien|570|20|Handvoll:30|
Studentenfutter|470|12|Handvoll:40|
Sonnenblumenkerne|580|21|EL:10|
Kürbiskerne|560|30|EL:10|
Chiasamen|490|17|EL:10|
Leinsamen|480|18|EL:10|
Sesam|580|18|EL:10|
Tahin|640|19|EL:15|sesammus
#Gemüse
Tomate|18|1|Stück:100|
Cherrytomaten|20|1|Handvoll:80|
Gurke|15|0.6|Stück:400,Portion:100|
Paprika|30|1|Stück:150|
Karotte|40|1|Stück:80|möhre,rübe
Brokkoli|34|3|Portion:200|
Blumenkohl|25|2|Portion:200|
Zucchini|17|1|Stück:200|
Aubergine|20|1|Stück:300|
Spinat|23|3|Portion:150|blattspinat
Rahmspinat (TK)|60|2.5|Portion:200|
Blattsalat|15|1.3|Portion:50|kopfsalat
Eisbergsalat|14|1|Portion:80|
Rucola|25|2.6|Portion:30|
Feldsalat|20|2|Portion:50|
Gemischter Salat (ohne Dressing)|20|1|Schüssel:150|
Zwiebel|40|1|Stück:80|
Knoblauch|140|6|Zehe:4|
Champignons|20|3|Portion:150|pilze
Mais (Dose)|80|3|EL:20,Dose:140|
Grüne Bohnen|30|2|Portion:150|
Rosenkohl|40|4|Portion:150|
Grünkohl (zubereitet)|80|4|Portion:250|
Rotkohl (Glas)|60|1|Portion:150|blaukraut
Sauerkraut|20|1.5|Portion:150|
Weißkohl|25|1.4|Portion:150|
Kohlrabi|25|2|Stück:250|
Lauch|25|2|Stück:200|porree
Sellerie|20|1|Portion:100|
Spargel|20|2|Portion:250|
Kürbis|25|1|Portion:200|hokkaido
Rote Bete|40|1.5|Stück:100|
Radieschen|15|1|Bund:150|
Avocado|160|2|Stück:150,Hälfte:75|
Oliven|145|1|Stück:4,Portion:30|
Gemüsemischung (TK)|45|2.5|Portion:200|
Gemüsesticks|30|1|Portion:150|rohkost
#Obst
Apfel|52|0.3|Stück:150|
Banane|90|1.1|Stück:120|
Birne|55|0.4|Stück:160|
Orange|47|1|Stück:180|apfelsine
Mandarine|50|0.7|Stück:70|clementine
Kiwi|60|1|Stück:75|
Weintrauben|70|0.7|Handvoll:100|trauben
Erdbeeren|32|0.7|Portion:150|
Heidelbeeren|45|0.7|Portion:125|blaubeeren
Himbeeren|35|1.3|Portion:125|
Beerenmischung (TK)|45|1|Portion:100|beeren
Mango|60|0.8|Stück:300|
Ananas|50|0.5|Portion:150|
Wassermelone|30|0.6|Stück:300|melone
Honigmelone|50|0.9|Stück:250|melone
Pfirsich|40|0.8|Stück:150|nektarine
Pflaume|45|0.6|Stück:40|zwetschge
Kirschen|60|1|Handvoll:100|
Granatapfel|80|1.7|Stück (Kerne):150|
Grapefruit|40|0.8|Hälfte:150|
Datteln (getrocknet)|280|2|Stück:8|
Rosinen|300|3|EL:15|
Getrocknete Aprikosen|250|3|Stück:8|
Apfelmus|75|0.3|Portion:100|
Obstsalat|55|0.7|Schüssel:200|
#Fertiggerichte & Imbiss
Döner Kebab im Brot|240|12|Stück:400|döner
Dürüm|230|12|Stück:450|yufka,döner
Dönerteller mit Pommes|200|10|Teller:600|
Lahmacun|220|9|Stück:200|türkische pizza
Pizza Margherita|240|10|Stück (ganze Pizza):350,Stück (1/8):45|
Pizza Salami|270|11|Stück (ganze Pizza):380|
Pizza Tonno|245|12|Stück (ganze Pizza):380|
Tiefkühlpizza|240|10|Stück:350|
Burger (Fast Food)|250|13|Stück:220|hamburger,cheeseburger
Cheeseburger (klein)|260|14|Stück:120|
Chicken-Burger|240|12|Stück:200|
Hot Dog|250|10|Stück:150|
Sushi (Maki)|150|5|Stück:25|
Sushi (Nigiri)|170|7|Stück:35|
Frühlingsrolle|240|5|Stück:60|
Gebratene Nudeln mit Hähnchen|170|8|Teller:400|asia
Gebratener Reis mit Ei|170|5|Teller:400|asia
Pho (Suppe)|50|4|Schüssel:600|
Ramen|90|4|Schüssel:500|
Curry mit Hähnchen und Reis|150|8|Teller:450|
Chili con Carne|110|8|Teller:400|
Spaghetti Bolognese|150|7|Teller:400|
Spaghetti Carbonara|220|9|Teller:350|
Lasagne|160|8|Portion:350|
Käsespätzle|240|10|Portion:300|
Maultaschen|200|9|Stück:50|
Pfannkuchen|210|7|Stück:100|eierkuchen
Kaiserschmarrn|240|6|Portion:250|
Gulaschsuppe|80|6|Teller:350|
Linsensuppe|80|5|Teller:350|
Erbsensuppe|90|6|Teller:350|
Kartoffelsuppe|70|2|Teller:350|
Tomatensuppe|50|1|Teller:300|
Hühnersuppe|35|3|Teller:350|
Börek mit Käse|280|9|Stück:150|
Börek mit Hack|290|11|Stück:150|
Falafel-Wrap|230|8|Stück:300|
Gyros mit Pommes|210|11|Teller:500|
Schnitzel mit Pommes|240|11|Teller:450|
Wrap mit Hähnchen|200|11|Stück:250|
Belegtes Brötchen (Käse)|260|11|Stück:100|
Belegtes Brötchen (Schinken)|240|12|Stück:100|
Sandwich (Supermarkt)|230|10|Stück:180|
Rührei mit Brot|210|10|Portion:200|
Bowl (Poke/Buddha)|140|7|Schüssel:450|poke
Tortellini mit Sahnesoße|210|7|Teller:350|
Ravioli (Dose)|90|3|Dose:400|
Instantnudeln|450|9|Packung:70|yum yum
#Soßen, Öle & Aufstriche
Olivenöl|880|0|EL:10,TL:4|öl
Rapsöl|880|0|EL:10,TL:4|öl
Ketchup|105|1.2|EL:15|
Mayonnaise|680|1|EL:15|mayo
Remoulade|500|1|EL:15|
Senf|90|6|TL:5|
Pesto (grün)|450|5|EL:15|
Tomatensoße (Glas)|60|1.5|Portion:125|
Passierte Tomaten|30|1.5|Portion:200|
Sahnesoße|180|2|Portion:100|
Bratensoße|50|1|Portion:80|
Salatdressing (Joghurt)|150|2|EL:15|
Salatdressing (Essig-Öl)|300|0|EL:15|vinaigrette
Sojasoße|60|8|EL:15|
Knoblauchsoße|400|2|EL:20|döner
Tzatziki|110|4|EL:20|
Kokosmilch|180|1.5|Portion:100|
Kokosmilch light|110|1|Portion:100|
Honig|300|0.3|TL:7,EL:20|
Marmelade|250|0.3|TL:10,EL:20|konfitüre
Nuss-Nougat-Creme|540|6|TL:10,EL:20|nutella
Zucker|400|0|TL:4,Stück:3|
Ahornsirup|260|0|EL:20|
#Süßes & Snacks
Vollmilchschokolade|535|7|Riegel:25,Tafel:100|schokolade
Zartbitterschokolade 70 %|570|9|Riegel:25,Tafel:100|schokolade
Schokoriegel (Karamell)|480|4.5|Stück:50|snickers,mars,twix
Müsliriegel|420|6|Stück:25|
Proteinriegel|360|33|Stück:60|
Gummibärchen|340|7|Handvoll:30|fruchtgummi
Butterkekse|440|7|Stück:5|kekse
Schokokekse|490|6|Stück:12|kekse,cookies
Croissant mit Schokolade|420|7|Stück:70|
Berliner|340|6|Stück:70|krapfen
Donut|420|5|Stück:60|
Muffin|400|6|Stück:90|
Rührkuchen|400|6|Stück:70|kuchen
Käsekuchen|260|7|Stück:120|kuchen
Apfelstrudel|240|3|Stück:150|
Obstkuchen|200|3|Stück:120|kuchen
Baklava|430|6|Stück:30|
Eis (Milcheis)|210|3.5|Kugel:60|eiscreme
Sorbet|130|0.3|Kugel:60|eis
Kartoffelchips|540|6|Handvoll:30,Tüte:175|chips
Tortilla-Chips|500|7|Handvoll:30|nachos
Salzstangen|380|10|Handvoll:30|
Popcorn (gesalzen)|480|9|Portion:50|
Reiswaffel mit Schokolade|480|7|Stück:17|
#Getränke
Wasser|0|0|Glas:250|
Kaffee schwarz|2|0.2|Tasse:200|
Cappuccino|35|2|Tasse:200|
Latte Macchiato|45|2.6|Glas:300|
Tee (ungesüßt)|1|0|Tasse:250|
Orangensaft|45|0.7|Glas:200|saft
Apfelsaft|45|0.1|Glas:200|saft
Apfelschorle|24|0|Glas:300|schorle
Cola|42|0|Glas:330,Flasche:500|
Cola zero|0|0|Glas:330|light
Limonade|40|0|Glas:330|fanta,sprite
Eistee|30|0|Glas:330|
Energydrink|45|0|Dose:250|red bull
Energydrink zuckerfrei|3|0|Dose:250|
Sportgetränk (isotonisch)|25|0|Flasche:500|
Proteinshake mit Wasser|120|24|Shake (30 g Pulver):330|eiweißshake
Proteinshake mit Milch|90|9|Shake:330|eiweißshake
Proteinpulver|380|78|Messlöffel:30|whey
Smoothie|55|0.6|Flasche:250|
Malzbier|45|0.4|Flasche:330|
#Proteinshakes (Pulver)
ESN Designer Whey|375|76|Messlöffel (30 g):30|esn designer whey protein shake pulver
ESN Isoclear Whey Isolate|346|82|Messlöffel (30 g):30|esn isoclear clear whey isolate shake pulver
ESN Vegan Designer Protein|357|76|Messlöffel (35 g):35|esn vegan designer protein shake pulver
More Nutrition Total Protein|380|74|Portion (30 g):30|more nutrition total protein shake pulver whey
More Nutrition Total Vegan Protein|345|83|Portion (30 g):30|more nutrition total vegan protein shake pulver
Rocka Whey Isolate|368|82|Portion (30 g):30|rocka nutrition whey isolate protein shake pulver
Rocka Yum Yum Whey|385|73|Portion (30 g):30|rocka nutrition yum yum whey protein shake pulver
Rocka No Whey (vegan)|380|70|Portion (30 g):30|rocka nutrition no whey vegan protein shake pulver
Bulk Pure Whey Protein|377|73|Messlöffel (30 g):30|bulk pure whey protein shake pulver
Bulk Clear Whey Isolate|343|80|Messlöffel (25 g):25|bulk clear whey isolate shake pulver
Bulk Vegan Protein Powder|365|70|Messlöffel (35 g):35|bulk vegan protein powder shake pulver
#Alkohol
Pils / Helles|42|0.5|Flasche (0,5 l):500,Flasche (0,33 l):330,Maß:1000|bier,lager
Weizenbier|45|0.5|Glas (0,5 l):500|bier,weißbier,hefe
Export / Dunkles|46|0.5|Flasche (0,5 l):500|bier
Kölsch|40|0.5|Stange (0,2 l):200|bier
Alt|42|0.5|Glas (0,25 l):250|bier
Radler|40|0.3|Flasche (0,5 l):500|alster,bier
Alkoholfreies Bier|25|0.4|Flasche (0,5 l):500|bier 0,0
Alkoholfreies Weizen|25|0.4|Flasche (0,5 l):500|bier 0,0
Cider|45|0|Flasche (0,33 l):330|apfelwein
Rotwein|85|0.1|Glas (0,2 l):200,Glas (0,1 l):100|wein
Weißwein|80|0.1|Glas (0,2 l):200,Glas (0,1 l):100|wein
Roséwein|80|0.1|Glas (0,2 l):200|wein
Weinschorle|40|0|Glas (0,4 l):400|schorle,wein
Sekt|85|0.1|Glas (0,1 l):100|
Prosecco|80|0.1|Glas (0,1 l):100|
Aperol Spritz|85|0|Glas:200|spritz
Hugo|80|0|Glas:200|
Gin Tonic|70|0|Glas:250|longdrink
Wodka-Energy|75|0|Glas:300|longdrink
Cuba Libre|80|0|Glas:300|longdrink,rum cola
Whisky-Cola|80|0|Glas:300|longdrink
Mojito|90|0|Glas:300|cocktail
Caipirinha|125|0|Glas:200|cocktail
Piña Colada|180|0.5|Glas:250|cocktail
Long Island Iced Tea|110|0|Glas:300|cocktail
Wodka|230|0|Shot (2 cl):20,Doppelt (4 cl):40|vodka,schnaps
Whisky|250|0|Shot (2 cl):20,Doppelt (4 cl):40|whiskey
Rum|230|0|Shot (2 cl):20|
Gin|260|0|Shot (2 cl):20|
Tequila|230|0|Shot (2 cl):20|
Kräuterlikör|250|0|Shot (2 cl):20|jägermeister
Raki / Ouzo|290|0|Shot (2 cl):20,Glas (4 cl):40|
Sahnelikör|320|2.5|Glas (4 cl):40|baileys
Glühwein|95|0|Becher:200|
#McDonald's
=Hamburger (McDonald's)|259|13|mcdonalds,mcd
=Cheeseburger (McDonald's)|307|16|mcdonalds,mcd
=Double Cheeseburger (McDonald's)|460|27|mcdonalds,mcd
=Big Mac|545|27|mcdonalds,mcd
=Hamburger Royal TS|536|30|mcdonalds,mcd
=Hamburger Royal Cheese|549|33|mcdonalds,mcd
=Double Hamburger Royal Cheese|800|54|mcdonalds,mcd
=Big Tasty Bacon|912|49|mcdonalds,mcd
=McDouble Chili Cheese|435|26|mcdonalds,mcd
=Chickenburger (McDonald's)|293|11|mcdonalds,mcd
=McChicken|451|18|mcdonalds,mcd
=McCrispy|525|24|mcdonalds,mcd
=McVeggie TS|449|20|mcdonalds,mcd
=Fish Filet Classic|393|17|mcdonalds,mcd,filet o fish
=6 Chicken McNuggets|267|16|mcdonalds,mcd,nuggets
=9 Chicken McNuggets|401|24|mcdonalds,mcd,nuggets
=20 Chicken McNuggets|892|54|mcdonalds,mcd,nuggets
=6 McPlant Nuggets|284|13|mcdonalds,mcd,nuggets,vegan
=McWrap Veggie Honig-Senf|487|20|mcdonalds,mcd
=Pommes klein (McDonald's)|231|2.8|mcdonalds,mcd,fritten
=Pommes mittel (McDonald's)|329|3.9|mcdonalds,mcd,fritten
=Pommes groß (McDonald's)|463|5.5|mcdonalds,mcd,fritten
=Big Chicken Salad|280|14|mcdonalds,mcd,salat
=McMuffin Bacon & Egg|297|17|mcdonalds,mcd,frühstück
=McMuffin Sausage & Egg|417|25|mcdonalds,mcd,frühstück
=Big Morning Farmer|534|26|mcdonalds,mcd,frühstück
=McFlurry Original|197|4.8|mcdonalds,mcd,eis
=McSundae mit Schoko-Sauce|285|5.5|mcdonalds,mcd,eis
=Milchshake Vanille 0,4 l (McDonald's)|313|8.1|mcdonalds,mcd
=Heiße Apfeltasche|228|2.3|mcdonalds,mcd
=Mayonnaise 20 ml (McDonald's)|141|0.2|mcdonalds,mcd,mayo
=Ketchup 20 ml (McDonald's)|28|0.4|mcdonalds,mcd
#Burger King
=Whopper|613|27.3|burger king,bk
=Double Whopper|846|47.1|burger king,bk
=Whopper Jr.|315|13.4|burger king,bk
=Plant-based Whopper|565|24.9|burger king,bk,vegan
=Big King|501|26.5|burger king,bk
=Big King XXL|940|53.7|burger king,bk
=Bacon King|1026|59.7|burger king,bk
=Hamburger (Burger King)|267|13.3|burger king,bk
=Cheeseburger (Burger King)|307|15.6|burger king,bk
=Chili Cheese Burger|381|15.7|burger king,bk
=Crispy Chicken|493|16.2|burger king,bk
=Long Chicken|595|22.1|burger king,bk
=4 Chicken Tenders|488|33|burger king,bk
=6er King Nuggets|271|15.7|burger king,bk,nuggets
=9er King Nuggets|407|23.6|burger king,bk,nuggets
=6er Chili Cheese Nuggets|318|10.1|burger king,bk,nuggets
=6er Flame Wings|523|50|burger king,bk,chicken wings
=Kleine King Pommes|243|3.1|burger king,bk,fritten
=Mittlere King Pommes|313|3.9|burger king,bk,fritten
=Große King Pommes|429|5.4|burger king,bk,fritten
=6er Onion Rings|171|2.8|burger king,bk,zwiebelringe
=King Shake Schoko Medium|440|8.6|burger king,bk
=King Sundae Schoko|227|4.6|burger king,bk,eis
#PrepMyMeal (kcal von der Packung, Eiweiß teils geschätzt)
=Butter Chicken (prepmymeal)|618|45|prepmymeal,meal prep|500
=Protein-Pasta All'Alfredo (prepmymeal)|582|60|prepmymeal,meal prep|500
=Protein Pasta Bolognese (prepmymeal)|630|50|prepmymeal,meal prep|500
=Protein Pasta mit Paprika-Frischkäse (prepmymeal)|590|50|prepmymeal,meal prep|500
=Hähnchen Fajita Bowl (prepmymeal)|585|50|prepmymeal,meal prep|500
=Chili con Carne (prepmymeal)|600|45|prepmymeal,meal prep|500
=Hähnchen mit Reis & Brokkoli (prepmymeal)|605|50|prepmymeal,meal prep|500
=Hähnchen Joghurt-Curry (prepmymeal)|455|45|prepmymeal,meal prep|500
=Lachs mit Reis & grünen Bohnen (prepmymeal)|630|35|prepmymeal,meal prep|500
=Mac & Cheese mit Hähnchen (prepmymeal)|790|55|prepmymeal,meal prep|500
=Noodles Asian Style (prepmymeal)|507|48|prepmymeal,meal prep|500
=Reisnudeln mit Hähnchen & Wokgemüse (prepmymeal)|720|45|prepmymeal,meal prep|500
=Protein-Pizza Chicken & Peppers (prepmymeal)|885|60|prepmymeal,pizza|500
`;
/* parst die Liste in Einträge: { n, k, p, por: [[Name, g]], c: Kategorie, q: Suchtext } */
const norm = (s) => String(s).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z0-9 ]/g, " ");
const FOODS = (() => {
  const out = [];
  let cat = "";
  for (const line of FOOD_SRC.split("\n")) {
    const l = line.trim();
    if (!l) continue;
    if (l[0] === "#") { cat = l.slice(1); continue; }
    if (l[0] === "=") {
      // Markenartikel: Werte je Stück (je Portion), optional Gewicht der Portion
      const [n, k, p, al, g] = l.slice(1).split("|");
      out.push({ n, k: +k, p: +p, c: cat.replace(/ \(.*\)/, ""), unit: true, g: +g || 0, por: [["Stück", 1]], q: norm(n + " " + (al || "").replace(/,/g, " ")), est: /prepmymeal/i.test(cat) });
      continue;
    }
    const [n, k, p, por, al] = l.split("|");
    out.push({ n, k: +k, p: +p, c: cat, ml: /Getränke|Alkohol/.test(cat) || /milch \d|drink|kefir|ayran|buttermilch|kakao|laktosefreie milch/i.test(n), por: [...(por || "").matchAll(/([^:]+?):(\d+(?:\.\d+)?)(?:,|$)/g)].map((m) => [m[1].trim(), +m[2]]), q: norm(n + " " + (al || "").replace(/,/g, " ")) });
  }
  return out;
})();

/* Suche: alle Wörter müssen vorkommen; Treffer am Namensanfang zuerst, dann am Wortanfang, dann kürzere Namen */
function foodSearch(q, own = []) {
  const t = norm(q).split(" ").filter(Boolean);
  if (!t.length) return [];
  const pool = own.map((f, i) => ({ ...f, own: i, q: norm(f.n) })).concat(FOODS);
  const raw = String(q).toLowerCase().trim(), hits = [];
  for (const f of pool) {
    if (!t.every((w) => f.q.includes(w))) continue;
    const nn = norm(f.n), sc = (nn === t.join(" ") ? -3 : 0) + (f.own != null ? -0.3 : 0) + (nn.startsWith(t[0]) ? 0 : (" " + nn).includes(" " + t[0]) ? 1 : 2) + nn.length / 200 - (f.n.toLowerCase().includes(raw) ? 0.6 : 0);
    hits.push([sc, f]);
  }
  return hits.sort((a, b) => a[0] - b[0]).slice(0, 14).map((h) => h[1]);
}
