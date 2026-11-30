/** Fixed local photos for Cyprus venues. No runtime network requests. */
export interface VenuePhoto {
  url: string;
  descriptionUrl: string;
  attribution: string;
}

const LOCAL_PHOTOS = new Set<string>([
  "cyprus-beach-agia-napa-landa",
  "cyprus-beach-agia-napa-makronisos",
  "cyprus-beach-agia-napa-vathia-gonia",
  "cyprus-beach-paralimni-agia-triada",
  "cyprus-beach-paralimni-fig-tree-beach",
  "cyprus-beach-paralimni-kappari",
  "cyprus-beach-paralimni-louma-golden-coast",
  "cyprus-beach-paralimni-pernera",
  "cyprus-beach-paralimni-vrysi-a",
  "cyprus-beach-paralimni-vrysi-b",
  "cyprus-beach-paralimni-vrysi-c",
  "cyprus-beach-paralimni-vyzakia-cavo-maris",
  "cyprus-beach-sotira-agia-thekla",
  "cyprus-beach-larnaca-finikoudes",
  "cyprus-beach-larnaca-kastella",
  "cyprus-beach-larnaca-mckenzie",
  "cyprus-beach-alam-inos-municipal-beach",
  "cyprus-beach-ormidia-municipal-beach-louma",
  "cyprus-beach-pervolia-faros",
  "cyprus-beach-pyla-municipal-beach",
  "cyprus-beach-voroklini-municipal-beach",
  "cyprus-beach-voroklini-yiannades",
  "cyprus-beach-limassol-akti-olympion-a",
  "cyprus-beach-agios-tychonas-aphrodite",
  "cyprus-beach-agios-tychonas-armonia",
  "cyprus-beach-agios-tychonas-vouppa",
  "cyprus-beach-germasogeia-dasoudi",
  "cyprus-beach-germasogeia-naftikos-omilos-lemesou-ammochostou",
  "cyprus-beach-episkopi-kourion",
  "cyprus-beach-parekklisia-municipal-beach",
  "cyprus-beach-pentakomo-governor-s-beach",
  "cyprus-beach-pissouri-mounti",
  "cyprus-beach-paphos-alykes",
  "cyprus-beach-paphos-faros",
  "cyprus-beach-paphos-municipal-baths",
  "cyprus-beach-paphos-vrysoudia-a-sodap",
  "cyprus-beach-geroskipou-municipal-beach",
  "cyprus-beach-neo-chorio-latchi-a",
  "cyprus-beach-neo-chorio-latchi-b",
  "cyprus-beach-neo-chorio-latchi-c",
  "cyprus-beach-neo-chorio-xistarokampos",
  "cyprus-beach-pegeia-coral-bay",
  "cyprus-beach-polis-municipal-beach",
  "cyprus-beach-pomos-akrotiri-pomou-koskinas",
  "cyprus-beach-agia-napa-nissi",
  "cyprus-beach-agia-napa-pantachou",
  "cyprus-beach-paralimni-vrysoudia",
  "cyprus-beach-pervolia-municipal-beach",
  "cyprus-beach-pyla-dasaki-beach",
  "cyprus-beach-limassol-akti-olympion-b",
  "cyprus-beach-agios-athanasios-miami",
  "cyprus-beach-pissouri-pissouri-municipal-beach",
  "cyprus-beach-pyrgos-aoratoi",
  "cyprus-beach-pyrgos-panagies",
  "cyprus-beach-paphos-pachyammos",
  "cyprus-beach-pegeia-kafizis",
  "cyprus-nicosia-museum",
  "cyprus-larnaca-museum",
  "cyprus-limassol-pharmacy-museum",
]);

const ATTRIBUTED_PHOTOS: Record<
  string,
  Pick<VenuePhoto, "descriptionUrl" | "attribution">
> = {
  "nicosia-shacolas-tower": {
    descriptionUrl:
      "https://commons.wikimedia.org/wiki/File:Nicosia_01-2017_img20_View_from_Shacolas_Tower.jpg",
    attribution: "A.Savin · FAL",
  },
  "limassol-castle": {
    descriptionUrl:
      "https://commons.wikimedia.org/wiki/File:Interior_of_Limassol_Castle,_Cyprus.jpg",
    attribution: "Julian Lupyan · CC0",
  },
  "larnaca-agios-lazaros": {
    descriptionUrl:
      "https://commons.wikimedia.org/wiki/File:2022_03_Larnaca_Saint_Lazarus_Church.jpg",
    attribution: "Qasinka · CC0",
  },
  "paphos-tombs-of-kings": {
    descriptionUrl:
      "https://commons.wikimedia.org/wiki/File:Tombs_of_the_Kings_Paphos_Cyprus_17.jpg",
    attribution: "Nikodem Nijaki · CC BY-SA 3.0",
  },
  "famagusta-ayia-napa-monastery": {
    descriptionUrl:
      "https://commons.wikimedia.org/wiki/File:Monastery_of_Ayia_Napa,_Cyprus_(52102539557).jpg",
    attribution: "Andrew Milligan sumo · CC BY 2.0",
  },
  "kyrenia-castle": {
    descriptionUrl:
      "https://commons.wikimedia.org/wiki/File:Kyrenia_Castle,_Kyrenia,_Northen_Cyprus_05.jpg",
    attribution: "Michal Klajban · CC BY-SA 4.0",
  },
};

export function getVenuePhotos(id: string, _title: string): Promise<VenuePhoto[]> {
  const attributed = ATTRIBUTED_PHOTOS[id];
  if (attributed) {
    return Promise.resolve([
      {
        url: `/venue-photos/${id}.jpg`,
        ...attributed,
      },
    ]);
  }
  if (!LOCAL_PHOTOS.has(id)) return Promise.resolve([]);
  return Promise.resolve([{
    url: `/venue-photos/${id}.jpg`,
    descriptionUrl: '',
    attribution: 'Local photo',
  }]);
}

export function getVenuePhoto(id: string, title: string): Promise<VenuePhoto | null> {
  return getVenuePhotos(id, title).then(photos => photos[0] ?? null);
}

export function getPreferredPhotoIndex(_id: string): number { return 0; }
export function setPreferredPhotoIndex(_id: string, _index: number): void {}
