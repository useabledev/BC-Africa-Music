/**
 * Stub data for milestone 1.
 *
 * Every screen reads from this module (directly or through `royalties.ts`).
 * A later milestone replaces these exports with Netlify Database queries —
 * keep the shapes stable and swap the source.
 */

export type Role = 'listener' | 'artist' | 'admin'

export interface LyricLine {
  /** seconds from track start; null while the line is not yet synced */
  time: number | null
  text: string
}

export interface Track {
  id: string
  title: string
  artistSlug: string
  releaseId: string
  duration: number
  isrc: string
  lifetimeStreams: number
  lyrics?: LyricLine[]
  writers: string[]
}

export interface Release {
  id: string
  artistSlug: string
  title: string
  type: 'Single' | 'EP' | 'Album'
  released: string
  upc: string
}

export interface BrandKit {
  tagline: string
  palette: { name: string; hex: string }[]
  typeface: { display: string; body: string }
  bioShort: string
  pressQuote: { quote: string; source: string }
  dos: string[]
  donts: string[]
}

export interface Artist {
  slug: string
  name: string
  city: string
  country: string
  genre: string
  image: string
  signed: string
  monthlyListeners: number
  followers: number
  bio: string
  /** relative stream volume used to derive per-artist stream counts */
  streamWeight: number
  payoutMethod: string
  currency: { code: string; perUsd: number }
  brand: BrandKit
}

export interface Platform {
  id: string
  name: string
  /** USD paid to the label per stream (blended average, sample values) */
  ratePerStream: number
}

export interface Contract {
  id: string
  artistSlug: string
  title: string
  kind: 'Recording' | 'Publishing' | 'Sync licence' | 'Distribution'
  status: 'Active' | 'Awaiting signature' | 'Expired'
  start: string
  end: string
  /** artist's share of net receipts after distribution fee */
  artistShare: number
  /** label distribution fee taken off gross platform receipts */
  distributionFee: number
  /** withholding tax applied to artist payable */
  withholdingTax: number
  advance: number
  /** amount already recouped before the first month in the stream data */
  recoupedBefore: number
  territory: string
  terms: string[]
  timeline: { date: string; event: string }[]
}

export interface LabelUser {
  id: string
  name: string
  email: string
  role: Role
  artistSlug?: string
  lastActive: string
}

export const platforms: Platform[] = [
  { id: 'spotify', name: 'Spotify', ratePerStream: 0.00312 },
  { id: 'apple', name: 'Apple Music', ratePerStream: 0.00617 },
  { id: 'youtube', name: 'YouTube Music', ratePerStream: 0.00203 },
  { id: 'boomplay', name: 'Boomplay', ratePerStream: 0.00068 },
  { id: 'audiomack', name: 'Audiomack', ratePerStream: 0.00094 },
  { id: 'deezer', name: 'Deezer', ratePerStream: 0.00418 },
  { id: 'tiktok', name: 'TikTok', ratePerStream: 0.00031 },
]

/** Reporting months, oldest first. */
export const months = [
  'Dec 2025',
  'Jan 2026',
  'Feb 2026',
  'Mar 2026',
  'Apr 2026',
  'May 2026',
  'Jun 2026',
  'Jul 2026',
  'Aug 2026',
  'Sep 2026',
  'Oct 2026',
  'Nov 2026',
]

export const artists: Artist[] = [
  {
    slug: 'amara-eze',
    name: 'Amara Eze',
    city: 'Lagos',
    country: 'Nigeria',
    genre: 'Afrobeats · Alté',
    image: '/img/artist-amara.png',
    signed: '2023',
    monthlyListeners: 1_284_917,
    followers: 412_380,
    bio: 'Amara writes night-drive songs about Lagos — the bridges, the generator hum, the conversations that only happen after midnight. Her 2026 single “Third Mainland” became the label’s most-streamed record in its first month.',
    streamWeight: 1,
    payoutMethod: 'Bank transfer · GTBank ••4821',
    currency: { code: 'NGN', perUsd: 1538.4 },
    brand: {
      tagline: 'Songs for the city after midnight.',
      palette: [
        { name: 'Bridge Navy', hex: '#0E2240' },
        { name: 'Lagoon', hex: '#2F7FC1' },
        { name: 'Streetlight', hex: '#E9C46A' },
        { name: 'Haze', hex: '#D7E6F2' },
      ],
      typeface: { display: 'Archivo Expanded', body: 'Figtree' },
      bioShort:
        'Lagos-born singer-songwriter blending Afrobeats rhythm with alté texture.',
      pressQuote: {
        quote: 'A voice that sounds like the city exhaling.',
        source: 'Pulse Weekly',
      },
      dos: [
        'Use portrait photography on dark navy backgrounds',
        'Keep the wordmark in all caps with generous tracking',
        'Pair Streetlight only with Bridge Navy',
      ],
      donts: [
        'Do not place the wordmark over busy crowd shots',
        'Do not recolor press photos with warm filters',
      ],
    },
  },
  {
    slug: 'kofi-adjei',
    name: 'Kofi Adjei',
    city: 'Kumasi',
    country: 'Ghana',
    genre: 'Highlife · Palm-wine',
    image: '/img/artist-kofi.png',
    signed: '2021',
    monthlyListeners: 538_204,
    followers: 167_955,
    bio: 'Kofi plays highlife the way his grandfather taught him — two guitars talking to each other — then hands the groove to a drum machine. His live shows run long on purpose.',
    streamWeight: 0.46,
    payoutMethod: 'Mobile money · MTN MoMo ••0917',
    currency: { code: 'GHS', perUsd: 15.12 },
    brand: {
      tagline: 'Two guitars, one conversation.',
      palette: [
        { name: 'Kente Indigo', hex: '#1B2F6B' },
        { name: 'Palm', hex: '#3E8E7E' },
        { name: 'Cocoa', hex: '#6B4A3A' },
        { name: 'Cotton', hex: '#F1EDE4' },
      ],
      typeface: { display: 'Instrument Serif', body: 'Figtree' },
      bioShort: 'Kumasi guitarist reviving palm-wine highlife for the club.',
      pressQuote: {
        quote: 'Highlife with its sleeves rolled up.',
        source: 'Accra Sound Review',
      },
      dos: ['Show the guitar in every key visual', 'Use serif type for titles'],
      donts: ['Avoid neon or club-light treatments'],
    },
  },
  {
    slug: 'zola-mthembu',
    name: 'Zola Mthembu',
    city: 'Durban',
    country: 'South Africa',
    genre: 'Amapiano · Deep house',
    image: '/img/artist-zola.png',
    signed: '2024',
    monthlyListeners: 902_663,
    followers: 288_140,
    bio: 'Zola builds amapiano sets from field recordings of Durban taxi ranks and church choirs. Her log-drum patterns are sampled in clubs from Joburg to London.',
    streamWeight: 0.78,
    payoutMethod: 'Bank transfer · Capitec ••3350',
    currency: { code: 'ZAR', perUsd: 17.86 },
    brand: {
      tagline: 'The log drum is a prayer.',
      palette: [
        { name: 'Club Blue', hex: '#122C5A' },
        { name: 'Ultraviolet', hex: '#5B4BC4' },
        { name: 'Signal', hex: '#7FE0D2' },
        { name: 'Smoke', hex: '#C9D3DE' },
      ],
      typeface: { display: 'Archivo Expanded', body: 'JetBrains Mono' },
      bioShort: 'Durban DJ-producer turning field recordings into amapiano.',
      pressQuote: {
        quote: 'The most patient drop in South African dance music.',
        source: 'Groove Atlas',
      },
      dos: ['Use monospaced type for set times and credits'],
      donts: ['Do not crop the headphones out of portraits'],
    },
  },
  {
    slug: 'baraka-otieno',
    name: 'Baraka Otieno',
    city: 'Nairobi',
    country: 'Kenya',
    genre: 'Hip-hop · Gengetone',
    image: '/img/artist-baraka.png',
    signed: '2022',
    monthlyListeners: 421_877,
    followers: 139_602,
    bio: 'Baraka raps in Sheng, Dholuo and English, sometimes in the same bar. He records verses on matatu rides and keeps the engine noise in the mix.',
    streamWeight: 0.37,
    payoutMethod: 'Mobile money · M-Pesa ••7721',
    currency: { code: 'KES', perUsd: 129.3 },
    brand: {
      tagline: 'Rooftop verses for the 254.',
      palette: [
        { name: 'Denim', hex: '#23436E' },
        { name: 'Matatu Teal', hex: '#2BA5A0' },
        { name: 'Asphalt', hex: '#2A2F36' },
        { name: 'Chalk', hex: '#EDEFF2' },
      ],
      typeface: { display: 'Archivo Condensed', body: 'Figtree' },
      bioShort: 'Nairobi rapper switching between Sheng, Dholuo and English.',
      pressQuote: {
        quote: 'Nairobi’s sharpest pen right now.',
        source: 'The 254 Desk',
      },
      dos: ['Shoot at blue hour or night', 'Use condensed type for titles'],
      donts: ['No studio-white backgrounds'],
    },
  },
  {
    slug: 'sekou-diabate',
    name: 'Sékou Diabaté',
    city: 'Bamako',
    country: 'Mali',
    genre: 'Mande · Kora',
    image: '/img/artist-sekou.png',
    signed: '2020',
    monthlyListeners: 196_340,
    followers: 88_415,
    bio: 'A seventh-generation kora player, Sékou records in a single room with the windows open. His albums are sequenced to be heard start to finish.',
    streamWeight: 0.19,
    payoutMethod: 'Bank transfer · Ecobank ••1186',
    currency: { code: 'XOF', perUsd: 598.7 },
    brand: {
      tagline: 'Twenty-one strings, seven generations.',
      palette: [
        { name: 'Indigo Boubou', hex: '#1E2E5C' },
        { name: 'Niger', hex: '#4E7FA6' },
        { name: 'Laterite', hex: '#A3573A' },
        { name: 'Shea', hex: '#F3E9D8' },
      ],
      typeface: { display: 'Instrument Serif', body: 'Figtree' },
      bioShort: 'Bamako kora master recording intimate, single-room albums.',
      pressQuote: {
        quote: 'Each note is placed like a stone in a wall.',
        source: 'Sahel Review',
      },
      dos: ['Use natural window light imagery'],
      donts: ['Do not add electronic or glitch effects to visuals'],
    },
  },
  {
    slug: 'nia-mwakasege',
    name: 'Nia Mwakasege',
    city: 'Dar es Salaam',
    country: 'Tanzania',
    genre: 'Bongo Flava · R&B',
    image: '/img/artist-nia.png',
    signed: '2025',
    monthlyListeners: 644_018,
    followers: 201_733,
    bio: 'Nia’s debut EP was written on the Kigamboni ferry. She sings in Swahili first and translates the hooks only when the melody asks for it.',
    streamWeight: 0.55,
    payoutMethod: 'Mobile money · M-Pesa TZ ••4402',
    currency: { code: 'TZS', perUsd: 2471 },
    brand: {
      tagline: 'Ferry songs from Kigamboni.',
      palette: [
        { name: 'Harbour', hex: '#1D4E89' },
        { name: 'Sky Dress', hex: '#7FB7E6' },
        { name: 'Gold Leaf', hex: '#D9A441' },
        { name: 'Shell', hex: '#F5F1EA' },
      ],
      typeface: { display: 'Instrument Serif Italic', body: 'Figtree' },
      bioShort: 'Dar es Salaam singer writing Swahili-first R&B.',
      pressQuote: {
        quote: 'Bongo Flava with the windows rolled down.',
        source: 'Dar Culture Mag',
      },
      dos: ['Use bright, airy daylight photography'],
      donts: ['Do not use dark, moody grading'],
    },
  },
]

export const releases: Release[] = [
  { id: 'rel-third-mainland', artistSlug: 'amara-eze', title: 'Third Mainland', type: 'Single', released: '2026-03-13', upc: '196871442301' },
  { id: 'rel-generator-hum', artistSlug: 'amara-eze', title: 'Generator Hum', type: 'EP', released: '2025-08-22', upc: '196871442288' },
  { id: 'rel-two-guitars', artistSlug: 'kofi-adjei', title: 'Two Guitars Talking', type: 'Album', released: '2025-11-07', upc: '196871442219' },
  { id: 'rel-log-drum', artistSlug: 'zola-mthembu', title: 'Log Drum Prayer', type: 'EP', released: '2026-05-29', upc: '196871442356' },
  { id: 'rel-matatu', artistSlug: 'baraka-otieno', title: 'Matatu Sessions', type: 'EP', released: '2026-02-20', upc: '196871442332' },
  { id: 'rel-open-windows', artistSlug: 'sekou-diabate', title: 'Open Windows', type: 'Album', released: '2025-06-06', upc: '196871442190' },
  { id: 'rel-kigamboni', artistSlug: 'nia-mwakasege', title: 'Kigamboni', type: 'EP', released: '2026-09-18', upc: '196871442417' },
]

export const tracks: Track[] = [
  {
    id: 'trk-third-mainland',
    title: 'Third Mainland',
    artistSlug: 'amara-eze',
    releaseId: 'rel-third-mainland',
    duration: 204,
    isrc: 'NGBCA2600114',
    lifetimeStreams: 14_382_911,
    writers: ['Amara Eze', 'Tobi Adekunle'],
    lyrics: [
      { time: 0, text: '♪' },
      { time: 12.4, text: 'Headlights running on the water' },
      { time: 16.8, text: 'Third Mainland at a quarter to two' },
      { time: 21.2, text: 'Mama said the city never sleeps, my daughter' },
      { time: 26.0, text: 'But tonight it’s only dreaming about you' },
      { time: 31.5, text: 'Oya, hold me, no let go' },
      { time: 35.2, text: 'Traffic dey, but my heart dey go slow' },
      { time: 39.6, text: 'Every light for Lagos, na you I know' },
      { time: 44.0, text: 'Third Mainland, carry me home' },
      { time: 49.8, text: '♪' },
      { time: 58.3, text: 'Danfo singing in the distance' },
      { time: 62.7, text: 'Lagoon is silver, the moon is new' },
      { time: 67.1, text: 'I been running from the noise and the resistance' },
      { time: 71.9, text: 'But every road I take is leading back to you' },
      { time: 77.4, text: 'Oya, hold me, no let go' },
      { time: 81.1, text: 'Traffic dey, but my heart dey go slow' },
      { time: 85.5, text: 'Every light for Lagos, na you I know' },
      { time: 89.9, text: 'Third Mainland, carry me home' },
      { time: 96.0, text: '♪' },
    ],
  },
  {
    id: 'trk-generator-hum',
    title: 'Generator Hum',
    artistSlug: 'amara-eze',
    releaseId: 'rel-generator-hum',
    duration: 187,
    isrc: 'NGBCA2500087',
    lifetimeStreams: 6_204_558,
    writers: ['Amara Eze'],
    lyrics: [
      { time: 0, text: '♪' },
      { time: 9.2, text: 'NEPA took the light again' },
      { time: 13.0, text: 'So we sing above the generator hum' },
      { time: 17.4, text: 'Candle on the window, you’re my only friend' },
      { time: 21.8, text: 'Hold the note until the morning come' },
      { time: 27.5, text: '♪' },
    ],
  },
  { id: 'trk-ikoyi-rain', title: 'Ikoyi Rain', artistSlug: 'amara-eze', releaseId: 'rel-generator-hum', duration: 219, isrc: 'NGBCA2500088', lifetimeStreams: 3_118_032, writers: ['Amara Eze', 'Femi Bankole'] },
  { id: 'trk-two-guitars', title: 'Two Guitars Talking', artistSlug: 'kofi-adjei', releaseId: 'rel-two-guitars', duration: 262, isrc: 'GHBCA2500031', lifetimeStreams: 4_871_206, writers: ['Kofi Adjei'] },
  { id: 'trk-adwoa', title: 'Adwoa (Sunday Best)', artistSlug: 'kofi-adjei', releaseId: 'rel-two-guitars', duration: 231, isrc: 'GHBCA2500032', lifetimeStreams: 2_650_417, writers: ['Kofi Adjei', 'Esi Owusu'] },
  {
    id: 'trk-log-drum',
    title: 'Log Drum Prayer',
    artistSlug: 'zola-mthembu',
    releaseId: 'rel-log-drum',
    duration: 348,
    isrc: 'ZABCA2600052',
    lifetimeStreams: 7_993_140,
    writers: ['Zola Mthembu'],
    lyrics: [
      { time: 0, text: '♪' },
      { time: 32.0, text: 'Ngiyakubiza' },
      { time: 40.5, text: 'Call it in the low end' },
      { time: 48.8, text: 'Ngiyakubiza' },
      { time: 57.0, text: 'Let the drum say amen' },
      { time: 66.0, text: '♪' },
    ],
  },
  { id: 'trk-taxi-rank', title: 'Taxi Rank 4AM', artistSlug: 'zola-mthembu', releaseId: 'rel-log-drum', duration: 401, isrc: 'ZABCA2600053', lifetimeStreams: 3_402_966, writers: ['Zola Mthembu', 'Sipho Ndlovu'] },
  { id: 'trk-matatu', title: 'Matatu ya Mwisho', artistSlug: 'baraka-otieno', releaseId: 'rel-matatu', duration: 176, isrc: 'KEBCA2600019', lifetimeStreams: 2_984_373, writers: ['Baraka Otieno'] },
  { id: 'trk-rooftop', title: 'Rooftop, Ngong Road', artistSlug: 'baraka-otieno', releaseId: 'rel-matatu', duration: 198, isrc: 'KEBCA2600020', lifetimeStreams: 1_705_228, writers: ['Baraka Otieno', 'Wanjiru Kamau'] },
  { id: 'trk-open-windows', title: 'Open Windows', artistSlug: 'sekou-diabate', releaseId: 'rel-open-windows', duration: 412, isrc: 'MLBCA2500008', lifetimeStreams: 1_311_560, writers: ['Sékou Diabaté'] },
  { id: 'trk-djeli', title: 'Djeli’s Morning', artistSlug: 'sekou-diabate', releaseId: 'rel-open-windows', duration: 355, isrc: 'MLBCA2500009', lifetimeStreams: 884_102, writers: ['Sékou Diabaté'] },
  {
    id: 'trk-kigamboni',
    title: 'Kigamboni',
    artistSlug: 'nia-mwakasege',
    releaseId: 'rel-kigamboni',
    duration: 213,
    isrc: 'TZBCA2600044',
    lifetimeStreams: 3_560_891,
    writers: ['Nia Mwakasege', 'Juma Shabani'],
    lyrics: [
      { time: 0, text: '♪' },
      { time: 10.6, text: 'Kivuko kinaondoka, moyo wangu pia' },
      { time: 15.2, text: 'The ferry’s leaving and my heart is too' },
      { time: 19.9, text: 'Bahari ni ndefu, lakini nitakungoja' },
      { time: 24.7, text: 'The sea is long, but I will wait for you' },
      { time: 30.1, text: '♪' },
    ],
  },
  { id: 'trk-salama', title: 'Salama', artistSlug: 'nia-mwakasege', releaseId: 'rel-kigamboni', duration: 194, isrc: 'TZBCA2600045', lifetimeStreams: 1_942_665, writers: ['Nia Mwakasege'] },
]

/** An unreleased song in Amara's lyric drafts — not yet synced. */
export const draftSong = {
  id: 'draft-harmattan',
  title: 'Harmattan (demo)',
  artistSlug: 'amara-eze',
  duration: 172,
  lyrics: [
    'Dust on the windscreen, December again',
    'Everybody coming home, everybody pretend',
    'That the year was kind, that the year was light',
    'Harmattan, hold me through the night',
    'Harmattan, hold me through the night',
  ],
}

export const contracts: Contract[] = [
  {
    id: 'ctr-amara-rec',
    artistSlug: 'amara-eze',
    title: 'Exclusive Recording Agreement',
    kind: 'Recording',
    status: 'Active',
    start: '2023-04-01',
    end: '2027-03-31',
    artistShare: 0.6,
    distributionFee: 0.12,
    withholdingTax: 0.1,
    advance: 45_000,
    recoupedBefore: 27_406.18,
    territory: 'Worldwide',
    terms: [
      '60% of net receipts to artist after a 12% distribution fee',
      'USD 45,000 recoupable advance, recouped from artist share only',
      '3 albums or 4 years, whichever comes first',
      'Masters revert to artist 10 years after term',
      'Monthly statements, paid within 30 days of month end',
    ],
    timeline: [
      { date: '2023-03-18', event: 'Draft sent by BC Africa Music legal' },
      { date: '2023-03-27', event: 'Revisions agreed — reversion clause added' },
      { date: '2023-04-01', event: 'Signed by both parties' },
      { date: '2026-04-01', event: 'Option period exercised (year 4)' },
    ],
  },
  {
    id: 'ctr-amara-pub',
    artistSlug: 'amara-eze',
    title: 'Publishing Administration',
    kind: 'Publishing',
    status: 'Active',
    start: '2024-01-15',
    end: '2028-01-14',
    artistShare: 0.8,
    distributionFee: 0,
    withholdingTax: 0.1,
    advance: 0,
    recoupedBefore: 0,
    territory: 'Africa, UK, EU',
    terms: [
      '80/20 administration split in artist’s favour',
      'Covers all compositions written during term',
      'Label registers works with COSON and PRS',
    ],
    timeline: [
      { date: '2024-01-10', event: 'Draft sent' },
      { date: '2024-01-15', event: 'Signed by both parties' },
    ],
  },
  {
    id: 'ctr-amara-sync',
    artistSlug: 'amara-eze',
    title: 'Sync licence — “Third Mainland” × Kola Wireless campaign',
    kind: 'Sync licence',
    status: 'Awaiting signature',
    start: '2027-01-05',
    end: '2027-07-04',
    artistShare: 0.5,
    distributionFee: 0,
    withholdingTax: 0.1,
    advance: 0,
    recoupedBefore: 0,
    territory: 'Nigeria, Ghana',
    terms: [
      'Flat fee USD 18,500, split 50/50 master and publishing',
      '30-second and 15-second TV and online cut-downs',
      'Six-month term, no exclusivity on the track',
    ],
    timeline: [
      { date: '2026-11-21', event: 'Offer received from Kola Wireless agency' },
      { date: '2026-12-02', event: 'Terms approved by label A&R' },
      { date: '2026-12-04', event: 'Sent to artist for signature' },
    ],
  },
  ...['kofi-adjei', 'zola-mthembu', 'baraka-otieno', 'sekou-diabate', 'nia-mwakasege'].map(
    (slug, i): Contract => ({
      id: `ctr-${slug}-rec`,
      artistSlug: slug,
      title: 'Exclusive Recording Agreement',
      kind: 'Recording',
      status: 'Active',
      start: ['2021-06-01', '2024-02-12', '2022-09-05', '2020-03-16', '2025-05-02'][i],
      end: ['2027-05-31', '2028-02-11', '2026-12-31', '2027-03-15', '2029-05-01'][i],
      artistShare: [0.55, 0.6, 0.5, 0.65, 0.55][i],
      distributionFee: 0.12,
      withholdingTax: [0.08, 0.15, 0.05, 0.15, 0.1][i],
      advance: [20_000, 30_000, 12_000, 8_000, 25_000][i],
      recoupedBefore: [20_000, 11_872.4, 9_310.55, 8_000, 2_140.9][i],
      territory: 'Worldwide',
      terms: ['Standard BC Africa Music recording terms'],
      timeline: [],
    }),
  ),
]

export const users: LabelUser[] = [
  { id: 'u1', name: 'Bisi Coker', email: 'bisi@bcafricamusic.com', role: 'admin', lastActive: '2026-12-07' },
  { id: 'u2', name: 'Chidi Okonkwo', email: 'chidi@bcafricamusic.com', role: 'admin', lastActive: '2026-12-06' },
  { id: 'u3', name: 'Amara Eze', email: 'amara@amaraeze.ng', role: 'artist', artistSlug: 'amara-eze', lastActive: '2026-12-07' },
  { id: 'u4', name: 'Kofi Adjei', email: 'kofi.adjei@mail.gh', role: 'artist', artistSlug: 'kofi-adjei', lastActive: '2026-12-03' },
  { id: 'u5', name: 'Zola Mthembu', email: 'zola@logdrum.co.za', role: 'artist', artistSlug: 'zola-mthembu', lastActive: '2026-12-05' },
  { id: 'u6', name: 'Baraka Otieno', email: 'baraka@254mail.ke', role: 'artist', artistSlug: 'baraka-otieno', lastActive: '2026-11-28' },
  { id: 'u7', name: 'Sékou Diabaté', email: 'sekou.d@kora.ml', role: 'artist', artistSlug: 'sekou-diabate', lastActive: '2026-11-14' },
  { id: 'u8', name: 'Nia Mwakasege', email: 'nia@kigamboni.tz', role: 'artist', artistSlug: 'nia-mwakasege', lastActive: '2026-12-06' },
  { id: 'u9', name: 'Tunde Afolabi', email: 'tunde.afolabi@mail.com', role: 'listener', lastActive: '2026-12-07' },
  { id: 'u10', name: 'Wambui Njeri', email: 'wambui.n@mail.com', role: 'listener', lastActive: '2026-12-04' },
  { id: 'u11', name: 'Kwame Boateng', email: 'kboateng@mail.com', role: 'listener', lastActive: '2026-11-30' },
]

/** The artist account the "Artist" role is signed in as in this preview. */
export const signedInArtistSlug = 'amara-eze'

// ---------------------------------------------------------------------------
// Stream counts — deterministic sample generator so every screen agrees.

/** platform share of an artist's monthly streams */
const platformMix: Record<string, number> = {
  spotify: 0.31,
  apple: 0.09,
  youtube: 0.17,
  boomplay: 0.19,
  audiomack: 0.15,
  deezer: 0.03,
  tiktok: 0.06,
}

/** label-wide monthly growth curve — the March spike is "Third Mainland" */
const curve = [0.71, 0.74, 0.76, 1.08, 1.21, 1.13, 1.06, 1.02, 1.04, 1.1, 1.15, 1.19]

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return ((h >>> 0) % 1000) / 1000
}

export interface MonthlyStreams {
  month: string
  byPlatform: Record<string, number>
}

export function streamsFor(artistSlug: string): MonthlyStreams[] {
  const artist = artists.find((a) => a.slug === artistSlug)
  const weight = artist?.streamWeight ?? 0
  const base = 3_412_000 * weight
  return months.map((month, i) => {
    const byPlatform: Record<string, number> = {}
    for (const p of platforms) {
      const jitter = 0.9 + hash(`${artistSlug}${month}${p.id}`) * 0.2
      byPlatform[p.id] = Math.round(base * curve[i] * platformMix[p.id] * jitter)
    }
    return { month, byPlatform }
  })
}

export const artistBySlug = (slug: string) => artists.find((a) => a.slug === slug)
export const tracksFor = (slug: string) => tracks.filter((t) => t.artistSlug === slug)
export const releasesFor = (slug: string) => releases.filter((r) => r.artistSlug === slug)
export const contractsFor = (slug: string) => contracts.filter((c) => c.artistSlug === slug)
export const recordingContractFor = (slug: string) =>
  contracts.find((c) => c.artistSlug === slug && c.kind === 'Recording')
