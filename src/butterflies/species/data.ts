/**
 * Species records. Each entry was checked against the web sources listed in `sources`
 * (USFWS, Missouri Dept. of Conservation, Australian Biological Resources Study,
 * Animal Diversity Web, NIH/PMC, Wikipedia). These are web-checked, NOT yet checked
 * against GBIF, Catalogue of Life or iNaturalist; `checkStatus` says so.
 */
export interface Species {
  id: string;
  scientificName: string;
  commonName: string;
  family: string;
  range: string;
  habitat: string;
  hostPlants: string[];
  conservationNote: string;
  checkStatus: 'web-checked' | 'draft';
  sources: string[];
  colorHex: string; // placeholder model tint only
}

export const SPECIES: Species[] = [
  {
    id: 'danaus-plexippus',
    scientificName: 'Danaus plexippus',
    commonName: 'Monarch',
    family: 'Nymphalidae',
    range: 'Native to North America, now found in about 90 countries and island groups worldwide',
    habitat: 'Fields, roadsides, open areas and gardens with milkweed and flowering plants',
    hostPlants: ['Milkweed (Asclepias)'],
    conservationNote:
      'IUCN listed the migratory subspecies as Endangered on 21 July 2022 (MDC).',
    checkStatus: 'web-checked',
    sources: [
      'https://www.fws.gov/species/monarch-danaus-plexippus',
      'https://mdc.mo.gov/discover-nature/field-guide/monarch',
      'https://www.frontiersin.org/articles/10.3389/fevo.2019.00362',
    ],
    colorHex: '#e07b1a',
  },
  {
    id: 'papilio-machaon',
    scientificName: 'Papilio machaon',
    commonName: 'Old World swallowtail',
    family: 'Papilionidae',
    range:
      'Holarctic: Europe, Asia (to Japan), North Africa, and North America (Alaska, Canada, western US)',
    habitat: 'Varied habitats, including open country and alpine meadows (Animal Diversity Web)',
    hostPlants: ['Umbellifers (Apiaceae), such as fennel, dill, parsnip, carrot and parsley'],
    conservationNote:
      'No special concerns listed by Animal Diversity Web; protected by law in some European provinces and countries (Wikipedia).',
    checkStatus: 'web-checked',
    sources: [
      'https://en.wikipedia.org/wiki/Papilio_machaon',
      'https://animaldiversity.org/accounts/Papilio_machaon',
      'https://www.nmns.edu.tw/en/our-research/featured/Collection-E00408',
    ],
    colorHex: '#f2d33c',
  },
  {
    id: 'vanessa-cardui',
    scientificName: 'Vanessa cardui',
    commonName: 'Painted lady',
    family: 'Nymphalidae',
    range: 'Nearly worldwide, except South America and Antarctica (MDC); migratory',
    habitat: 'Open fields, gardens and open areas (MDC)',
    hostPlants: ['Thistles (Cirsium)', 'Mallow family (Malvaceae)', 'Over 100 non-woody plant species'],
    conservationNote: 'Not listed as threatened; a migratory species.',
    checkStatus: 'web-checked',
    sources: [
      'https://mdc.mo.gov/discover-nature/field-guide/painted-lady',
      'https://hermes.cde.state.co.us/islandora/object/co:36531/datastream/OBJ/view',
      'https://en.wikipedia.org/wiki/Painted_lady',
    ],
    colorHex: '#d9775b',
  },
  {
    id: 'morpho-menelaus',
    scientificName: 'Morpho menelaus',
    commonName: 'Menelaus blue morpho',
    family: 'Nymphalidae',
    range: 'Native to Central and South America',
    habitat: 'Tropical forest, flying along forest edges, streams and clearings (genus Morpho is forest-associated)',
    hostPlants: ['Erythroxylum', 'Dalbergia (Fabaceae)'],
    conservationNote:
      'Blue morphos are threatened by tropical deforestation (Wikipedia, genus-level). Species status not yet checked.',
    checkStatus: 'web-checked',
    sources: [
      'https://en.wikipedia.org/wiki/Morpho_menelaus',
      'https://en.wikipedia.org/wiki/Morpho_(genus)',
    ],
    colorHex: '#2d6fd6',
  },
  {
    id: 'papilio-ulysses',
    scientificName: 'Papilio ulysses',
    commonName: 'Ulysses swallowtail',
    family: 'Papilionidae',
    range:
      'Northeastern Queensland (Australia), Indonesia (Aru Islands, Maluku, Irian Jaya), Papua New Guinea and the Solomon Islands',
    habitat: 'Tropical rainforest margins and suburban gardens (EOL)',
    hostPlants: ['Euodia / Melicope (Rutaceae)', 'Citrus (Rutaceae)'],
    conservationNote: 'Not considered endangered (EOL).',
    checkStatus: 'web-checked',
    sources: [
      'https://biodiversity.org.au/afd/taxa/Ulysses_Swallowtail',
      'https://en.wikipedia.org/wiki/Papilio_ulysses',
      'https://eol.org/pages/131289/articles',
    ],
    colorHex: '#2a7fd1',
  },
  {
    id: 'pieris-rapae',
    scientificName: 'Pieris rapae',
    commonName: 'Cabbage white',
    family: 'Pieridae',
    range:
      'Native to Europe and Asia; introduced to every continent except South America and Antarctica',
    habitat: 'Gardens, farmland and other cultivated land (EOL)',
    hostPlants: ['Cabbage family (Brassicaceae)', 'Garden nasturtium (Tropaeolum)'],
    conservationNote: 'Least Concern (EOL / IUCN). A widespread crop pest.',
    checkStatus: 'web-checked',
    sources: [
      'https://en.wikipedia.org/wiki/Pieris_rapae',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC6778179',
      'https://butterfly.ucdavis.edu/butterfly/pieris/rapae',
    ],
    colorHex: '#f4f1e8',
  },
];
