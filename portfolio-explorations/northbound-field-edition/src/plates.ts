export const plates = [
  {
    id: 'koli',
    title: 'Landscape from Koli',
    year: 1928,
    record: '1D3C355938AB2BB2E5C2AD23CEC0DE6F',
    photographer: 'Yehia Eweis',
    focus: [41, 46],
    palette: ['#524737', '#946348', '#c1a58a', '#879ca8', '#c4cabb'],
    alt: 'A red-barked pine leans out over an ochre rock face. Low islands recede into the pale blue water of Lake Pielinen.',
  },
  {
    id: 'koli-study',
    title: 'Study from Koli',
    year: 1895,
    record: '451990E5967A65EE59881280D3DC2A2D',
    photographer: 'Yehia Eweis',
    focus: [76, 40],
    palette: ['#37483b', '#6e784e', '#ba9268', '#a2918f', '#a6abbd'],
    alt: 'Two slender pines rise from pink-grey rock above a wooded ridge. A strip of pale lake winds into the distance.',
  },
  {
    id: 'pielisjarvi',
    title: 'Autumn Landscape of Lake Pielisjärvi',
    year: 1899,
    record: '8CC6648B4672B45688F67F347CC68582',
    photographer: 'Hannu Aaltonen',
    focus: [41, 51],
    palette: ['#3e3c36', '#594736', '#8c7a5e', '#a8a499', '#c1bca2'],
    alt: 'Ochre woodlands descend towards silver water. Successive headlands dissolve into a low bank of cloud.',
  },
] as const

export type Plate = (typeof plates)[number]
export const imageOf = (plate: Plate, size = 1600) =>
  '/art/' + plate.id + '-' + size + '.webp'
export const recordOf = (plate: Plate) =>
  'https://www.finna.fi/Record/kansallisgalleria.' + plate.record + '?lng=en-gb'
export const cv = 'https://flowcv.com/resume/ufj2gfikvl'
