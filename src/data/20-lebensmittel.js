/* ============ Lebensmittel-Liste für die Suche ============
   Je Zeile: Name | kcal | Eiweiß g | Kohlenhydrate g | Fett g (je 100 g bzw. 100 ml) | Portionen (Name:Gramm, durch Komma) | Suchwörter
   Markenartikel (Zeile beginnt mit =): Name | kcal | Eiweiß | Kohlenhydrate | Fett (je Stück) | Suchwörter | Gewicht g
   Gerundete Richtwerte aus üblichen Nährwerttabellen und typischen Packungsangaben; Getränke je 100 ml.
   Gerichte (Döner, Pizza …) sind Durchschnittswerte – echte Portionen schwanken stark.
   Proteinshakes: Pulver je 100 g nach Herstellerangaben einer typischen Sorte (01.12.2026) – je nach Geschmack ±5 %. */
const FOOD_SRC = `
#Brot & Backwaren
Vollkornbrot|220|8|41|1.5|Scheibe:50|schwarzbrot,brot
Roggenmischbrot|215|7|43|1.2|Scheibe:45|graubrot,brot
Weizenmischbrot|240|8|47|1.5|Scheibe:40|
Toastbrot (Weizen)|260|8|48|4|Scheibe:25|toast
Vollkorntoast|245|9|42|4.5|Scheibe:28|toast
Pumpernickel|190|5|38|1|Scheibe:40|
Knäckebrot|360|10|68|2|Scheibe:10|
Brötchen (Weizen)|270|9|54|1.5|Stück:55|semmel,schrippe,weck
Vollkornbrötchen|250|9|45|2.5|Stück:60|semmel
Laugenbrezel|280|8|56|2|Stück:80|brezel,breze
Laugenbrötchen|285|9|55|3|Stück:70|
Croissant|410|8|45|21|Stück:60|
Baguette|260|9|52|1.5|Stück (1/4):60|
Ciabatta|255|9|50|2.5|Stück:80|
Fladenbrot|260|9|51|2|Viertel:100|pide
Vollkorn-Wrap|300|9|48|7|Stück:60|tortilla
Weizen-Tortilla|310|8|51|8|Stück:60|wrap
Reiswaffel|385|8|80|3|Stück:8|
Maiswaffel|380|8|79|2.5|Stück:7.5|maiswaffeln,corn cakes
Zwieback|400|10|74|5|Scheibe:10|
Bagel|265|10|51|1.5|Stück:90|
Burger-Brötchen|280|9|50|5|Stück:60|bun
Glutenfreies Brot|240|3|45|5|Scheibe:40|gf
Dinkelbrot|235|9|43|2|Scheibe:50|dinkel
Dinkelbrötchen|255|10|48|2.5|Stück:60|semmel,dinkel
Roggenbrot|200|6|40|1.2|Scheibe:50|
Mehrkornbrot|235|9|40|4|Scheibe:50|körnerbrot
Sonnenblumenkernbrot|265|10|38|8|Scheibe:50|körnerbrot
Eiweißbrot|260|22|7|15|Scheibe:50|proteinbrot,low carb
Toastbrötchen|275|9|50|4|Stück:55|
Mehrkornbrötchen|275|11|45|5|Stück:70|körnerbrötchen
Kürbiskernbrötchen|290|12|41|8|Stück:75|
Käsebrötchen (überbacken)|300|13|42|8.5|Stück:80|
Mohnbrötchen|285|10|50|5|Stück:60|
Sesambrötchen|290|10|49|5.5|Stück:60|
Milchbrötchen|330|9|55|8|Stück:40|
Laugenstange|280|8|55|2.5|Stück:80|
Laugencroissant|400|8|42|22|Stück:70|
Buttercroissant|420|8|44|23|Stück:60|
Brioche|360|8|50|14|Scheibe:35|
Hefezopf|330|8|52|9|Scheibe:50|
Rosinenbrötchen|285|8|54|4|Stück:60|
Fladenbrot (Pide)|265|9|52|2|Viertel:100|türkisch
Naan|300|9|50|7|Stück:90|indisch
Pita|275|9|55|1.2|Stück:60|
Simit|330|10|58|6|Stück:100|türkisch,sesamring
Focaccia|300|7|44|10|Stück:90|
Grissini|410|12|70|9|Stück:6|
Pinsa-/Pizzaboden|270|8|52|3|Stück:200|
Low-Carb-Wrap|240|17|15|9|Stück:40|protein wrap
Vollkorn-Knäckebrot|340|11|58|2|Scheibe:12|
Dinkel-Knäckebrot|370|13|60|7|Scheibe:12|
Pumpernickel-Taler|190|5|38|1|Stück:15|
Glutenfreie Brötchen|245|3|45|5|Stück:60|gf
Toastbrot (glutenfrei)|250|3|46|6|Scheibe:30|gf
Paniermehl|360|12|72|2|EL:10|semmelbrösel
#Getreide, Nudeln, Reis, Kartoffeln
Haferflocken|370|13|59|7|EL:10,Portion:50|oats
Müsli ohne Zucker|360|10|60|7|Portion:60|
Knuspermüsli|440|9|63|16|Portion:50|crunchy
Cornflakes|375|7|84|0.9|Portion:30|
Schoko-Cerealien|390|8|78|4|Portion:30|
Reis (roh)|350|7|78|0.6|Portion:75|
Reis (gekocht)|130|2.7|28|0.3|Portion:200|
Vollkornreis (roh)|350|8|74|2.5|Portion:75|naturreis
Basmatireis (gekocht)|130|3|28|0.4|Portion:200|
Nudeln (roh)|355|12|71|1.5|Portion:100|pasta,spaghetti
Nudeln (gekocht)|150|5|30|0.8|Portion:250|pasta,spaghetti
Vollkornnudeln (roh)|350|13|64|2.5|Portion:100|pasta
Vollkornnudeln (gekocht)|140|6|26|1|Portion:250|pasta
Eiernudeln (gekocht)|155|5.5|28|2|Portion:250|
Spätzle (gekocht)|165|6|28|3|Portion:250|
Gnocchi|155|4|33|0.5|Portion:200|
Couscous (roh)|360|12|72|1.5|Portion:70|
Couscous (gekocht)|112|4|23|0.2|Portion:200|
Bulgur (roh)|350|12|69|1.5|Portion:70|
Bulgur (gekocht)|85|3|17|0.2|Portion:200|
Quinoa (roh)|370|14|64|6|Portion:70|
Quinoa (gekocht)|120|4.4|21|1.9|Portion:180|
Hirse (roh)|355|10|69|4|Portion:70|
Grieß (roh)|330|11|69|1|EL:12|
Mehl (Weizen)|340|10|71|1|EL:10|
Kartoffeln (gekocht)|75|2|16|0.1|Stück:80,Portion:250|
Süßkartoffel (gegart)|90|2|20|0.2|Stück:200|
Kartoffelpüree (zubereitet)|90|2|13|3.5|Portion:200|stampf
Bratkartoffeln|150|3|19|7|Portion:200|
Pommes frites|290|3.5|36|14|Portion klein:120,Portion groß:200|fritten
Kroketten|200|3|24|10|Stück:20|
Kartoffelsalat (mit Mayo)|180|2|13|13|Portion:200|
Kartoffelsalat (Essig-Öl)|110|2|14|5|Portion:200|
Reisnudeln (gekocht)|110|1|25|0.2|Portion:200|
Polenta (gekocht)|70|1.5|15|0.3|Portion:200|
Kernige Haferflocken|370|13|59|7|EL:10,Portion:50|oats
Zarte Haferflocken|370|13|59|7|EL:10,Portion:50|oats
Glutenfreie Haferflocken|370|13|59|7|EL:10,Portion:50|gf,oats
Haferkleie|360|17|47|9|EL:10|
Overnight Oats (fertig)|150|6|20|4.5|Becher:200|
Porridge mit Milch (zubereitet)|110|4.5|15|3|Schale:250|haferbrei
Granola|460|9|61|19|Portion:50|knuspermüsli
Protein-Müsli|380|30|37|10|Portion:50|
Früchtemüsli|350|8|65|5|Portion:60|
Bircher Müsli|120|4|17|4|Schale:200|
Dinkelflocken|350|13|63|2.5|Portion:50|
Puffreis|380|7|84|1|Portion:20|
Popcorn-Mais (roh)|370|11|64|4.5|Portion:30|
Wildreis (roh)|355|14|71|1|Portion:75|
Risottoreis (roh)|350|7|78|0.6|Portion:80|arborio
Jasminreis (gekocht)|130|2.7|28|0.3|Portion:200|
Milchreis (roh)|350|7|78|0.6|Portion:60|
Parboiled-Reis (gekocht)|125|2.8|27|0.4|Portion:200|
Reis im Kochbeutel (gekocht)|130|2.7|28|0.3|Beutel:250|
Gnocchi (gebraten)|190|4|33|4.5|Portion:200|
Schupfnudeln|170|4.5|33|2|Portion:200|
Spätzle (roh)|360|13|70|3|Portion:80|
Eiernudeln (roh)|360|13|68|3.5|Portion:80|bandnudeln
Linsennudeln (roh)|340|25|50|2|Portion:80|protein pasta
Kichererbsennudeln (roh)|350|21|54|5|Portion:80|
Proteinnudeln (roh)|340|35|35|3|Portion:80|protein pasta
Glasnudeln (gekocht)|90|0.1|22|0.1|Portion:200|
Udon-Nudeln (gekocht)|130|3.5|26|0.5|Portion:200|
Soba-Nudeln (gekocht)|100|5|21|0.1|Portion:200|
Tortellini mit Käsefüllung (gekocht)|230|9|33|6.5|Portion:200|
Ravioli (frisch, gekocht)|220|9|31|7|Portion:200|
Lasagneplatten (roh)|355|12|71|1.5|Platte:20|
Kartoffeln (roh)|75|2|16|0.1|Stück:100|
Pellkartoffeln|75|2|16|0.1|Stück:100|
Salzkartoffeln|75|2|16|0.1|Portion:200|
Ofenkartoffel|95|2.5|20|0.1|Stück:250|
Kartoffelecken (Ofen)|160|2.5|23|6|Portion:150|wedges
Rösti|190|2.5|23|10|Stück:80|
Kartoffelpuffer|210|3|24|11|Stück:80|reibekuchen
Kartoffelknödel|115|2.5|25|0.3|Stück:80|klöße
Semmelknödel|180|6|30|4|Stück:80|
Süßkartoffel-Pommes|190|2|28|8|Portion:150|
Pommes (Ofen)|165|2.5|25|6|Portion:150|backofen pommes
Hirse (gekocht)|120|3.5|23|1|Portion:200|
Buchweizen (roh)|345|12|70|2.5|Portion:75|
Amaranth (roh)|370|14|65|7|Portion:50|
Polenta (roh)|360|8|78|1.2|Portion:60|maisgrieß
Grünkern (roh)|330|11|63|2.5|Portion:75|
Weizenmehl Type 405|345|10|72|1|EL:10|mehl
Vollkornmehl|320|12|60|2|EL:10|
Dinkelmehl|340|12|68|1.8|EL:10|
Speisestärke|350|0.4|86|0|EL:10|maisstärke
#Milch & Milchprodukte
Milch 1,5 %|47|3.4|4.8|1.5|Glas:200,Schuss:20|
Milch 3,5 %|64|3.3|4.8|3.5|Glas:200,Schuss:20|vollmilch
Laktosefreie Milch 1,5 %|47|3.4|4.8|1.5|Glas:200|
Buttermilch|38|3.5|4|0.5|Glas:200|
Kakao (fertig)|75|3.5|10|1.8|Glas:250|kakaomilch
Kefir|60|3.4|4|3.5|Glas:200|
Ayran|35|1.7|2.5|1.8|Glas:250|
Naturjoghurt 1,5 %|50|4|4.5|1.5|Becher:150,EL:15|joghurt,joghurt
Naturjoghurt 3,5 %|65|3.8|4.5|3.5|Becher:150,EL:15|joghurt,joghurt
Griechischer Joghurt 10 %|125|4.5|4|10|EL:20,Becher:150|
Fruchtjoghurt|95|3.5|14|2.5|Becher:150|
Skyr|63|11|4|0.2|Becher:150,Portion:250|
Magerquark|67|12|4|0.3|EL:20,Portion:250|quark,quark
Speisequark 20 %|110|12|3|5|Portion:150|quark,quark
Speisequark 40 %|160|11|3|11.5|Portion:150|quark
Körniger Frischkäse (Hüttenkäse)|90|12|2.6|4|Becher:200,EL:30|cottage,huttenkase,körniger
Proteinpudding|75|10|6|1.5|Becher:200|
Pudding (Fertig)|105|3|17|3|Becher:125|
Milchreis (fertig)|110|3.5|17|3|Becher:200|
Gouda|350|25|0|27|Scheibe:25|käse,käse
Emmentaler|380|28|0|30|Scheibe:25|käse
Edamer|330|26|0|23|Scheibe:25|käse
Butterkäse|320|21|0|25|Scheibe:25|
Mozzarella|250|18|1|19|Kugel:125|
Mozzarella light|165|19|1|9.5|Kugel:125|
Feta|260|17|0.7|21|Portion:50|schafskäse
Hirtenkäse|270|17|1|22|Portion:50|
Halloumi|320|22|2|25|Portion:60|grillkäse
Parmesan|400|35|0|29|EL:5|
Camembert|300|20|0|24|Portion:30|
Frischkäse Doppelrahm|250|5|3|24|EL:20|philadelphia
Frischkäse light|130|9|4|7|EL:20|
Harzer Käse|110|28|0|0.5|Portion:50|
Schmand|240|2.7|3.5|24|EL:15|
Saure Sahne|115|3|3.5|10|EL:15|
Sahne (Schlagsahne)|310|2.4|3.2|32|EL:15,Becher:200|
Crème fraîche|290|2.5|2.5|30|EL:15|
Butter|740|0.7|0.6|82|TL:5,Portion:10|
Halbfettbutter|360|0.7|0.5|40|TL:5|
Margarine|720|0.2|0.4|80|TL:5|
Milch 0,3 % (Magermilch)|35|3.4|4.9|0.3|Glas:200|
Laktosefreie Milch 3,5 %|65|3.3|4.7|3.5|Glas:200|
H-Milch 1,5 %|47|3.4|4.9|1.5|Glas:200|
Proteinmilch / Milchdrink (high protein)|60|8|5|1|Flasche:330|protein drink
Kakao mit fettarmer Milch|65|3.5|10|1.4|Glas:250|
Schoko-Milchdrink|75|3.4|11|1.8|Flasche:330|
Eiskaffee-Milchgetränk|65|3|9|1.6|Becher:250|caffè latte to go
Joghurt 0,1 %|35|4.5|4|0.1|Becher:150|magerjoghurt
Griechischer Joghurt 2 %|70|8|4|2|Becher:150|
Skyr mit Frucht|75|8|10|0.2|Becher:150|
High-Protein-Joghurt|60|10|4|0.3|Becher:200|protein joghurt
High-Protein-Pudding|75|10|6|1.2|Becher:200|protein pudding
High-Protein-Quark (mit Frucht)|70|10|6|0.4|Becher:200|protein quark
Quarkspeise mit Frucht|120|6|15|4|Becher:150|
Joghurt mit Müsli (Becher)|130|4.5|19|4|Becher:150|
Lassi (süß)|80|3|13|1.8|Glas:250|indisch
Trinkjoghurt|75|3|12|1.5|Flasche:250|
Grießpudding|105|3.5|16|3|Becher:125|
Schokopudding|110|3.2|17|3|Becher:125|
Vanillepudding|100|3.1|16|2.8|Becher:125|
Panna Cotta|240|3|20|17|Portion:100|
Tiramisu|280|5|26|17|Portion:120|
Mascarpone|430|4.5|3.5|44|EL:20|
Ricotta|150|8.5|3.5|11|EL:20|
Hüttenkäse light|70|12|2.5|1.5|Becher:200|körniger frischkäse
Burrata|265|15|1|23|Stück:125|
Gorgonzola|355|19|0|31|Portion:30|
Brie|340|20|0|28|Portion:30|
Bergkäse|405|29|0|32|Scheibe:25|
Cheddar|405|25|1|33|Scheibe:25|
Leerdammer|355|27|0|27|Scheibe:25|
Tilsiter|350|26|0|27|Scheibe:25|
Leichter Schnittkäse (16 % Fett)|270|31|0|16|Scheibe:25|light käse
Ziegenkäse (Frischkäse)|270|16|1|22|Portion:30|ziegenfrischkäse
Grillkäse|300|21|1|24|Stück:80|
Reibekäse (Pizza-Mix)|340|25|0.5|27|EL:10|geriebener käse
Schmelzkäse-Scheiben|270|12|6|22|Scheibe:20|scheibletten
Kräuterquark|140|8|4|10|EL:30|
Hirtenkäse light|180|18|1|11|Portion:50|
Paneer|290|19|3|22|Portion:100|indisch
Labneh|170|6|4|14|EL:30|
Sprühsahne|250|2|9|23|Portion:15|
Kochsahne 15 %|160|3|4|15|EL:15|
Schlagsahne light|190|2.5|4|18|EL:15|
Ghee|900|0|0|99.8|TL:5|butterschmalz
Kondensmilch 7,5 %|130|6.5|10|7.5|TL:5|kaffeesahne
Kaffeesahne 10 %|120|3.1|4|10|Portion:10|
Milchschaum (Vollmilch)|65|3.3|4.8|3.5|Portion:100|
#Pflanzliche Alternativen
Sojadrink|39|3.3|2.5|1.8|Glas:200|sojamilch
Haferdrink|45|0.5|6.5|1.5|Glas:200|hafermilch
Mandeldrink|20|0.5|0.5|1.5|Glas:200|mandelmilch
Sojajoghurt natur|50|4|2.5|2.3|Becher:150|
Kokosjoghurt|110|1|6|8.5|Becher:150|
Tofu natur|120|13|1.5|7|Portion:150|
Räuchertofu|160|16|2|9|Portion:100|
Tempeh|190|19|8|10|Portion:100|
Seitan|140|25|5|2|Portion:100|
Veggie-Burger-Patty|210|16|9|12|Stück:110|
Veggie-Hack|180|17|6|8|Portion:100|
Veggie-Nuggets|230|13|18|12|Stück:20|
Vegane Wurst-Aufschnitt|200|14|5|14|Scheibe:15|
Edamame|120|11|7|5|Portion:100|
Erbsendrink|45|3|1|2.5|Glas:200|
Reisdrink|50|0.3|10|1|Glas:200|
Kokosdrink|20|0.2|2|1|Glas:200|
Sojadrink ohne Zucker|33|3.3|0.2|1.8|Glas:200|
Barista-Haferdrink|60|1|7|3|Glas:200|
Veganer Käse (Scheiben)|280|0.5|22|21|Scheibe:20|
Veganer Frischkäse|220|5|8|19|EL:20|
Vegane Butter|720|0|0.5|80|TL:5|pflanzenmargarine
Seidentofu|55|5.5|1.5|3|Portion:150|
Sojaschnetzel (trocken)|340|50|14|1.5|Portion:40|tvp
Lupinen-Filet|160|15|5|8|Portion:100|
Veggie-Schnitzel|220|15|16|10|Stück:100|
Veggie-Bratwurst|230|15|5|16|Stück:75|
Vegane Hähnchen-Stücke|160|20|5|6|Portion:100|veggie chicken
Falafel-Bällchen (TK)|230|7|24|11|Stück:20|
Vegane Mayonnaise|560|0|4|60|EL:15|
Hafer-Cuisine|150|1|7|13|EL:15|pflanzensahne
Sojajoghurt mit Frucht|80|3.5|11|2|Becher:150|
Proteinpudding vegan|80|8|7|2|Becher:200|
#Eier
Ei (gekocht)|140|13|0.7|10|Stück:60|eier
Rührei (mit Butter)|200|12|1.5|15|Portion (2 Eier):130|eier
Spiegelei|190|13|0.8|14|Stück:55|eier
Omelett (2 Eier)|170|11|1.5|12.5|Stück:140|eier
Eiklar|50|11|0.7|0.2|Stück:35|eiweiß
Ei (roh, M)|140|12.5|0.5|9.5|Stück:55|
Eigelb|330|16|0.5|29|Stück:18|
Pochiertes Ei|140|12.5|0.5|9.5|Stück:55|
Eiersalat|220|7|2|20|EL:30|
Eier-Muffins (Gemüse)|160|11|3|11|Stück:60|
Flüssigei|140|12.5|0.5|9.5|Portion:100|
Russisches Ei|190|9|3|16|Hälfte:35|
#Fleisch & Geflügel
Hähnchenbrust (roh)|110|23|0|1.5|Stück:150|chicken,huhn,hähnchen
Hähnchenbrust (gebraten)|165|31|0|3.6|Stück:120|chicken,huhn,hähnchen
Hähnchenschenkel (mit Haut)|215|18|0|15|Stück:200|keule
Putenbrust (roh)|105|24|0|1|Stück:150|truthahn
Putenbrust (gebraten)|150|30|0|2.5|Stück:120|
Rinderhack (mager)|150|21|0|7|Portion:125|hackfleisch
Rinderhack (normal)|250|18|0|19|Portion:125|hackfleisch
Gemischtes Hack|260|18|0|21|Portion:125|hackfleisch
Rindersteak (Hüfte)|120|22|0|4|Stück:200|steak
Rindersteak (Entrecôte)|200|20|0|13|Stück:250|steak
Rinderroulade|160|21|2|7|Stück:180|
Gulasch (Rind)|150|17|4|7.5|Portion:250|
Lammfleisch (mager)|200|20|0|14|Portion:150|
Lammkotelett|280|17|0|23|Stück:80|
Schweinefilet|120|22|0|3|Stück:150|
Schweineschnitzel (natur)|110|22|0|2|Stück:150|schnitzel
Wiener Schnitzel (paniert)|240|16|12|12|Stück:180|schnitzel
Schweinebauch|380|14|0|35|Portion:150|
Kotelett (Schwein)|190|20|0|12|Stück:200|
Kalbsschnitzel|105|21|0|1.5|Stück:150|
Hähnchen-Nuggets|260|15|14|15|Stück:20|nuggets
Chicken Wings|240|19|1|16|Stück:40|
Döner-Fleisch (Kalb/Hähnchen)|215|18|3|14|Portion:150|
Frikadelle|240|15|8|17|Stück:90|bulette,fleischpflanzerl
Hähnchenschenkel ohne Haut (gegart)|175|26|0|8|Stück:120|
Hähnchenkeule (gegrillt)|215|25|0|13|Stück:180|
Hähnchen (Brathähnchen halb)|210|24|0|13|Hälfte:300|grillhähnchen
Hähnchen-Innenfilet (roh)|105|23|0|1.2|Portion:150|
Hähnchengeschnetzeltes (gebraten)|155|25|1|6|Portion:150|
Pute (Geschnetzeltes, gebraten)|150|27|0.5|4.5|Portion:150|
Putenhack|150|20|0|8|Portion:125|
Putenschnitzel (gebraten)|145|30|0|3|Stück:150|
Ente (gebraten)|335|19|0|28|Portion:150|
Gänsebraten|340|25|0|27|Portion:150|
Rinderfilet|125|21|0|4.5|Stück:180|
Rumpsteak|160|22|0|8|Stück:200|
Rinderhack 5 %|125|21|0|5|Portion:125|tatar
Tatar|115|21|0.5|3.5|Portion:100|
Rinderbraten|190|28|0|8.5|Scheibe:100|sauerbraten
Roastbeef (Aufschnitt)|125|22|1|4|Scheibe:20|
Rinderbrühe (Fleischbrühe)|5|0.6|0.3|0.2|Tasse:250|
Kalbfleisch|120|21|0|4|Portion:150|
Schweinenacken (Steak)|225|18|0|17|Stück:180|
Schweinebraten|210|27|0|11|Scheibe:120|
Pulled Pork|210|24|7|10|Portion:150|
Spareribs|290|20|5|21|Portion:250|rippchen
Kassler|135|21|0.5|5.5|Scheibe:100|
Schweinemedaillons|125|22|0|4|Stück:60|
Schnitzel (paniert, Pute/Hähnchen)|220|20|13|10|Stück:150|
Cordon bleu|260|18|12|16|Stück:200|
Hähnchen-Schnitzel paniert (TK)|230|15|15|12|Stück:100|
Hackbraten|220|16|7|14|Scheibe:120|
Köfte|240|18|5|16|Stück:40|türkisch,frikadelle
Cevapcici|245|16|3|19|Stück:35|
Adana Kebab|260|17|3|20|Spieß:120|türkisch
Lammhack|280|17|0|24|Portion:125|
Wild (Reh, Hirsch)|115|22|0|2.5|Portion:150|
Hähnchen-Gyros (gebraten)|180|23|2|9|Portion:150|
Schweine-Gyros (gebraten)|230|22|2|15|Portion:150|
Leber (Rind, gebraten)|160|24|5|5|Portion:125|
Bacon (knusprig)|470|35|1|36|Scheibe:8|
#Wurst & Aufschnitt
Kochschinken|110|19|1|3.5|Scheibe:20|schinken
Putenbrust-Aufschnitt|100|20|1.5|1.5|Scheibe:15|geflügel
Hähnchenbrust-Aufschnitt|100|20|1.5|1.5|Scheibe:15|geflügel
Rinderschinken|120|22|1|3|Scheibe:15|halal
Lachsschinken|125|21|1|4.5|Scheibe:12|
Roher Schinken|250|25|0.5|17|Scheibe:15|serrano,parma
Salami|380|20|1|32|Scheibe:10|
Geflügelsalami|260|18|1|20|Scheibe:10|
Rindersalami|330|20|1|27|Scheibe:10|halal
Sucuk|360|18|2|32|Scheibe:15|
Mortadella|300|14|1|27|Scheibe:15|
Fleischwurst|280|12|1|25|Portion:100|lyoner
Leberwurst|320|13|2|29|Portion:30|
Teewurst|380|13|0.5|35|Portion:30|
Bratwurst|280|14|1|25|Stück:150|grillwurst,wurst
Currywurst mit Soße|220|8|8|18|Portion:250|
Wiener Würstchen|260|13|1|23|Stück:50|würstchen,wurst
Geflügelwürstchen|200|14|2|15|Stück:50|
Leberkäse|300|12|1|27|Scheibe:120|fleischkäse
Speck|450|13|0.5|45|Scheibe:10|bacon
Kalbsleberwurst light|210|15|2|16|Portion:25|
Hähnchenbrust geräuchert|105|21|1|2|Scheibe:20|
Bierschinken|190|16|1|14|Scheibe:20|
Schinkenwurst|240|13|1|21|Scheibe:20|
Jagdwurst|240|14|1|20|Scheibe:20|
Lyoner|280|12|1|26|Scheibe:20|
Bündnerfleisch|245|39|1|9|Scheibe:5|
Pastrami|130|20|2|4.5|Scheibe:15|
Corned Beef|185|24|1|10|Scheibe:20|
Chorizo|440|24|2|38|Scheibe:5|
Pfefferbeißer|480|26|2|41|Stück:30|
Landjäger|470|28|1|40|Stück:40|
Cabanossi|420|22|2|36|Stück:40|
Weißwurst|280|11|0.5|26|Stück:80|
Thüringer Rostbratwurst|280|14|1|25|Stück:100|
Nürnberger Würstchen|320|14|1|29|Stück:25|
Krakauer|270|16|1|22|Stück:100|
Geflügel-Bratwurst|200|16|2|14|Stück:100|
Geflügelwurst (Aufschnitt)|190|15|1|14|Scheibe:20|
Schinken-Speck-Würfel|300|17|0.5|26|Portion:50|
Hähnchen-Wiener|200|13|2|16|Stück:50|
Leberkäse (Geflügel)|210|14|2|16|Scheibe:100|
Mett|260|17|0.5|21|Portion:50|hackepeter
#Fisch & Meeresfrüchte
Lachsfilet|200|20|0|13|Stück:125|lachs
Räucherlachs|180|22|0|10|Scheibe:20|lachs
Thunfisch (im eigenen Saft)|110|25|0|1|Dose:150|
Thunfisch in Öl|200|25|0|13|Dose:150|
Seelachs|80|18|0|1|Stück:150|alaska
Kabeljau|80|18|0|0.7|Stück:150|dorsch
Forelle|110|20|0|3|Stück:200|
Makrele (geräuchert)|230|20|0|16|Stück:150|
Hering in Tomatensoße|180|14|5|12|Dose:200|
Matjes|260|16|0|21|Stück:60|
Sardinen in Öl|220|24|0|13|Dose:90|
Fischstäbchen|190|13|17|8|Stück:30|
Backfisch|220|14|14|13|Stück:150|
Garnelen|70|16|0|1|Portion:150|shrimps,crevetten
Tintenfisch|80|16|1|1.5|Portion:150|calamari
Calamari (frittiert)|230|12|15|13|Portion:150|
Surimi|100|8|14|0.5|Stück:17|
Thunfisch-Steak|110|24|0|1|Stück:150|
Lachs (Räucherlachs, Stremel)|210|21|0|14|Portion:75|
Lachs (Dose)|140|20|0|7|Dose:150|
Makrele in Tomatensoße|200|13|4|15|Dose:125|
Heilbutt|105|20|0|2.5|Stück:150|
Rotbarsch|105|18|0|3.5|Stück:150|
Pangasius|90|15|0|3|Stück:150|
Tilapia|95|20|0|1.7|Stück:150|
Scholle|85|17|0|1.9|Stück:150|
Zander|85|19|0|0.7|Stück:150|
Dorade|120|20|0|4.5|Stück:200|
Wolfsbarsch|115|20|0|3.5|Stück:200|loup de mer
Sardellen|135|20|0|6|Portion:30|anchovis
Bismarckhering|210|16|2|15|Stück:80|
Brathering|200|16|7|12|Stück:100|
Rollmops|160|14|5|9|Stück:80|
Fischfrikadelle|180|13|11|9|Stück:80|
Fischburger-Patty|210|13|17|10|Stück:90|
Lachs-Burger-Patty|200|17|5|12|Stück:100|
Thunfischsalat|190|14|5|13|Portion:100|
Krabben (Nordsee)|85|18|0|1.5|Portion:100|krabbenbrot
Miesmuscheln|85|12|3|2|Portion:200|
Jakobsmuscheln|90|17|3|1|Portion:100|
Lachskaviar|250|25|4|15|TL:10|
Hering in Sahnesoße|200|10|4|16|Portion:100|
Fischsuppe|60|7|3|2|Teller:300|
#Hülsenfrüchte & Nüsse
Rote Linsen (roh)|340|25|50|2|Portion:70|linsen
Linsen (gekocht)|115|9|17|0.5|Portion:200|
Kichererbsen (Dose)|120|7|15|2.5|Dose (abgetropft):240|
Kidneybohnen (Dose)|100|7|13|0.5|Dose (abgetropft):250|bohnen
Weiße Bohnen (Dose)|90|6|12|0.5|Dose (abgetropft):250|bohnen
Schwarze Bohnen (Dose)|100|7|14|0.5|Dose (abgetropft):250|bohnen
Erbsen (TK)|80|5|10|0.5|Portion:150|
Hummus|250|7|14|18|EL:20|
Falafel|330|13|30|18|Stück:25|
Erdnüsse (geröstet)|600|25|13|49|Handvoll:30|
Erdnussmus|600|25|14|50|EL:15,TL:7|erdnussbutter
Mandeln|600|21|6|52|Handvoll:30|
Walnüsse|650|15|11|65|Handvoll:30|
Haselnüsse|640|15|10|61|Handvoll:30|
Cashewkerne|570|18|30|44|Handvoll:30|
Pistazien|570|20|18|45|Handvoll:30|
Studentenfutter|470|12|40|30|Handvoll:40|
Sonnenblumenkerne|580|21|12|50|EL:10|
Kürbiskerne|560|30|10|45|EL:10|
Chiasamen|490|17|8|31|EL:10|
Leinsamen|480|18|2|42|EL:10|
Sesam|580|18|10|50|EL:10|
Tahin|640|19|10|55|EL:15|sesammus
Linsen (roh)|330|24|50|1.5|Portion:60|
Belugalinsen (gekocht)|120|9|17|0.5|Portion:150|
Kichererbsen (roh)|340|19|49|6|Portion:60|
Kichererbsen (geröstet)|380|20|50|7|Portion:30|snack
Rote Bohnen (gekocht)|115|8|17|0.5|Portion:150|
Weiße Bohnen in Tomatensoße|90|5|13|0.5|Dose:420|baked beans
Mungbohnen (gekocht)|105|7|16|0.4|Portion:150|
Erbsen (Dose)|75|5|11|0.5|Portion:150|
Linsen-Dal|120|6|15|4|Schale:250|dal,indisch
Edamame (geschält)|130|12|5|6|Portion:100|
Erdnüsse (gesalzen)|600|25|12|50|Handvoll:30|
Erdnussflips|520|15|45|30|Portion:30|
Macadamia|720|8|5|76|Handvoll:25|
Paranüsse|660|14|4|66|Stück:4|
Pekannüsse|700|9|5|72|Handvoll:25|
Pinienkerne|670|14|4|68|EL:10|
Kokosraspel|660|6|7|62|EL:5|
Mandelmus|620|24|6|53|EL:15|
Cashewmus|600|18|22|48|EL:15|
Haselnussmus|650|15|6|61|EL:15|
Erdnussbutter (crunchy)|600|25|14|49|EL:15|
Gesalzene Mandeln|610|21|8|53|Handvoll:30|
Nussmischung|620|18|12|54|Handvoll:30|
Trail-Mix mit Schoko|500|11|45|30|Handvoll:40|
Hanfsamen (geschält)|580|31|5|48|EL:10|
#Gemüse
Tomate|18|1|2.6|0.2|Stück:100|
Cherrytomaten|20|1|3|0.2|Handvoll:80|
Gurke|15|0.6|2|0.2|Stück:400,Portion:100|
Paprika|30|1|6|0.3|Stück:150|
Karotte|40|1|8|0.2|Stück:80|möhre,rübe
Brokkoli|34|3|4|0.4|Portion:200|
Blumenkohl|25|2|3|0.3|Portion:200|
Zucchini|17|1|2|0.3|Stück:200|
Aubergine|20|1|3|0.2|Stück:300|
Spinat|23|3|1|0.4|Portion:150|blattspinat
Rahmspinat (TK)|60|2.5|3|4|Portion:200|
Blattsalat|15|1.3|1.5|0.2|Portion:50|kopfsalat
Eisbergsalat|14|1|2|0.2|Portion:80|
Rucola|25|2.6|2|0.7|Portion:30|
Feldsalat|20|2|1|0.4|Portion:50|
Gemischter Salat (ohne Dressing)|20|1|2.5|0.2|Schüssel:150|
Zwiebel|40|1|8|0.2|Stück:80|
Knoblauch|140|6|28|0.5|Zehe:4|
Champignons|20|3|0.5|0.3|Portion:150|pilze
Mais (Dose)|80|3|14|1.2|EL:20,Dose:140|
Grüne Bohnen|30|2|5|0.2|Portion:150|
Rosenkohl|40|4|3.5|0.4|Portion:150|
Grünkohl (zubereitet)|80|4|4|5|Portion:250|
Rotkohl (Glas)|60|1|12|0.5|Portion:150|blaukraut
Sauerkraut|20|1.5|1|0.3|Portion:150|
Weißkohl|25|1.4|4|0.2|Portion:150|
Kohlrabi|25|2|4|0.2|Stück:250|
Lauch|25|2|3.5|0.3|Stück:200|porree
Sellerie|20|1|2.5|0.2|Portion:100|
Spargel|20|2|2|0.2|Portion:250|
Kürbis|25|1|5|0.1|Portion:200|hokkaido
Rote Bete|40|1.5|8|0.1|Stück:100|
Radieschen|15|1|2|0.1|Bund:150|
Avocado|160|2|3.6|15|Stück:150,Hälfte:75|
Oliven|145|1|2|14|Stück:4,Portion:30|
Gemüsemischung (TK)|45|2.5|6|0.5|Portion:200|
Gemüsesticks|30|1|5|0.2|Portion:150|rohkost
Paprika rot|35|1|6|0.4|Stück:150|
Spitzpaprika|30|1|5|0.3|Stück:100|
Peperoni / Chili|35|2|6|0.4|Stück:10|
Fenchel|25|1.2|3|0.3|Stück:250|
Pak Choi|15|1.5|1.5|0.2|Stück:150|
Chinakohl|15|1.2|1.5|0.2|Portion:150|
Wirsing|30|3|3|0.4|Portion:150|
Romanesco|25|2.5|2.5|0.3|Portion:150|
Mangold|20|2|1.5|0.3|Portion:150|
Grüner Spargel|20|2.5|2|0.2|Portion:200|
Erbsenschoten / Zuckerschoten|40|3|6|0.2|Portion:100|
Bohnen (TK, grün)|30|2|4|0.2|Portion:150|
Brokkoli (TK)|30|3|3|0.2|Portion:150|
Spinat (TK, Blatt)|20|2.5|1|0.3|Portion:150|
Pastinake|60|1.3|12|0.4|Stück:150|
Steckrübe|35|1.1|7|0.2|Portion:150|
Petersilienwurzel|40|2.5|6|0.5|Stück:100|
Topinambur|75|2.5|16|0.4|Portion:150|
Okra|30|2|4|0.2|Portion:100|
Artischockenherzen (Glas)|40|2.5|5|0.5|Portion:100|
Getrocknete Tomaten in Öl|210|4|13|15|Stück:10|
Kapern|25|2.5|2|0.6|TL:5|
Gewürzgurken|20|0.5|3.5|0.1|Stück:40|essiggurken
Mixed Pickles|25|1|4|0.2|Portion:50|
Jalapeños (Glas)|30|1|5|0.5|Portion:30|
Rote Zwiebel|40|1.2|8|0.1|Stück:100|
Frühlingszwiebeln|30|1.8|5|0.3|Bund:100|lauchzwiebeln
Schalotten|70|2.5|15|0.1|Stück:30|
Ingwer|80|1.8|16|0.8|Stück:10|
Champignons (gebraten)|60|3.5|1|4.5|Portion:150|
Shiitake|35|2.2|6|0.5|Portion:100|
Austernpilze|35|3.3|4|0.4|Portion:150|
Pfifferlinge|20|1.5|0.5|0.5|Portion:150|
Gegrilltes Gemüse (mit Öl)|80|1.5|6|5.5|Portion:200|antipasti
Ratatouille|60|1.3|6|3.5|Portion:250|
Ofengemüse|85|2|9|4.5|Portion:250|
Krautsalat|70|1.3|7|4|Portion:100|coleslaw
Gurkensalat|45|0.8|3|3.5|Portion:150|
Tomatensalat|60|0.9|3.5|4.5|Portion:150|
Karottensalat|55|0.9|8|2|Portion:100|
Rote-Bete-Salat|65|1.4|10|2|Portion:100|
Bohnensalat|80|3.5|8|3.5|Portion:150|
Kürbis (Hokkaido)|60|1.7|11|0.5|Portion:200|
Maiskolben|95|3.3|17|1.2|Stück:200|
Kohlrabi-Pommes / Gemüsechips|490|5|45|33|Portion:30|gemüsechips
Algen (Nori)|200|40|5|1|Blatt:3|
Kimchi|20|1.5|2.5|0.5|Portion:100|
#Obst
Apfel|52|0.3|12|0.2|Stück:150|
Banane|90|1.1|20|0.2|Stück:120|
Birne|55|0.4|12|0.3|Stück:160|
Orange|47|1|9|0.2|Stück:180|apfelsine
Mandarine|50|0.7|11|0.3|Stück:70|clementine
Kiwi|60|1|11|0.6|Stück:75|
Weintrauben|70|0.7|16|0.3|Handvoll:100|trauben
Erdbeeren|32|0.7|5.5|0.4|Portion:150|
Heidelbeeren|45|0.7|7|0.6|Portion:125|blaubeeren
Himbeeren|35|1.3|5|0.3|Portion:125|
Beerenmischung (TK)|45|1|7|0.4|Portion:100|beeren
Mango|60|0.8|13|0.4|Stück:300|
Ananas|50|0.5|12|0.2|Portion:150|
Wassermelone|30|0.6|7|0.2|Stück:300|melone
Honigmelone|50|0.9|12|0.1|Stück:250|melone
Pfirsich|40|0.8|9|0.1|Stück:150|nektarine
Pflaume|45|0.6|10|0.2|Stück:40|zwetschge
Kirschen|60|1|14|0.3|Handvoll:100|
Granatapfel|80|1.7|17|1|Stück (Kerne):150|
Grapefruit|40|0.8|8|0.1|Hälfte:150|
Datteln (getrocknet)|280|2|65|0.5|Stück:8|
Rosinen|300|3|68|0.6|EL:15|
Getrocknete Aprikosen|250|3|55|0.5|Stück:8|
Apfelmus|75|0.3|17|0.2|Portion:100|
Obstsalat|55|0.7|13|0.2|Schüssel:200|
Apfel (klein)|55|0.3|12|0.2|Stück:120|
Banane (groß)|95|1.2|21|0.2|Stück:150|
Nektarine|45|1|10|0.3|Stück:140|
Aprikose|45|0.9|9|0.1|Stück:40|
Feige (frisch)|70|1.3|14|0.4|Stück:50|
Physalis|55|1.9|11|0.7|Portion:50|
Papaya|35|0.5|7|0.3|Portion:150|
Maracuja|66|2.4|13|0.4|Stück:30|passionsfrucht
Litschi|65|0.8|16|0.4|Stück:10|
Clementine|45|0.8|9|0.2|Stück:70|
Zitrone|35|0.7|3|0.3|Stück:60|
Limette|30|0.7|2|0.2|Stück:50|
Brombeeren|40|1.2|6|0.8|Portion:125|
Johannisbeeren|45|1.1|7|0.2|Portion:125|
Stachelbeeren|40|0.8|7|0.2|Portion:125|
Sauerkirschen (Glas)|75|0.7|17|0.2|Portion:125|
Quitte|40|0.4|7|0.5|Stück:200|
Rhabarber (gedünstet mit Zucker)|85|0.6|19|0.1|Portion:150|kompott
Pfirsiche (Dose)|65|0.5|15|0.1|Portion:125|
Ananas (Dose)|70|0.4|16|0.1|Portion:125|
Mandarinen (Dose)|60|0.6|14|0.1|Portion:125|
Fruchtmus / Quetschie|70|0.5|15|0.2|Beutel:100|smoothie beutel
Feigen (getrocknet)|250|3.5|55|1.3|Stück:20|
Pflaumen (getrocknet)|220|2.3|48|0.5|Stück:10|
Cranberries (getrocknet)|330|0.1|80|1.2|EL:10|
Mangostreifen (getrocknet)|330|2.5|76|1|Portion:30|
Bananenchips|520|2.3|58|31|Portion:30|
Apfelchips|350|1.3|80|1.2|Portion:25|
Goji-Beeren|330|11|65|0.4|EL:10|
Kokosnuss (frisch)|350|3.3|7|33|Stück:50|
Melone (Cantaloupe)|35|0.8|8|0.2|Portion:200|
Grapefruit (pink)|40|0.8|8|0.1|Hälfte:150|
Kaki|70|0.6|16|0.2|Stück:200|sharon
Drachenfrucht|55|1.2|11|0.4|Stück:250|pitaya
#Fertiggerichte & Imbiss
Döner Kebab im Brot|240|12|24|10|Stück:400|döner
Dürüm|230|12|23|10|Stück:450|yufka,döner
Dönerteller mit Pommes|200|10|17|10.5|Teller:600|
Lahmacun|220|9|30|7|Stück:200|türkische pizza
Pizza Margherita|240|10|30|8.5|Stück (ganze Pizza):350,Stück (1/8):45|
Pizza Salami|270|11|28|12|Stück (ganze Pizza):380|
Pizza Tonno|245|12|28|9.5|Stück (ganze Pizza):380|
Tiefkühlpizza|240|10|28|9.5|Stück:350|
Burger (Fast Food)|250|13|24|11|Stück:220|hamburger,cheeseburger
Cheeseburger (klein)|260|14|25|11|Stück:120|
Chicken-Burger|240|12|25|10|Stück:200|
Hot Dog|250|10|24|13|Stück:150|
Sushi (Maki)|150|5|28|1.5|Stück:25|
Sushi (Nigiri)|170|7|28|2.5|Stück:35|
Frühlingsrolle|240|5|25|13|Stück:60|
Gebratene Nudeln mit Hähnchen|170|8|20|5|Teller:400|asia
Gebratener Reis mit Ei|170|5|25|5|Teller:400|asia
Pho (Suppe)|50|4|6|1|Schüssel:600|
Ramen|90|4|11|3|Schüssel:500|
Curry mit Hähnchen und Reis|150|8|17|5|Teller:450|
Chili con Carne|110|8|8|4.5|Teller:400|
Spaghetti Bolognese|150|7|18|5|Teller:400|
Spaghetti Carbonara|220|9|24|10|Teller:350|
Lasagne|160|8|14|8|Portion:350|
Käsespätzle|240|10|22|12|Portion:300|
Maultaschen|200|9|25|7|Stück:50|
Pfannkuchen|210|7|25|8.5|Stück:100|eierkuchen
Kaiserschmarrn|240|6|32|9|Portion:250|
Gulaschsuppe|80|6|5|4|Teller:350|
Linsensuppe|80|5|10|2|Teller:350|
Erbsensuppe|90|6|10|2.5|Teller:350|
Kartoffelsuppe|70|2|9|3|Teller:350|
Tomatensuppe|50|1|7|1.8|Teller:300|
Hühnersuppe|35|3|3|1.2|Teller:350|
Börek mit Käse|280|9|25|16|Stück:150|
Börek mit Hack|290|11|24|16|Stück:150|
Falafel-Wrap|230|8|28|9|Stück:300|
Gyros mit Pommes|210|11|17|11|Teller:500|
Schnitzel mit Pommes|240|11|20|13|Teller:450|
Wrap mit Hähnchen|200|11|22|6.5|Stück:250|
Belegtes Brötchen (Käse)|260|11|28|11|Stück:100|
Belegtes Brötchen (Schinken)|240|12|29|8|Stück:100|
Sandwich (Supermarkt)|230|10|26|9.5|Stück:180|
Rührei mit Brot|210|10|17|11|Portion:200|
Bowl (Poke/Buddha)|140|7|18|4|Schüssel:450|poke
Tortellini mit Sahnesoße|210|7|24|10|Teller:350|
Ravioli (Dose)|90|3|13|2.5|Dose:400|
Instantnudeln|450|9|60|19|Packung:70|yum yum
#Türkisch & Orientalisch
Döner-Box mit Pommes|220|10|20|11|Box:450|dönerbox
Döner vegetarisch (Halloumi)|230|10|23|11|Stück:400|veggie döner
Yufka mit Hähnchen|210|12|20|9|Stück:400|dürüm hähnchen
Pide mit Käse|270|11|33|10|Stück:300|türkische pizza
Pide mit Hack|255|12|30|9.5|Stück:300|
Iskender Kebab|170|10|10|10|Teller:450|
Köfte-Teller mit Reis|185|9|17|9|Teller:450|
Hähnchenspieß-Teller (Şiş)|150|13|13|5|Teller:450|sis
Bulgur-Pilav|155|4|27|3.5|Portion:200|
Reis-Pilav (mit Butter)|160|3|29|3.5|Portion:200|
Linsensuppe türkisch (Mercimek)|70|4|10|1.5|Teller:300|mercimek
Gefüllte Weinblätter|180|3|22|9|Stück:25|dolma,sarma
Çiğ Köfte (vegan)|180|5|33|3|Stück:30|cig köfte
Manti|190|9|24|6.5|Portion:300|
Menemen|110|6|4|8|Portion:250|
Shakshuka|105|6|5|7|Portion:300|
Baba Ghanoush|130|2|7|10|EL:30|
Tabouleh|125|3|16|5.5|Portion:150|
Couscous-Salat|150|4|20|5.5|Portion:200|
Falafel-Teller mit Hummus|230|7|24|12|Teller:400|
Schawarma (Hähnchen, Wrap)|220|12|22|9|Stück:350|shawarma
Halloumi gegrillt|330|22|2|26|Scheibe:30|
Börek mit Spinat|260|8|25|14|Stück:150|
Gözleme|240|8|30|10|Stück:250|
Kumpir (Ofenkartoffel gefüllt)|150|4|17|7|Stück:600|
Künefe|360|7|40|19|Portion:150|
Lokum|370|0.5|90|0.5|Stück:12|türkischer honig
Sesamkringel mit Schafskäse|300|11|36|12|Stück:150|
Ayran (light)|30|2|2|1.5|Glas:250|
#Asiatisch
Sushi (Inside-Out mit Lachs)|175|6|26|5|Stück:30|california roll
Sushi (Maki Gurke)|130|2.5|28|0.5|Stück:20|
Sushi-Box gemischt|160|6|27|3|Box:300|
Onigiri|165|4|33|1.5|Stück:110|
Gyoza|200|8|25|7|Stück:25|dumplings
Dim Sum (gedämpft)|180|8|22|6.5|Stück:30|
Frühlingsrolle (klein, frittiert)|230|5|25|12|Stück:30|
Pad Thai|170|7|22|6|Portion:400|
Grünes Thai-Curry mit Hähnchen|130|9|5|8.5|Portion:350|
Rotes Curry mit Garnelen|125|8|6|8|Portion:350|
Massaman Curry|160|9|10|10|Portion:350|
Ente kross mit Reis|230|10|25|10|Teller:450|
Hähnchen süß-sauer mit Reis|170|7|27|4|Teller:450|
Gebratene Nudeln mit Gemüse|160|4.5|24|5.5|Portion:400|
Gebratene Udon mit Hähnchen|165|8|23|4.5|Portion:400|
Bibimbap|140|7|20|3.5|Schale:450|
Bulgogi mit Reis|170|10|22|5|Teller:400|
Korean Fried Chicken|280|17|15|17|Portion:250|
Poke Bowl mit Lachs|150|8|18|5|Schale:450|
Ramen (Tonkotsu)|110|6|12|4.5|Schale:600|
Miso-Suppe|30|2|3|1|Schale:250|
Tom Kha Gai|110|6|4|8|Schale:300|
Summer Rolls|120|5|20|2|Stück:70|sommerrollen
Banh Mi|230|11|30|7.5|Stück:250|
Teriyaki-Lachs mit Reis|165|10|20|5|Teller:400|
Katsu Curry|185|8|24|6.5|Teller:500|
Chicken Tikka Masala mit Reis|165|9|18|6.5|Teller:450|indisch
Butter Chicken mit Reis|170|9|18|7|Teller:450|indisch
Palak Paneer|150|7|5|11|Portion:300|indisch
Chana Masala|125|5|16|4.5|Portion:300|indisch
Samosa|260|5|28|14|Stück:60|indisch
Biryani (Hähnchen)|175|9|22|5.5|Teller:450|indisch
Pakora|300|7|28|18|Stück:25|indisch
Mango Lassi|85|2.8|15|1.6|Glas:300|indisch
Instant-Ramen (zubereitet)|90|2|12|3.8|Schale:400|instantnudeln
Edamame-Snack (gesalzen)|130|12|5|6|Portion:100|
Wasabi-Erbsen|400|15|65|8|Portion:30|
Glückskeks|380|6|84|2.5|Stück:8|
#Italienisch & Mediterran
Pizza Funghi|230|10|28|8.5|Stück (ganz):400|
Pizza Prosciutto|240|11|28|9|Stück (ganz):420|
Pizza Hawaii|230|10|29|8|Stück (ganz):430|
Pizza Quattro Formaggi|280|12|27|14|Stück (ganz):400|
Pizza Diavolo|260|11|27|12|Stück (ganz):420|
Pizza Vegetaria|200|8|27|7|Stück (ganz):420|
Pizza Spinat-Feta|220|9|27|8.5|Stück (ganz):420|
Calzone|245|11|28|10|Stück:450|
Flammkuchen|260|8|28|13|Stück:350|
Pinsa|240|9|33|8|Stück:300|
Pizzabrötchen|260|10|30|11|Stück:100|
Penne all'Arrabbiata|135|4.5|24|2.5|Portion:400|
Spaghetti Aglio e Olio|210|6|30|7.5|Portion:350|
Pasta mit Tomatensoße|135|4.5|24|2.5|Portion:400|
Pasta mit Pesto|230|7|30|9.5|Portion:350|
Spaghetti Frutti di Mare|140|9|20|3|Portion:400|
Tagliatelle mit Lachs-Sahnesoße|200|9|20|9.5|Portion:400|
Gnocchi in Gorgonzolasoße|210|6|22|11|Portion:350|
Risotto (Pilz)|145|4|21|5|Portion:350|
Lasagne (vegetarisch)|140|6|13|7|Portion:400|
Cannelloni|150|7|13|7.5|Portion:400|
Vitello tonnato|180|16|2|12|Portion:150|
Carpaccio|160|20|1|8.5|Portion:120|
Bruschetta|200|5|27|7.5|Stück:50|
Caprese|200|11|2.5|16|Portion:200|
Antipasti-Teller|200|9|6|15|Portion:200|
Minestrone|45|1.8|7|1|Teller:350|
Griechischer Salat|110|4|4|9|Portion:300|bauernsalat
Gyros-Pita|230|12|22|10|Stück:300|griechisch
Souvlaki-Teller|190|12|15|9|Teller:450|griechisch
Moussaka|150|7|9|9.5|Portion:400|griechisch
Bifteki|230|17|3|17|Stück:150|griechisch
Paella|160|9|20|5|Portion:400|spanisch
Tapas (Patatas bravas)|165|2.5|20|8.5|Portion:200|spanisch
Tortilla española|170|6|14|10|Stück:150|spanisch
#Mexikanisch & Amerikanisch
Burrito (Hähnchen)|190|10|22|7|Stück:350|
Burrito Bowl|140|8|17|4.5|Schale:500|
Quesadilla|280|13|25|14|Stück:200|
Tacos (Rind)|215|10|19|11|Stück:100|
Nachos mit Käse|330|8|35|18|Portion:200|
Chili sin Carne|90|5|11|2.5|Portion:350|
Enchiladas|175|9|17|8|Stück:200|
Fajitas (Hähnchen)|160|11|15|6|Stück:200|
Bagel mit Frischkäse|260|8|39|8|Stück:130|
Bagel mit Lachs|230|12|30|7|Stück:170|
Club Sandwich|230|13|19|11|Stück:280|
Pulled-Pork-Burger|245|14|23|11|Stück:280|
Smash Burger|270|14|19|16|Stück:220|
Mac and Cheese|190|7|20|9|Portion:300|
Chicken Nuggets (Supermarkt, gebacken)|250|14|18|13|Stück:20|
Chicken Wings (BBQ)|245|19|7|16|Stück:40|
Onion Rings|330|4|33|20|Portion:100|zwiebelringe
Mozzarella-Sticks|320|13|26|18|Stück:30|
Pancakes (amerikanisch)|230|6|33|8|Stück:60|
Waffel (Belgische)|330|6|42|15|Stück:80|
Hot Wings / Crispy Strips|270|18|14|16|Stück:40|tenders
Coleslaw (Fast Food)|150|1|13|10|Becher:100|
Hash Browns|230|2|26|13|Stück:60|kartoffelrösti
#Deutsche Küche & Kantine
Currywurst mit Pommes|240|7|22|14|Teller:450|
Bratwurst im Brötchen|280|11|25|15|Stück:160|
Leberkäse-Semmel|290|11|26|16|Stück:160|leberkäsweck
Fleischkäse mit Kartoffelsalat|230|8|14|16|Teller:400|
Schweinebraten mit Knödel|165|10|14|7.5|Teller:500|
Rinderroulade mit Rotkohl und Klößen|140|9|12|6|Teller:550|
Sauerbraten mit Klößen|135|9|14|4.5|Teller:500|
Gulasch mit Nudeln|150|10|14|6|Teller:450|
Jägerschnitzel mit Pommes|220|11|19|11|Teller:450|
Rahmschnitzel mit Spätzle|200|11|18|9.5|Teller:450|
Hähnchenbrust mit Reis und Gemüse|110|11|13|1.5|Teller:450|kantine
Fischfilet mit Kartoffeln|115|8|13|3.5|Teller:450|
Eintopf (Linsen mit Wurst)|105|6|10|4.5|Teller:400|
Kohlrouladen|120|6|7|7.5|Stück:200|
Königsberger Klopse mit Kartoffeln|145|8|12|7|Teller:450|
Bauernfrühstück|170|7|13|10|Portion:350|
Strammer Max|230|12|17|13|Portion:200|
Flädlesuppe|50|2.5|5|2|Teller:300|
Grießbrei|105|4|16|3|Schale:250|
Dampfnudeln mit Vanillesoße|230|5|38|6|Stück:200|
Apfelpfannkuchen|185|5|27|6.5|Stück:200|
Spiegelei mit Bratkartoffeln|175|6|14|11|Teller:350|
Kartoffelgratin|125|3.5|11|7.5|Portion:250|
Gemüselasagne (Kantine)|120|5|12|6|Portion:400|
Salatteller mit Putenstreifen|90|9|4|4.5|Teller:350|
Brezel mit Butter|330|8|47|12|Stück:100|butterbrezel
Wurstsalat|230|11|3|19|Portion:200|
Obatzda|290|12|3|25|EL:30|
Brotzeitteller|290|14|18|18|Teller:300|vesper
#Soßen, Öle & Aufstriche
Olivenöl|880|0|0|100|EL:10,TL:4|öl
Rapsöl|880|0|0|100|EL:10,TL:4|öl
Ketchup|105|1.2|24|0.2|EL:15|
Mayonnaise|680|1|1.5|75|EL:15|mayo
Remoulade|500|1|6|52|EL:15|
Senf|90|6|5|5|TL:5|
Pesto (grün)|450|5|5|45|EL:15|
Tomatensoße (Glas)|60|1.5|8|2.2|Portion:125|
Passierte Tomaten|30|1.5|4.5|0.2|Portion:200|
Sahnesoße|180|2|6|16|Portion:100|
Bratensoße|50|1|7|1.8|Portion:80|
Salatdressing (Joghurt)|150|2|9|12|EL:15|
Salatdressing (Essig-Öl)|300|0|6|30|EL:15|vinaigrette
Sojasoße|60|8|6|0.5|EL:15|
Knoblauchsoße|400|2|6|40|EL:20|döner
Tzatziki|110|4|4|8.5|EL:20|
Kokosmilch|180|1.5|3|18|Portion:100|
Kokosmilch light|110|1|3|10.5|Portion:100|
Honig|300|0.3|80|0|TL:7,EL:20|
Marmelade|250|0.3|60|0.1|TL:10,EL:20|konfitüre
Nuss-Nougat-Creme|540|6|57|31|TL:10,EL:20|nutella
Zucker|400|0|100|0|TL:4,Stück:3|
Ahornsirup|260|0|67|0|EL:20|
Leinöl|900|0|0|100|EL:10|
Kokosöl|900|0|0|100|EL:10|
Sonnenblumenöl|900|0|0|100|EL:10|
Sesamöl|900|0|0|100|TL:5|
Walnussöl|900|0|0|100|EL:10|
Bratöl / Rapsöl zum Braten (1 TL)|900|0|0|100|TL:5|
Sprühöl|820|0|0|91|Sprühstoß:0.5|
Balsamico-Essig|100|0.5|20|0|EL:15|
Balsamico-Creme|230|0.5|52|0|EL:15|
Barbecue-Soße|150|1|33|0.5|EL:15|bbq
Sweet-Chili-Soße|220|0.5|52|0.5|EL:15|
Teriyaki-Soße|120|5|22|0.2|EL:15|
Hoisin-Soße|220|3|44|3.5|EL:15|
Curry-Ketchup|125|1.3|28|0.2|EL:15|
Ketchup (zuckerreduziert)|60|1.5|11|0.2|EL:15|
Mayonnaise light|300|1|10|28|EL:15|salatmayonnaise
Aioli|700|1|3|76|EL:15|
Burger-Soße|380|1|17|34|EL:15|
Cocktailsoße|420|1|15|39|EL:15|
Hollandaise|480|2|5|50|EL:15|
Pesto Rosso|400|5|10|38|EL:15|
Ajvar|80|1.5|9|4|EL:15|
Harissa|90|3|10|4|TL:5|
Sriracha|95|2|19|1|TL:5|
Salsa (Dip)|35|1.5|6|0.3|EL:20|
Guacamole|150|1.8|6|13|EL:30|
Sour-Cream-Dip|190|3|6|17|EL:20|
Kräuterbutter|680|0.8|1|75|Portion:10|
Erdnusssoße (Satay)|300|9|17|22|EL:20|
Rahmsoße (fertig)|110|1.5|6|9|Portion:100|
Käsesoße|160|6|7|12|Portion:50|nacho
Senf (süß)|150|5|22|4|TL:10|
Meerrettich|80|1.5|12|3|TL:10|
Brotaufstrich vegetarisch|250|5|10|21|EL:20|
Frischkäse mit Kräutern|240|6|3|23|EL:20|
Butterschmalz|900|0|0|100|TL:5|
Schweineschmalz|900|0|0|100|TL:10|
Agavendicksaft|300|0|75|0|TL:7|
Reissirup|320|0|80|0|TL:7|
Zuckerrübensirup|300|2|70|0|TL:10|rübenkraut
Erythrit|20|0|100|0|TL:5|zuckerersatz
Süßstoff (flüssig)|0|0|0|0|Spritzer:0.1|
Schokocreme mit Protein|450|20|30|28|EL:15|protein creme
Erdbeer-Fruchtaufstrich (zuckerreduziert)|150|0.5|36|0.1|TL:15|
Pflaumenmus|230|0.8|55|0.2|TL:15|
#Backen & Zutaten
Backkakao|360|20|11|21|TL:5|
Puderzucker|400|0|100|0|EL:10|
Brauner Zucker|390|0|98|0|TL:5|
Vanillezucker|400|0|100|0|Päckchen:8|
Backmischung Kuchen (zubereitet)|400|5|50|20|Stück:70|
Blätterteig|400|6|35|26|Platte:75|
Hefeteig (Pizza)|270|8|50|4|Portion:150|
Mürbeteig|470|6|55|25|Portion:50|
Schokotropfen|500|5|60|27|EL:10|
Kuvertüre (Zartbitter)|540|6|45|35|Stück:10|
Mandeln (gemahlen)|600|24|5|54|EL:8|
Haselnüsse (gemahlen)|650|15|6|61|EL:8|
Rosinen-Nuss-Mix|430|8|55|19|Handvoll:30|
Gelatine|340|85|0|0|Blatt:2|
Hefe (frisch)|90|11|9|1.5|Würfel:42|
Brühe (Gemüse, zubereitet)|5|0.3|0.6|0.2|Tasse:250|
Instant-Brühe (Pulver)|200|10|25|7|TL:5|
Tomatenmark|90|4.5|14|0.5|EL:15|
Mandelmehl (entölt)|420|45|10|20|EL:10|
Proteinpulver neutral (Backen)|380|80|6|5|Portion:30|
Eiklarpulver|370|80|5|0.5|TL:5|
Zimt|250|4|55|1.2|TL:2|
Salz|0|0|0|0|Prise:0.5|
#Süßes & Snacks
Vollmilchschokolade|535|7|56|31|Riegel:25,Tafel:100|schokolade
Zartbitterschokolade 70 %|570|9|34|43|Riegel:25,Tafel:100|schokolade
Schokoriegel (Karamell)|480|4.5|60|23|Stück:50|snickers,mars,twix
Müsliriegel|420|6|62|15|Stück:25|
Proteinriegel|360|33|30|12|Stück:60|
Gummibärchen|340|7|77|0.5|Handvoll:30|fruchtgummi
Butterkekse|440|7|73|12|Stück:5|kekse
Schokokekse|490|6|62|24|Stück:12|kekse,cookies
Croissant mit Schokolade|420|7|47|22|Stück:70|
Berliner|340|6|48|14|Stück:70|krapfen
Donut|420|5|49|22|Stück:60|
Muffin|400|6|50|19|Stück:90|
Rührkuchen|400|6|50|19|Stück:70|kuchen
Käsekuchen|260|7|24|15|Stück:120|kuchen
Apfelstrudel|240|3|32|11|Stück:150|
Obstkuchen|200|3|32|6|Stück:120|kuchen
Baklava|430|6|52|22|Stück:30|
Eis (Milcheis)|210|3.5|24|11|Kugel:60|eiscreme
Sorbet|130|0.3|32|0.2|Kugel:60|eis
Kartoffelchips|540|6|50|34|Handvoll:30,Tüte:175|chips
Tortilla-Chips|500|7|60|25|Handvoll:30|nachos
Salzstangen|380|10|75|2|Handvoll:30|
Popcorn (gesalzen)|480|9|55|24|Portion:50|
Reiswaffel mit Schokolade|480|7|65|21|Stück:17|
Erdnuss-Karamell-Riegel|490|9|56|24|Riegel:50|snickers
Karamell-Nougat-Riegel|450|4|70|17|Riegel:51|mars
Keks-Karamell-Riegel|495|4.5|64|24|Riegel (2 Stück):50|twix
Kokos-Schoko-Riegel|490|3.7|58|26|Riegel (2 Stück):57|bounty
Waffel-Schoko-Riegel|515|6.5|61|27|Riegel (4 Finger):41.5|kitkat
Milchschnitte|420|8|30|29|Stück:28|kinder
Kinderriegel|565|8.7|53|35|Stück:21|kinder schokolade
Schoko-Waffel mit Haselnuss|540|7.5|52|33|Stück:22|hanuta
Milch-Haselnuss-Schnitte|550|7.5|51|35|Stück:25|knoppers
Duplo|540|6|56|32|Stück:18|
Schoko-Bons|570|9|50|37|Stück:6|
Überraschungsei|550|8.5|52|34|Stück:20|
Nougatpralinen|570|7|50|38|Stück:12|
Haselnuss-Praline mit Waffel|600|8|44|43|Stück:12.5|ferrero rocher
Milchschokolade mit Nüssen|550|8|50|35|Reihe:20|
Weiße Schokolade|550|6|58|33|Reihe:20|
Zartbitterschokolade 85 %|590|10|20|50|Reihe:20|
Schokolade mit Keks|530|7|59|29|Reihe:20|
Schoko-Erdnüsse|520|13|45|32|Handvoll:30|m&m peanut
Schokolinsen|490|5|68|21|Handvoll:30|smarties,m&m
Fruchtgummi sauer|340|3|80|0.2|Handvoll:30|
Lakritz|350|4|80|0.5|Handvoll:30|lakritze
Fruchtgummi vegan|340|0.5|82|0.2|Handvoll:30|
Marshmallows|320|3|78|0.2|Stück:7|
Bonbons|390|0|97|0.5|Stück:5|
Kaugummi zuckerfrei|200|0|60|0.5|Stück:1.5|
Schaumkuss|400|4|60|16|Stück:22|schokokuss
Lebkuchen|380|6|70|8|Stück:25|weihnachten
Spekulatius|470|6|70|18|Stück:8|weihnachten
Dominosteine|400|5|65|13|Stück:10|weihnachten
Christstollen|390|6|54|16|Scheibe:50|stollen,weihnachten
Zimtsterne|440|8|60|19|Stück:8|weihnachten
Vanillekipferl|520|6|56|30|Stück:6|weihnachten
Schoko-Weihnachtsmann|540|6.5|58|31|Stück:100|
Gebrannte Mandeln|500|15|45|29|Handvoll:30|
Cookies (Schoko)|490|5.5|64|23|Stück:25|
Doppelkekse mit Creme|480|5|69|20|Stück:12|oreo,prinzenrolle
Löffelbiskuits|390|8|81|3.5|Stück:6|
Waffelröllchen|480|5|70|20|Stück:7|
Haferkekse|470|6.5|64|20|Stück:15|
Vollkornkekse|450|7|65|17|Stück:15|
Mürbeteigkekse mit Schoko|510|6|62|26|Stück:12|choco leibniz
Brownie|450|5|55|23|Stück:60|
Zimtschnecke|360|6|50|15|Stück:100|
Nussschnecke|400|7|48|20|Stück:120|
Plunderteilchen|380|6|45|19|Stück:110|
Puddingbrezel|330|6|44|14|Stück:120|
Streuselkuchen|380|6|52|16|Stück:100|
Bienenstich|390|5|43|21|Stück:100|
Schwarzwälder Kirschtorte|260|4|30|14|Stück:130|
Sahnetorte|300|4.5|28|19|Stück:130|
Marmorkuchen|410|6|50|20|Scheibe:60|
Zitronenkuchen|400|5|52|19|Scheibe:60|
Bananenbrot|300|5|43|12|Scheibe:70|
Mohnkuchen|340|8|40|16|Stück:110|
Quarkbällchen|370|7|44|18|Stück:20|
Churros|410|5|45|23|Stück:30|
Crêpe mit Nuss-Nougat|300|6|38|14|Stück:120|
Eis am Stiel (Schoko-Überzug)|330|4|30|21|Stück:80|magnum
Wassereis|90|0|22|0|Stück:60|
Frozen Joghurt|130|3.5|24|2|Becher:150|
Proteineis|80|7|10|1.5|Becher:150|protein eis
Eiskugel (Sahneeis)|200|3.5|25|10|Kugel:60|
Softeis|160|3.5|24|5.5|Portion:120|
Popcorn (süß)|470|5|75|17|Portion:50|kino
Popcorn (Mikrowelle, gesalzen)|490|8|55|26|Portion:50|
Paprika-Chips|530|6|50|33|Portion:30|
Linsenchips|430|12|60|15|Portion:30|
Proteinchips|420|40|35|12|Tüte:30|protein chips
Erdnusslocken|520|15|46|30|Portion:30|flips
Cracker (gesalzen)|470|9|62|20|Stück:3|tuc
Laugengebäck-Snack|400|11|72|7|Portion:30|brezelstangen
Reiscracker|390|7|83|2|Portion:30|
Nuss-Riegel|520|14|35|36|Riegel:40|
Haferriegel|440|7|58|19|Riegel:50|flapjack
Fruchtschnitte|330|3|70|4|Riegel:25|
Proteinriegel (vegan)|370|30|30|13|Riegel:55|
Protein-Waffel|480|28|38|23|Stück:40|
Proteinkeks|420|30|40|15|Stück:75|protein cookie
Reiswaffel mit Joghurtüberzug|470|6|67|20|Stück:17|
Energy Balls (Dattel-Nuss)|420|9|50|20|Stück:20|
#Getränke
Wasser|0|0|0|0|Glas:250|
Kaffee schwarz|2|0.2|0.3|0|Tasse:200|
Cappuccino|35|2|2.4|1.9|Tasse:200|
Latte Macchiato|45|2.6|3.6|2|Glas:300|
Tee (ungesüßt)|1|0|0.2|0|Tasse:250|
Orangensaft|45|0.7|9|0.1|Glas:200|saft
Apfelsaft|45|0.1|10.5|0.1|Glas:200|saft
Apfelschorle|24|0|5.7|0|Glas:300|schorle
Cola|42|0|10.6|0|Glas:330,Flasche:500|
Cola zero|0|0|0|0|Glas:330|light
Limonade|40|0|10|0|Glas:330|fanta,sprite
Eistee|30|0|7.5|0|Glas:330|
Energydrink|45|0|11|0|Dose:250|red bull
Energydrink zuckerfrei|3|0|0.5|0|Dose:250|
Sportgetränk (isotonisch)|25|0|6|0|Flasche:500|
Proteinshake mit Wasser|36|7.3|0.6|0.5|Shake (30 g Pulver + 300 ml):330|eiweißshake
Proteinshake mit Milch|77|10|5.5|1.6|Shake (30 g Pulver + 300 ml):330|eiweißshake
Proteinpulver|380|78|6|5|Messlöffel:30|whey
Smoothie|55|0.6|12.5|0.2|Flasche:250|
Malzbier|45|0.4|10.5|0|Flasche:330|
Mineralwasser (still/sprudel)|0|0|0|0|Glas:250,Flasche:500|
Espresso|2|0.1|0|0.2|Tasse:30|
Americano|2|0.1|0|0.2|Tasse:250|
Flat White|50|2.7|3.8|2.6|Tasse:200|
Milchkaffee|45|2.4|3.5|2.3|Tasse:300|café au lait
Hafer-Cappuccino|40|0.6|4.5|2|Tasse:200|
Iced Latte|45|2.4|3.8|2.2|Becher:350|eiskaffee
Caramel Macchiato|80|2.5|12|2.5|Becher:350|
Chai Latte|70|2.5|11|1.8|Becher:350|
Matcha Latte|60|3|7|2.3|Becher:350|
Heiße Schokolade (mit Sahne)|110|3|14|5|Tasse:300|
Kräutertee|1|0|0.2|0|Tasse:250|
Grüner Tee|1|0|0.2|0|Tasse:250|
Eistee zuckerfrei|1|0|0.2|0|Glas:300|
Kombucha|20|0|4.5|0|Flasche:330|
Multivitaminsaft|50|0.4|11|0.1|Glas:200|
Traubensaft|70|0.3|16|0.1|Glas:200|
Gemüsesaft / Tomatensaft|20|1|3.5|0.1|Glas:200|
Orangenschorle|25|0.2|5.5|0|Glas:300|
Johannisbeerschorle|25|0.1|6|0|Glas:300|
Cola light|0|0|0|0|Glas:330|
Fanta / Orangenlimo|35|0|8.5|0|Glas:330|orangenlimonade
Sprite / Zitronenlimo|35|0|8.5|0|Glas:330|zitronenlimonade
Mezzo Mix / Spezi|40|0|10|0|Glas:330|cola-mix
Ginger Ale|35|0|9|0|Glas:200|
Tonic Water|35|0|8.5|0|Glas:200|
Bitter Lemon|45|0|11|0|Glas:200|
Club-Mate|20|0|5|0|Flasche:500|mate
Vitaminwasser|20|0|5|0|Flasche:500|
Elektrolytgetränk zuckerfrei|5|0|1|0|Flasche:500|
Kokoswasser|20|0.2|4.5|0.2|Packung:330|
Holunderblütensirup (verdünnt)|25|0|6|0|Glas:300|
Mango-Smoothie|65|0.6|14|0.3|Flasche:250|
Grüner Smoothie|50|0.8|10|0.4|Flasche:250|
Energydrink (kleine Dose)|45|0|11|0|Dose:250|red bull
Energydrink (große Dose)|47|0|11|0|Dose:500|monster
#Proteinshakes (Pulver)
ESN Designer Whey|375|76|6|5|Messlöffel (30 g):30|esn designer whey protein shake pulver
ESN Isoclear Whey Isolate|346|82|2|0.1|Messlöffel (30 g):30|esn isoclear clear whey isolate shake pulver
ESN Vegan Designer Protein|357|76|5.5|1.5|Messlöffel (35 g):35|esn vegan designer protein shake pulver
More Nutrition Total Protein|380|74|7|5.5|Portion (30 g):30|more nutrition total protein shake pulver whey
More Nutrition Total Vegan Protein|345|83|1.1|0.5|Portion (30 g):30|more nutrition total vegan protein shake pulver
Rocka Whey Isolate|368|82|4.3|1.3|Portion (30 g):30|rocka nutrition whey isolate protein shake pulver
Rocka Yum Yum Whey|385|73|8.9|5.3|Portion (30 g):30|rocka nutrition yum yum whey protein shake pulver
Rocka No Whey (vegan)|380|70|7|6|Portion (30 g):30|rocka nutrition no whey vegan protein shake pulver
Bulk Pure Whey Protein|377|73|11|4|Messlöffel (30 g):30|bulk pure whey protein shake pulver
Bulk Clear Whey Isolate|343|80|4.6|0.7|Messlöffel (25 g):25|bulk clear whey isolate shake pulver
Bulk Vegan Protein Powder|365|70|9.2|3.3|Messlöffel (35 g):35|bulk vegan protein powder shake pulver
#Proteinprodukte
Proteinriegel (Karamell)|370|33|25|14|Riegel:60|protein bar
Protein-Shake (fertig, Flasche)|55|8|4|0.5|Flasche:500|
Protein-Pudding (Pulver, zubereitet mit Wasser)|80|16|3|1|Portion:200|
Protein-Pancake-Mix (Pulver)|370|35|40|6|Portion:50|
Protein-Porridge (Pulver)|380|28|50|6|Portion:60|
Casein-Pulver|360|80|5|1.5|Portion:30|
Clear Whey (zubereitet)|20|4.5|0.2|0|Glas:500|
Kollagen-Pulver|360|90|0|0|Portion:10|
Kreatin-Monohydrat|0|0|0|0|Portion:5|
Protein-Brötchen|260|22|10|13|Stück:70|eiweißbrötchen
Proteinbrot (Toast)|250|20|15|11|Scheibe:30|
Protein-Pizza (TK)|210|17|20|6.5|Stück (ganz):400|
Hähnchen-Snack (Jerky)|280|50|10|3|Tüte:25|jerky
Beef Jerky|270|45|12|4|Tüte:25|
Eiklar-Drink|50|11|0.5|0.2|Flasche:250|
Protein-Kaffee (fertig)|60|8|5|1|Becher:250|
Protein-Müsliriegel|380|20|40|13|Riegel:45|
Protein-Gummibärchen|330|20|55|0.5|Tüte:50|
Protein-Schokolade|480|25|30|32|Reihe:20|
#Alkohol
Pils / Helles|42|0.5|3|0|Flasche (0,5 l):500,Flasche (0,33 l):330,Maß:1000|bier,lager,bier
Weizenbier|45|0.5|3.5|0|Glas (0,5 l):500|bier,weißbier,hefe
Export / Dunkles|46|0.5|3.5|0|Flasche (0,5 l):500|bier
Kölsch|40|0.5|2.5|0|Stange (0,2 l):200|bier
Alt|42|0.5|3|0|Glas (0,25 l):250|bier
Radler|40|0.3|6|0|Flasche (0,5 l):500|alster,bier
Alkoholfreies Bier|25|0.4|5.5|0|Flasche (0,5 l):500|bier 0,0
Alkoholfreies Weizen|25|0.4|5.5|0|Flasche (0,5 l):500|bier 0,0
Cider|45|0|4.5|0|Flasche (0,33 l):330|apfelwein
Rotwein|85|0.1|0.3|0|Glas (0,2 l):200,Glas (0,1 l):100|wein,wein
Weißwein|80|0.1|1|0|Glas (0,2 l):200,Glas (0,1 l):100|wein,wein
Roséwein|80|0.1|1.5|0|Glas (0,2 l):200|wein
Weinschorle|40|0|0.6|0|Glas (0,4 l):400|schorle,wein
Sekt|85|0.1|6|0|Glas (0,1 l):100|
Prosecco|80|0.1|3|0|Glas (0,1 l):100|
Aperol Spritz|85|0|8|0|Glas:200|spritz
Hugo|80|0|8|0|Glas:200|
Gin Tonic|70|0|7|0|Glas:250|longdrink
Wodka-Energy|75|0|8|0|Glas:300|longdrink
Cuba Libre|80|0|8|0|Glas:300|longdrink,rum cola
Whisky-Cola|80|0|8|0|Glas:300|longdrink
Mojito|90|0|10|0|Glas:300|cocktail
Caipirinha|125|0|14|0|Glas:200|cocktail
Piña Colada|180|0.5|22|4|Glas:250|cocktail
Long Island Iced Tea|110|0|10|0|Glas:300|cocktail
Wodka|230|0|0|0|Shot (2 cl):20,Doppelt (4 cl):40|vodka,schnaps
Whisky|250|0|0|0|Shot (2 cl):20,Doppelt (4 cl):40|whiskey
Rum|230|0|0|0|Shot (2 cl):20|
Gin|260|0|0|0|Shot (2 cl):20|
Tequila|230|0|0|0|Shot (2 cl):20|
Kräuterlikör|250|0|11|0|Shot (2 cl):20|jägermeister
Raki / Ouzo|290|0|0|0|Shot (2 cl):20,Glas (4 cl):40|
Sahnelikör|320|2.5|20|13|Glas (4 cl):40|baileys
Glühwein|95|0|9|0|Becher:200|
Bier (Craft/IPA)|55|0.5|4|0|Flasche:330|
Starkbier / Bock|60|0.6|5|0|Glas:500|
Weizen alkoholfrei (Glas 0,5)|25|0.4|5.5|0|Glas:500|
Bier-Mix (Cola-Bier)|45|0.2|7|0|Flasche:500|diesel
Hard Seltzer|35|0|1|0|Dose:330|
Sangria|90|0.1|9|0|Glas:200|
Federweißer|75|0.3|10|0|Glas:200|
Eierlikör|300|4|30|7|Glas:20|
Amaretto|330|0|35|0|Glas:20|
Jägermeister|250|0|11|0|Glas:20|kräuterlikör
Limoncello|300|0|30|0|Glas:20|
Espresso Martini|210|0|12|0|Glas:100|
Moscow Mule|80|0|6|0|Glas:250|
Pina Colada (alkoholfrei)|150|0.5|20|7|Glas:250|virgin
Bowle|80|0.1|8|0|Glas:200|
#McDonald's
=Hamburger (McDonald's)|259|13|29|9.5|mcdonalds,mcd
=Cheeseburger (McDonald's)|307|16|30|13|mcdonalds,mcd
=Double Cheeseburger (McDonald's)|460|27|31|25|mcdonalds,mcd
=Big Mac|545|27|42|29|mcdonalds,mcd
=Hamburger Royal TS|536|30|36|29|mcdonalds,mcd
=Hamburger Royal Cheese|549|33|38|29|mcdonalds,mcd
=Double Hamburger Royal Cheese|800|54|38|48|mcdonalds,mcd
=Big Tasty Bacon|912|49|51|57|mcdonalds,mcd
=McDouble Chili Cheese|435|26|28|24|mcdonalds,mcd
=Chickenburger (McDonald's)|293|11|34|8.7|mcdonalds,mcd
=McChicken|451|18|49|20|mcdonalds,mcd
=McCrispy|525|24|58|21|mcdonalds,mcd
=McVeggie TS|449|20|50|17|mcdonalds,mcd
=Fish Filet Classic|393|17|40|18|mcdonalds,mcd,filet o fish
=6 Chicken McNuggets|267|16|18|14|mcdonalds,mcd,nuggets
=9 Chicken McNuggets|401|24|27|21|mcdonalds,mcd,nuggets
=20 Chicken McNuggets|892|54|60|47|mcdonalds,mcd,nuggets
=6 McPlant Nuggets|284|13|21|16|mcdonalds,mcd,nuggets,vegan
=McWrap Veggie Honig-Senf|487|20|52|20|mcdonalds,mcd
=Pommes klein (McDonald's)|231|2.8|29|11|mcdonalds,mcd,fritten
=Pommes mittel (McDonald's)|329|3.9|41|16|mcdonalds,mcd,fritten
=Pommes groß (McDonald's)|463|5.5|58|22|mcdonalds,mcd,fritten
=Big Chicken Salad|280|14|19|15|mcdonalds,mcd,salat
=McMuffin Bacon & Egg|297|17|26|13|mcdonalds,mcd,frühstück
=McMuffin Sausage & Egg|417|25|26|23|mcdonalds,mcd,frühstück
=Big Morning Farmer|534|26|38|30|mcdonalds,mcd,frühstück
=McFlurry Original|197|4.8|33|5.2|mcdonalds,mcd,eis
=McSundae mit Schoko-Sauce|285|5.5|46|8.4|mcdonalds,mcd,eis
=Milchshake Vanille 0,4 l (McDonald's)|313|8.1|57|5.9|mcdonalds,mcd
=Heiße Apfeltasche|228|2.3|28|12|mcdonalds,mcd
=Mayonnaise 20 ml (McDonald's)|141|0.2|0.4|15|mcdonalds,mcd,mayo
=Ketchup 20 ml (McDonald's)|28|0.4|6.4|0.1|mcdonalds,mcd
#Burger King
=Whopper|613|27.3|51|32.6|burger king,bk
=Double Whopper|846|47.1|51.1|49.6|burger king,bk
=Whopper Jr.|315|13.4|29.3|15.3|burger king,bk
=Plant-based Whopper|565|24.9|53|26.1|burger king,bk,vegan
=Big King|501|26.5|30.4|29.4|burger king,bk
=Big King XXL|940|53.7|50.4|57.2|burger king,bk
=Bacon King|1026|59.7|49.5|64.6|burger king,bk
=Hamburger (Burger King)|267|13.3|30.5|9.4|burger king,bk
=Cheeseburger (Burger King)|307|15.6|30.8|12.5|burger king,bk
=Chili Cheese Burger|381|15.7|28.8|21.5|burger king,bk
=Crispy Chicken|493|16.2|40.8|28.6|burger king,bk
=Long Chicken|595|22.1|53.9|31.4|burger king,bk
=4 Chicken Tenders|488|33|34|23.8|burger king,bk
=6er King Nuggets|271|15.7|18.4|14.7|burger king,bk,nuggets
=9er King Nuggets|407|23.6|27.5|22|burger king,bk,nuggets
=6er Chili Cheese Nuggets|318|10.1|31.1|16.7|burger king,bk,nuggets
=6er Flame Wings|523|50|11.7|30.7|burger king,bk,chicken wings
=Kleine King Pommes|243|3.1|32.3|11.1|burger king,bk,fritten
=Mittlere King Pommes|313|3.9|41.6|14.3|burger king,bk,fritten
=Große King Pommes|429|5.4|57.1|19.6|burger king,bk,fritten
=6er Onion Rings|171|2.8|21.4|8.2|burger king,bk,zwiebelringe
=King Shake Schoko Medium|440|8.6|84.9|7|burger king,bk
=King Sundae Schoko|227|4.6|40.5|4.8|burger king,bk,eis
#PrepMyMeal (kcal von der Packung, Eiweiß teils geschätzt)
=Butter Chicken (prepmymeal)|618|45|65|19|prepmymeal,meal prep|500
=Protein-Pasta All'Alfredo (prepmymeal)|582|60|60|9.5|prepmymeal,meal prep|500
=Protein Pasta Bolognese (prepmymeal)|630|50|70|15|prepmymeal,meal prep|500
=Protein Pasta mit Paprika-Frischkäse (prepmymeal)|590|50|70|13|prepmymeal,meal prep|500
=Hähnchen Fajita Bowl (prepmymeal)|585|50|68|11|prepmymeal,meal prep|500
=Chili con Carne (prepmymeal)|600|45|60|16|prepmymeal,meal prep|500
=Hähnchen mit Reis & Brokkoli (prepmymeal)|605|50|75|10|prepmymeal,meal prep|500
=Hähnchen Joghurt-Curry (prepmymeal)|455|45|55|6|prepmymeal,meal prep|500
=Lachs mit Reis & grünen Bohnen (prepmymeal)|630|35|70|22|prepmymeal,meal prep|500
=Mac & Cheese mit Hähnchen (prepmymeal)|790|55|85|24|prepmymeal,meal prep|500
=Noodles Asian Style (prepmymeal)|507|48|55|9|prepmymeal,meal prep|500
=Reisnudeln mit Hähnchen & Wokgemüse (prepmymeal)|720|45|90|20|prepmymeal,meal prep|500
=Protein-Pizza Chicken & Peppers (prepmymeal)|885|60|95|25|prepmymeal,pizza|500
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
      const [n, k, p, kh, fe, al, g] = l.slice(1).split("|");
      out.push({ n, k: +k, p: +p, kh: +kh, fe: +fe, c: cat.replace(/ \(.*\)/, ""), unit: true, g: +g || 0, por: [["Stück", 1]], q: norm(n + " " + (al || "").replace(/,/g, " ")), est: /prepmymeal/i.test(cat) });
      continue;
    }
    const [n, k, p, kh, fe, por, al] = l.split("|");
    out.push({ n, k: +k, p: +p, kh: +kh, fe: +fe, c: cat, ml: /Getränke|Alkohol/.test(cat) || /milch \d|drink|kefir|ayran|buttermilch|kakao|laktosefreie milch|lassi|trinkjoghurt|shake \(fertig|clear whey \(zubereitet|kaffee \(fertig/i.test(n), por: [...(por || "").matchAll(/([^:]+?):(\d+(?:\.\d+)?)(?:,|$)/g)].map((m) => [m[1].trim(), +m[2]]), q: norm(n + " " + (al || "").replace(/,/g, " ")), aka: (al || "").split(",").map((x) => norm(x).trim()).filter(Boolean) });
  }
  return out;
})();

/* Suche: alle Wörter müssen vorkommen; ganzes Wort vor Wortteil (Reis vor Reisdrink), Treffer am Namensanfang zuerst, dann am Wortanfang, dann kürzere Namen */
function foodSearch(q, own = []) {
  const t = norm(q).split(" ").filter(Boolean);
  if (!t.length) return [];
  const pool = own.map((f, i) => ({ ...f, own: i, q: norm(f.n) })).concat(FOODS);
  const raw = String(q).toLowerCase().trim(), hits = [];
  for (const f of pool) {
    if (!t.every((w) => f.q.includes(w))) continue;
    const nn = norm(f.n), sc = (nn === t.join(" ") ? -3 : 0) + (f.own != null ? -0.3 : 0) + (nn.startsWith(t[0]) ? 0 : (" " + nn).includes(" " + t[0]) ? 1 : 2) + nn.length / 200 - (f.n.toLowerCase().includes(raw) ? 0.6 : 0) - (nn.split(" ").includes(t[0]) ? 0.8 : 0) - (t.length === 1 && Array.isArray(f.aka) && f.aka.includes(t[0]) ? 3 : 0);
    hits.push([sc, f]);
  }
  return hits.sort((a, b) => a[0] - b[0]).slice(0, 14).map((h) => h[1]);
}
