/* Lebensmittel: Richtwerte, Suche und Open Food Facts. Nutzen die App und die ältere Ansicht gemeinsam. */
const MEALS = ["Frühstück", "Mittag", "Abend", "Snack", "Getränk"];
function guessMeal() { const h = new Date().getHours(); return h < 11 ? "Frühstück" : h < 15 ? "Mittag" : h < 18 ? "Snack" : "Abend"; }
// ---------- Lebensmittel-Datenbank (Richtwerte pro 100 g bzw. 100 ml) ----------
// [Name, kcal, Protein, Portionen "Label:Gramm|…", Suchbegriffe, Einheit]
const FOOD_DB = [
  // Backwaren & Frühstück
  ["Brötchen (Weizen)", 270, 9, "1 Brötchen:60", "semmel weckle schrippe"],
  ["Vollkornbrötchen", 245, 9, "1 Brötchen:70", "körnerbrötchen"],
  ["Laugenbrezel", 280, 8, "1 Brezel:85", "brezel breze"],
  ["Laugenstange", 285, 8, "1 Stange:80"],
  ["Croissant", 410, 8, "1 Croissant:60"],
  ["Mischbrot", 225, 7, "1 Scheibe:50"],
  ["Vollkornbrot", 215, 7, "1 Scheibe:50", "schwarzbrot"],
  ["Toastbrot", 265, 8, "1 Scheibe:28"],
  ["Knäckebrot", 350, 10, "1 Scheibe:12"],
  ["Haferflocken", 370, 13.5, "Portion:50|Große Portion:80", "porridge oats"],
  ["Müsli (Früchte)", 360, 9, "Portion:60"],
  ["Cornflakes", 375, 7, "Portion:40"],
  ["Pfannkuchen", 220, 7, "1 Stück:100", "crepe eierkuchen"],
  ["Butter", 740, 0.7, "für 1 Brötchen:10|1 TL:5"],
  ["Margarine", 710, 0.2, "1 Portion:10"],
  ["Nutella / Nuss-Nougat-Creme", 540, 6, "1 Portion:20", "nutella"],
  ["Marmelade", 250, 0.3, "1 Portion:20", "konfitüre"],
  ["Honig", 305, 0.4, "1 TL:10"],
  ["Erdnussbutter", 600, 25, "1 EL:15"],
  // Aufschnitt & Käse
  ["Gouda", 360, 25, "1 Scheibe:25", "käse"],
  ["Emmentaler", 380, 28, "1 Scheibe:25", "käse"],
  ["Mozzarella", 250, 18, "1 Kugel:125|halbe Kugel:60"],
  ["Mozzarella light", 160, 19, "1 Kugel:125"],
  ["Feta", 265, 17, "Portion:50"],
  ["Halloumi", 320, 22, "Portion:100"],
  ["Frischkäse", 250, 6, "1 Portion:30", "philadelphia"],
  ["Frischkäse light", 140, 9, "1 Portion:30"],
  ["Kochschinken", 110, 20, "1 Scheibe:20", "schinken"],
  ["Salami", 380, 22, "1 Scheibe:10"],
  ["Putenbrust Aufschnitt", 105, 21, "1 Scheibe:20", "geflügel aufschnitt"],
  ["Leberwurst", 320, 13, "1 Portion:25"],
  // Milchprodukte
  ["Magerquark", 67, 12, "Becher:250|Portion:150", "quark"],
  ["Skyr", 63, 11, "Becher:450|Portion:150"],
  ["Griechischer Joghurt", 130, 6, "Portion:150"],
  ["Naturjoghurt 1,5 %", 47, 4, "Becher:150"],
  ["Fruchtjoghurt", 100, 3.5, "Becher:150"],
  ["Hüttenkäse", 100, 12, "Becher:200"],
  ["Milch 1,5 %", 47, 3.4, "Glas:200|im Kaffee:30", "", "ml"],
  ["Milch 3,5 %", 65, 3.4, "Glas:200|im Kaffee:30", "", "ml"],
  ["Hafermilch", 45, 0.8, "Glas:200|im Kaffee:30", "haferdrink oat", "ml"],
  ["Proteinpudding", 75, 10, "Becher:200", "high protein pudding"],
  ["Proteinshake (Whey mit Wasser)", 380, 75, "1 Messlöffel:30", "whey eiweiß shake protein"],
  ["Ei", 155, 13, "1 Ei (M):55|2 Eier:110|3 Eier:165", "eier spiegelei gekochtes"],
  ["Rührei", 180, 11, "Portion (2 Eier):130|3 Eier:190"],
  // Obst & Gemüse
  ["Banane", 93, 1.1, "1 Banane:120"],
  ["Apfel", 54, 0.3, "1 Apfel:150"],
  ["Birne", 55, 0.4, "1 Birne:160"],
  ["Orange", 47, 1, "1 Orange:180", "apfelsine"],
  ["Mandarine", 50, 0.7, "1 Mandarine:70", "clementine"],
  ["Weintrauben", 70, 0.7, "Handvoll:80|Schale:200"],
  ["Erdbeeren", 32, 0.8, "Schale:250|Portion:150"],
  ["Heidelbeeren", 42, 0.6, "Portion:125", "blaubeeren"],
  ["Avocado", 160, 2, "halbe:70|ganze:140"],
  ["Tomate", 18, 1, "1 Tomate:100|Cherrytomaten Handvoll:80"],
  ["Gurke", 13, 0.6, "halbe:200|Portion:100"],
  ["Paprika", 30, 1, "1 Paprika:160"],
  ["Karotte", 36, 0.8, "1 Karotte:80", "möhre"],
  ["Brokkoli", 35, 3.5, "Portion:200"],
  ["Blattsalat", 15, 1.3, "Portion:80", "salat rucola feldsalat eisberg"],
  ["Zucchini", 20, 1.6, "Portion:200"],
  ["Champignons", 22, 3, "Portion:150", "pilze"],
  ["Mais (Dose)", 80, 2.5, "Portion:70"],
  ["Kidneybohnen", 105, 8, "Dose abgetropft:250|Portion:120"],
  ["Kichererbsen", 125, 7, "Dose abgetropft:240|Portion:120"],
  ["Linsen gekocht", 115, 9, "Portion:200"],
  // Beilagen
  ["Kartoffeln gekocht", 72, 2, "Portion:250|1 Kartoffel:80", "salzkartoffeln pellkartoffeln kartoffel"],
  ["Bratkartoffeln", 140, 2.5, "Portion:250", "kartoffeln"],
  ["Kartoffelpüree", 90, 2, "Portion:250", "püree kartoffeln stampf"],
  ["Pommes frites", 290, 3.4, "kleine Portion:120|große Portion:200", "fritten kartoffeln"],
  ["Süßkartoffel", 86, 1.6, "1 Süßkartoffel:250", "kartoffeln"],
  ["Reis gekocht", 130, 2.7, "Portion:200", "basmati jasmin"],
  ["Reis roh", 350, 7, "Portion:75"],
  ["Nudeln gekocht", 150, 5.5, "Portion:250", "pasta spaghetti penne"],
  ["Nudeln roh", 355, 12.5, "Portion:100|große Portion:125", "pasta spaghetti penne"],
  ["Gnocchi", 150, 4, "Portion:250"],
  ["Couscous gekocht", 112, 3.8, "Portion:200"],
  ["Wrap / Tortilla", 300, 8, "1 Wrap:62"],
  // Fleisch & Fisch
  ["Hähnchenbrust", 110, 23, "1 Filet:180|Portion:150", "hühnchen chicken hähnchen"],
  ["Putenbrust", 105, 24, "Portion:150", "pute"],
  ["Rinderhack", 250, 19, "Portion:125|Packung:500", "hackfleisch"],
  ["Gemischtes Hack", 260, 18, "Portion:125", "hackfleisch"],
  ["Rindersteak", 150, 22, "Steak:200"],
  ["Schweineschnitzel paniert", 230, 18, "1 Schnitzel:180", "schnitzel"],
  ["Frikadelle", 240, 15, "1 Frikadelle:90", "bulette fleischpflanzerl"],
  ["Bratwurst", 300, 13, "1 Wurst:120"],
  ["Lachs", 200, 20, "1 Filet:125"],
  ["Thunfisch (Dose, Wasser)", 110, 25, "Dose abgetropft:150"],
  ["Garnelen", 90, 19, "Portion:150", "shrimps scampi"],
  ["Tofu", 120, 13, "Portion:150"],
  // Gerichte & Imbiss
  ["Döner Kebab", 225, 11, "1 Döner:350", "döner kebap"],
  ["Dürüm", 220, 11, "1 Dürüm:400", "yufka dürüm"],
  ["Dönerteller mit Pommes", 210, 10, "1 Teller:550", "döner teller"],
  ["Lahmacun", 220, 9, "1 Lahmacun:250|mit Salat:300"],
  ["Falafel", 330, 13, "1 Bällchen:20|Portion (6):120"],
  ["Falafel-Wrap", 220, 7, "1 Wrap:350"],
  ["Gyros mit Pommes", 230, 12, "1 Teller:450"],
  ["Currywurst", 260, 10, "mit Soße:250", "curry wurst"],
  ["Currywurst mit Pommes", 260, 7, "1 Portion:450"],
  ["Pizza Margherita", 240, 10, "ganze Pizza:400|halbe:200", "pizza"],
  ["Pizza Salami", 270, 11, "ganze Pizza:420|halbe:210", "pizza"],
  ["Tiefkühlpizza", 245, 9, "ganze Pizza:350", "pizza ristorante"],
  ["Burger (Restaurant)", 250, 13, "1 Burger:300"],
  ["Hamburger (Fastfood)", 250, 12, "1 Burger:105", "mcdonalds"],
  ["Big Mac", 245, 12, "1 Big Mac:220", "mcdonalds"],
  ["Cheeseburger (Fastfood)", 260, 13, "1 Burger:115", "mcdonalds"],
  ["Chicken Nuggets", 250, 15, "6 Stück:100|9 Stück:150|20 Stück:330", "mcdonalds"],
  ["Sushi Maki", 145, 4.5, "1 Stück:25|8 Stück:200", "eat happy maki sushi"],
  ["Sushi Inside-Out Roll", 180, 5, "1 Stück:35|8 Stück:280", "eat happy california roll sushi"],
  ["Sushi Nigiri", 150, 7, "1 Stück:35", "sushi lachs nigiri"],
  ["Sushi-Box (gemischt)", 160, 5.5, "kleine Box:250|große Box:380", "eat happy sushi box"],
  ["Poke Bowl", 140, 8, "1 Bowl:450", "bowl"],
  ["Spaghetti Bolognese", 140, 7, "Portion:450", "nudeln bolo"],
  ["Spaghetti Carbonara", 190, 8, "Portion:400", "nudeln"],
  ["Lasagne", 155, 8, "Portion:350"],
  ["Chili con Carne", 110, 8, "Portion:400", "chili"],
  ["Gulasch", 140, 13, "Portion:300"],
  ["Hähnchen-Curry mit Reis", 140, 8, "Portion:450", "curry"],
  ["Gebratene Nudeln (Asia)", 170, 6, "Portion:400", "asia nudeln bami goreng"],
  ["Gebratener Reis (Asia)", 175, 5, "Portion:400", "nasi goreng"],
  ["Caesar Salad", 150, 9, "Portion:300", "salat"],
  ["Gemischter Salat mit Dressing", 70, 1.5, "Portion:250", "salat"],
  ["Belegtes Brötchen (Käse)", 270, 12, "1 Brötchen:110", "käsebrötchen"],
  ["Belegtes Brötchen (Schinken)", 240, 12, "1 Brötchen:110", "schinkenbrötchen"],
  ["Mettbrötchen", 300, 14, "1 Hälfte:70|ganzes:140", "mett halve hahn"],
  ["Halve Hahn", 300, 14, "1 Halve Hahn:150", "roggenbrötchen käse köln"],
  ["Sandwich (Supermarkt)", 230, 10, "1 Sandwich:180", "rewe to go"],
  ["Rührei mit Speck", 220, 13, "Portion:180"],
  ["Suppe (Eintopf)", 70, 4, "Teller:400", "suppe eintopf linsensuppe"],
  ["Tomatensoße", 50, 1.5, "Portion:150", "sugo tomatensauce sauce"],
  ["Gemüse-Curry mit Reis", 125, 3.5, "Portion:450", "curry vegan linsencurry"],
  ["Chili sin Carne", 95, 5.5, "Teller:400", "chili vegan"],
  ["Ofengemüse", 80, 2, "Portion:300", "gemüse"],
  ["Gebratene Nudeln mit Gemüse", 150, 5, "Portion:400", "asia nudeln"],
  ["Pesto", 450, 5, "1 EL:15|Portion:40"],
  ["Olivenöl", 880, 0, "1 EL:10|1 TL:4", "öl rapsöl"],
  ["Ketchup", 105, 1.2, "1 Portion:20"],
  ["Mayonnaise", 680, 1, "1 Portion:20", "mayo"],
  ["Hummus", 270, 7, "Portion:50"],
  ["Tzatziki", 120, 4, "Portion:50"],
  // Snacks & Süßes
  ["Mandeln", 600, 21, "Handvoll:30"],
  ["Erdnüsse geröstet", 600, 25, "Handvoll:30", "nüsse"],
  ["Studentenfutter", 470, 13, "Handvoll:40", "nüsse"],
  ["Chips", 535, 6, "Handvoll:30|halbe Tüte:85|ganze Tüte:175", "kartoffelchips paprika chips"],
  ["Erdnussflips", 520, 13, "Handvoll:30|Tüte:150", "flips"],
  ["Salzstangen", 380, 10, "Handvoll:30"],
  ["Schokolade (Vollmilch)", 535, 7, "1 Reihe:25|halbe Tafel:50|ganze Tafel:100", "milka ritter sport"],
  ["Zartbitterschokolade", 560, 8, "1 Reihe:25"],
  ["Gummibärchen", 345, 7, "Handvoll:30|Tüte:200", "haribo fruchtgummi"],
  ["Proteinriegel", 360, 33, "1 Riegel:60", "protein bar riegel"],
  ["Müsliriegel", 410, 6, "1 Riegel:25"],
  ["Schokoriegel", 480, 5, "1 Riegel:50", "snickers mars twix"],
  ["Kekse", 480, 6, "3 Kekse:30", "butterkeks cookies"],
  ["Kuchen", 350, 5, "1 Stück:120", "torte"],
  ["Berliner / Krapfen", 360, 7, "1 Stück:80", "berliner krapfen"],
  ["Eis", 210, 3.5, "1 Kugel:60|Becher:150", "eiscreme"],
  ["Popcorn süß", 470, 5, "Kino klein:60|Kino groß:150"],
  // Pflanzlich
  ["Räuchertofu", 165, 17, "halber Block:100|ganzer Block:200", "tofu"],
  ["Tempeh", 180, 19, "Portion:100"],
  ["Seitan", 140, 25, "Portion:100"],
  ["Sojaschnetzel (trocken)", 330, 50, "Portion:40", "sojagranulat soja"],
  ["Sojajoghurt", 50, 4, "Portion:150|Becher:400", "joghurt vegan alpro"],
  ["Sojamilch", 40, 3.3, "Glas:200|im Kaffee:30", "sojadrink", "ml"],
  ["Veganer Burgerpatty", 215, 17, "1 Patty:110", "beyond burger patty"],
  ["Hafersahne", 150, 1, "Portion:50", "cuisine", "ml"],
  ["Tahini", 620, 20, "1 EL:15", "sesammus"],
  ["Edamame", 120, 11, "Portion:100", "soja"],
  // Getränke
  ["Kölsch", 40, 0.4, "1 Stange 0,2 l:200|0,3 l:300|0,4 l:400", "bier früh gaffel reissdorf", "ml", 1],
  ["Pils", 42, 0.5, "0,33 l:330|0,5 l:500|0,4 l:400", "bier", "ml", 1],
  ["Helles", 43, 0.5, "0,5 l:500", "bier", "ml", 1],
  ["Weizenbier", 45, 0.5, "0,5 l:500", "weißbier hefeweizen bier", "ml", 1],
  ["Alkoholfreies Bier", 25, 0.4, "0,33 l:330|0,5 l:500", "bier 0,0 alkoholfrei", "ml"],
  ["Radler", 40, 0.3, "0,33 l:330|0,5 l:500", "alster bier", "ml", 1],
  ["Weißwein", 82, 0.1, "Glas 0,2 l:200|0,1 l:100", "wein", "ml", 1],
  ["Rotwein", 85, 0.1, "Glas 0,2 l:200|0,1 l:100", "wein", "ml", 1],
  ["Sekt / Prosecco", 80, 0.2, "Glas 0,1 l:100", "", "ml", 1],
  ["Aperol Spritz", 105, 0, "1 Glas:250", "spritz cocktail", "ml", 1],
  ["Gin Tonic", 85, 0, "1 Glas:250", "longdrink", "ml", 1],
  ["Cuba Libre / Longdrink mit Cola", 95, 0, "1 Glas:300", "longdrink", "ml", 1],
  ["Schnaps", 230, 0, "1 Kurzer:20", "kurzer shot", "ml", 1],
  ["Cola", 42, 0, "Glas:300|Flasche 0,5 l:500|Dose:330", "coca cola", "ml"],
  ["Cola Zero / Light", 0.3, 0, "Flasche 0,5 l:500|Dose:330", "coke zero", "ml"],
  ["Apfelschorle", 24, 0, "Glas 0,4 l:400|0,5 l:500", "schorle", "ml"],
  ["Orangensaft", 45, 0.7, "Glas:200", "o-saft saft", "ml"],
  ["Eistee", 28, 0, "0,5 l:500", "", "ml"],
  ["Energy Drink", 45, 0, "Dose 0,25 l:250|0,5 l:500", "red bull monster", "ml"],
  ["Cappuccino", 40, 2.2, "1 Tasse:200", "kaffee", "ml"],
  ["Latte Macchiato", 45, 2.5, "1 Glas:300", "kaffee latte", "ml"],
  ["Kaffee schwarz", 2, 0.1, "1 Tasse:200", "espresso", "ml"],
  ["Iso-Getränk", 25, 0, "0,5 l:500", "sportgetränk", "ml"],
];
const unitOf = (n) => (FOOD_DB.find((r) => r[0] === n) || [])[5] || "g";
const fold = (s) => String(s).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
function dbSearch(term) {
  const t = fold(term).trim(); if (!t) return [];
  const words = t.split(/\s+/);
  return FOOD_DB.map((r) => {
    const name = fold(r[0]), al = fold(r[4] || ""); let sc = 0;
    for (const w of words) {
      const stem = w.length > 5 ? w.slice(0, -2) : w;
      if (name.startsWith(w)) sc += 5; else if (name.split(/[\s(/-]+/).some((x) => x.startsWith(stem))) sc += 3; else if (name.includes(stem)) sc += 2; else if (al.split(/\s+/).some((x) => x.startsWith(stem))) sc += 1.5; else return null;
    }
    return [sc - name.length / 100, r];
  }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 10).map(([, r]) => dbItem(r));
}
function dbItem(r) {
  return { name: r[0], per100: { kcal: r[1], protein: r[2] }, unit: r[5] || "g", is_beer: !!r[6],
    portions: (r[3] || "").split("|").filter(Boolean).map((p) => { const [l, g] = p.split(":"); return [l, +g]; }), src: "db" };
}

async function offSearch(term) {
  const f = "code,product_name,product_name_de,brands,nutriments,serving_quantity,countries_tags";
  let list = [];
  try {
    const r = await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(term)}&langs=de&page_size=40&fields=${f}`);
    if (r.ok) { const j = await r.json(); list = j.hits || j.products || []; }
  } catch {}
  if (!list.length) {
    const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(term)}&search_simple=1&action=process&json=1&page_size=40&tagtype_0=countries&tag_contains_0=contains&tag_0=germany&fields=${f}`);
    const j = await r.json(); list = j.products || [];
  }
  const words = fold(term).split(/\s+/).map((w) => (w.length > 5 ? w.slice(0, -2) : w));
  const scored = list.map((p) => { const it = offMap(p, p.code); if (!it) return null;
    const nm = fold(it.name + " " + (p.brands || "")); if (!words.every((w) => nm.includes(w))) return null;
    const de = (p.countries_tags || []).some((c) => /germany|deutschland/.test(c)) ? 1 : 0;
    return [de * 2 + (fold(it.name).startsWith(words[0]) ? 1 : 0), it]; }).filter(Boolean);
  const seen = new Set();
  return scored.sort((a, b) => b[0] - a[0]).map(([, it]) => it).filter((it) => { const k = fold(it.name); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12);
}

function entryFrom(it, amount, mult) {
  if (it.per100 && amount) return { name: it.name, kcal: Math.round(it.per100.kcal * amount / 100), protein: +(it.per100.protein * amount / 100).toFixed(1), grams: Math.round(amount), is_beer: !!it.is_beer, barcode: it.barcode || null };
  return { name: it.name, kcal: Math.round(it.kcal * mult), protein: +((it.protein || 0) * mult).toFixed(1), grams: null, is_beer: !!it.is_beer, barcode: null };
}

async function offProduct(code) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_de,brands,nutriments,serving_quantity`);
  const j = await r.json(); if (j.status !== 1 || !j.product) return null;
  return offMap(j.product, code);
}
function offMap(p, code) {
  const n = p.nutriments || {};
  const kcal = n["energy-kcal_100g"] ?? (n["energy_100g"] ? n["energy_100g"] / 4.184 : null);
  if (kcal == null) return null;
  const name = p.product_name_de || p.product_name, brand = p.brands ? String(p.brands).split(",")[0].trim() : "";
  return { name: name || brand || "Produkt", brand, barcode: code || p.code, per100: { kcal: +kcal, protein: +(n.proteins_100g || 0) }, grams: +(p.serving_quantity) || 100 };
}

