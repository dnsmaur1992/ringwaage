/* ============ Lebensmittel-Liste für die Suche ============
   Je Zeile: Name | kcal | Eiweiß g | Kohlenhydrate g | Fett g (je 100 g bzw. 100 ml) | Portionen (Name:Gramm, durch Komma) | Suchwörter
   Markenartikel (Zeile beginnt mit =): Name | kcal | Eiweiß | Kohlenhydrate | Fett (je Stück) | Suchwörter | Gewicht g
   Gerundete Richtwerte aus üblichen Nährwerttabellen und typischen Packungsangaben; Getränke je 100 ml.
   Gerichte (Döner, Pizza …) sind Durchschnittswerte – echte Portionen schwanken stark.
   Proteinshakes: Pulver je 100 g nach Herstellerangaben einer typischen Sorte (01.12.2026) – je nach Geschmack ±5 %. */
const FOOD_SRC = `
#Brot & Backwaren
Vollkornbrot|220|8|41|1.5|Scheibe:50|schwarzbrot
Roggenmischbrot|215|7|43|1.2|Scheibe:45|graubrot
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
#Milch & Milchprodukte
Milch 1,5 %|47|3.4|4.8|1.5|Glas:200,Schuss:20|
Milch 3,5 %|64|3.3|4.8|3.5|Glas:200,Schuss:20|vollmilch
Laktosefreie Milch 1,5 %|47|3.4|4.8|1.5|Glas:200|
Buttermilch|38|3.5|4|0.5|Glas:200|
Kakao (fertig)|75|3.5|10|1.8|Glas:250|kakaomilch
Kefir|60|3.4|4|3.5|Glas:200|
Ayran|35|1.7|2.5|1.8|Glas:250|
Naturjoghurt 1,5 %|50|4|4.5|1.5|Becher:150,EL:15|joghurt
Naturjoghurt 3,5 %|65|3.8|4.5|3.5|Becher:150,EL:15|joghurt
Griechischer Joghurt 10 %|125|4.5|4|10|EL:20,Becher:150|
Fruchtjoghurt|95|3.5|14|2.5|Becher:150|
Skyr|63|11|4|0.2|Becher:150,Portion:250|
Magerquark|67|12|4|0.3|EL:20,Portion:250|quark
Speisequark 20 %|110|12|3|5|Portion:150|quark
Speisequark 40 %|160|11|3|11.5|Portion:150|quark
Körniger Frischkäse (Hüttenkäse)|90|12|2.6|4|Becher:200,EL:30|cottage,huttenkase,körniger
Proteinpudding|75|10|6|1.5|Becher:200|
Pudding (Fertig)|105|3|17|3|Becher:125|
Milchreis (fertig)|110|3.5|17|3|Becher:200|
Gouda|350|25|0|27|Scheibe:25|käse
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
#Eier
Ei (gekocht)|140|13|0.7|10|Stück:60|eier
Rührei (mit Butter)|200|12|1.5|15|Portion (2 Eier):130|eier
Spiegelei|190|13|0.8|14|Stück:55|eier
Omelett (2 Eier)|170|11|1.5|12.5|Stück:140|eier
Eiklar|50|11|0.7|0.2|Stück:35|eiweiß
#Fleisch & Geflügel
Hähnchenbrust (roh)|110|23|0|1.5|Stück:150|chicken,huhn
Hähnchenbrust (gebraten)|165|31|0|3.6|Stück:120|chicken,huhn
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
Bratwurst|280|14|1|25|Stück:150|grillwurst
Currywurst mit Soße|220|8|8|18|Portion:250|
Wiener Würstchen|260|13|1|23|Stück:50|würstchen
Geflügelwürstchen|200|14|2|15|Stück:50|
Leberkäse|300|12|1|27|Scheibe:120|fleischkäse
Speck|450|13|0.5|45|Scheibe:10|bacon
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
#Alkohol
Pils / Helles|42|0.5|3|0|Flasche (0,5 l):500,Flasche (0,33 l):330,Maß:1000|bier,lager
Weizenbier|45|0.5|3.5|0|Glas (0,5 l):500|bier,weißbier,hefe
Export / Dunkles|46|0.5|3.5|0|Flasche (0,5 l):500|bier
Kölsch|40|0.5|2.5|0|Stange (0,2 l):200|bier
Alt|42|0.5|3|0|Glas (0,25 l):250|bier
Radler|40|0.3|6|0|Flasche (0,5 l):500|alster,bier
Alkoholfreies Bier|25|0.4|5.5|0|Flasche (0,5 l):500|bier 0,0
Alkoholfreies Weizen|25|0.4|5.5|0|Flasche (0,5 l):500|bier 0,0
Cider|45|0|4.5|0|Flasche (0,33 l):330|apfelwein
Rotwein|85|0.1|0.3|0|Glas (0,2 l):200,Glas (0,1 l):100|wein
Weißwein|80|0.1|1|0|Glas (0,2 l):200,Glas (0,1 l):100|wein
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
    out.push({ n, k: +k, p: +p, kh: +kh, fe: +fe, c: cat, ml: /Getränke|Alkohol/.test(cat) || /milch \d|drink|kefir|ayran|buttermilch|kakao|laktosefreie milch/i.test(n), por: [...(por || "").matchAll(/([^:]+?):(\d+(?:\.\d+)?)(?:,|$)/g)].map((m) => [m[1].trim(), +m[2]]), q: norm(n + " " + (al || "").replace(/,/g, " ")) });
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
