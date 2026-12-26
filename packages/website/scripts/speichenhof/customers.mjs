// Invented bike shops. `note` is what Mehmet knows about a customer and what
// stands in no file until step 2 of the course writes it down.
export const CUSTOMERS = [
  [
    "K-101",
    "Radstube am Anger",
    "Svenja Kolb",
    {
      habit: [
        ["31-284", 50],
        ["31-285", 25],
      ],
      de: "„Das Übliche“ sind 50 Schläuche 28 Zoll Autoventil (31-284) und 25 mit Blitzventil (31-285).",
      en: "“The usual” means 50 tubes 28 inch Schrader (31-284) and 25 with Dunlop valve (31-285).",
    },
  ],
  [
    "K-102",
    "Speiche & Söhne",
    "Harald Dietz",
    {
      habit: [["10-111", 20]],
      de: "„Ketten wie immer“ heißt 20 Stück 11-fach (10-111).",
      en: "“Chains as always” means 20 pieces, 11-speed (10-111).",
    },
  ],
  [
    "K-103",
    "Fahrradladen Lindenhof",
    "Aylin Demir",
    {
      habit: [
        ["20-501", 25],
        ["20-503", 25],
      ],
      de: "„Einmal Beläge für die Werkstatt“ sind je 25 Paar 20-501 und 20-503.",
      en: "“Pads for the workshop” means 25 pairs each of 20-501 and 20-503.",
    },
  ],
  [
    "K-104",
    "Kettenwerk Süd",
    "Florian Mayr",
    {
      habit: [
        ["70-001", 12],
        ["70-010", 6],
      ],
      de: "„Werkstattpaket“ sind 12 Kettenöl (70-001) und 6 Kettenreiniger (70-010).",
      en: "“Workshop pack” means 12 chain oil (70-001) and 6 chain cleaner (70-010).",
    },
  ],
  [
    "K-105",
    "Zweirad Tannert",
    "Birgit Tannert",
    {
      habit: [
        ["30-282", 10],
        ["31-284", 25],
      ],
      de: "„Frühjahrsset“ sind 10 Reifen 47-622 (30-282) und 25 Schläuche Autoventil (31-284).",
      en: "“Spring set” means 10 tyres 47-622 (30-282) and 25 Schrader tubes (31-284).",
    },
  ],
  [
    "K-106",
    "Pedal Punkt",
    "Jonas Wirth",
    {
      habit: [["60-002", 20]],
      de: "Mit „die Günstigen“ meint er Pedal 60-002, immer 20 Paar.",
      en: "By “the cheap ones” he means pedal 60-002, always 20 pairs.",
    },
  ],
  [
    "K-107",
    "Radwerkstatt Osterfeld",
    "Katrin Osterfeld",
    {
      habit: [
        ["33-290", 200],
        ["33-292", 200],
      ],
      de: "„Speichen auffüllen“ sind je 200 Stück 33-290 und 33-292.",
      en: "“Top up the spokes” means 200 pieces each of 33-290 and 33-292.",
    },
  ],
  [
    "K-108",
    "Drahtesel Depot",
    "Milan Petrovic",
    {
      habit: [
        ["22-011", 50],
        ["22-012", 50],
      ],
      de: "„Einmal Züge“ sind 50 Bremszüge (22-011) und 50 Schaltzüge (22-012).",
      en: "“One lot of cables” means 50 brake cables (22-011) and 50 gear cables (22-012).",
    },
  ],
  [
    "K-109",
    "Velo Eck",
    "Sabine Rau",
    {
      habit: [
        ["40-140", 10],
        ["40-210", 10],
      ],
      de: "„Licht wie letztes Mal“ sind 10 Frontlichter 40-140 und 10 Rücklichter 40-210.",
      en: "“Lights like last time” means 10 front lights 40-140 and 10 rear lights 40-210.",
    },
  ],
  ["K-110", "Bergab Bikes", "Lukas Hinterseer"],
  ["K-111", "Radhof Wiesengrund", "Ute Bamberg"],
  ["K-112", "Stadtrad Werkstatt", "Emre Kaya"],
  ["K-113", "Fahrradkeller Nord", "Hinnerk Petersen"],
  ["K-114", "Rückenwind Räder", "Nele Fischer"],
  ["K-115", "Zahnkranz Laden", "Matthias Voss"],
  ["K-116", "Die Radschmiede", "Paul Brenner"],
  ["K-117", "Kurbel & Co.", "Leonie Arndt"],
  ["K-118", "Zweirad Hollmann", "Dieter Hollmann"],
  ["K-119", "E-Rad Zentrum Talblick", "Nadine Scholz"],
  ["K-120", "Luftpumpe Fahrräder", "Tarek Aziz"],
  ["K-121", "Radgeber", "Christine Lohse"],
  ["K-122", "Fahrrad Butzke", "Olaf Butzke"],
  ["K-123", "Lenkwerk", "Hannah Seidel"],
  ["K-124", "Bike Schuppen", "Marco Reinhardt"],
  ["K-125", "Radlager Altmühle", "Gerd Zöllner"],
  ["K-126", "Sattelfest", "Yvonne Krämer"],
  ["K-127", "Freilauf Fahrräder", "Dennis Opitz"],
  ["K-128", "Kleine Radküche", "Mira Sommer"],
  ["K-129", "Zweirad Quandt", "Rolf Quandt"],
  ["K-130", "Gepäckträger Laden", "Isabel Moreno"],
  ["K-131", "Vorderrad Vertrieb", "Stefan Glas"],
  ["K-132", "Nabe 36", "Joachim Bauer"],
  ["K-133", "Radfuchs", "Melanie Fuchs"],
  ["K-134", "Kettenblatt Kollektiv", "Robin Thal"],
  ["K-135", "Fahrradhaus Mühlbach", "Andrea Mühlbach"],
  ["K-136", "Tretlager", "Piotr Nowak"],
  ["K-137", "Speedy Zweirad", "Kevin Lang"],
  ["K-138", "Rad & Rast", "Monika Uhl"],
  ["K-139", "Werkstatt Radlos", "Finn Jacobs"],
  ["K-140", "Zweiradtechnik Haller", "Bernd Haller"],
].map(([id, shop, person, note]) => ({ id, shop, person, ...(note ? { note } : {}) }));
