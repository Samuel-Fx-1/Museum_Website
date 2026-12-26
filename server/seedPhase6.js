'use strict';

/**
 * Phase 6 additions to the collection.
 * Kept in a separate module so server/seed.js stays readable. seed.js spreads
 * this list into the main artworks array before validation and insert.
 *
 * Every record follows the same rules as the first four:
 * - bilingual fields { en, rw }
 * - valuation: amount, currency, year, priceType, sourceNote
 * - null amount never shown as $0
 * - images only with a checked license and a license link
 */

const b = (en, rw) => ({ en, rw });

const prov = (yearLabel, sortYear, type, titleEn, titleRw, descEn, descRw) => ({
  yearLabel,
  sortYear,
  type,
  title: b(titleEn, titleRw),
  description: b(descEn, descRw),
});

const pin = (id, x, y, titleEn, titleRw, descEn, descRw) => ({
  id,
  x,
  y,
  title: b(titleEn, titleRw),
  description: b(descEn, descRw),
});

const track = (slug, enTranscript, rwTranscript) => ({
  en: { url: `/audio/${slug}.en.mp3`, durationSec: null, transcript: enTranscript },
  rw: { url: `/audio/${slug}.rw.mp3`, durationSec: null, transcript: rwTranscript },
});

const PD = 'https://creativecommons.org/publicdomain/mark/1.0/';
const CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';

const artworks = [
  {
    slug: 'portrait-of-elisabeth-lederer',
    featured: false,
    category: 'world-masterpiece',
    title: b('Portrait of Elisabeth Lederer', 'Ishusho ya Elisabeth Lederer'),
    description: b(
      "A full-length portrait by Gustav Klimt of Elisabeth Lederer, daughter of the Viennese collectors August and Serena Lederer. He worked on it between 1914 and 1916. The young woman stands in a white dress and a blue robe on a patterned carpet, with stylised figures behind her. In November 2025 it sold at Sotheby's New York for USD 236.4 million, including fees, and entered a private collection.",
      "Ni ishusho yuzuye y'umugore yakozwe na Gustav Klimt, yerekana Elisabeth Lederer, umukobwa w'abakusanyirizi b'ibihangano b'i Vienne August na Serena Lederer. Yayikoraho hagati ya 1914 na 1916. Uwo mukobwa ahagaze yambaye ikiyonga cyera n'umwenda w'ubururu ku matapi afite imiterere, inyuma ye hari abantu bashushanyijwe mu buryo bw'ubuhanzi. Mu Ugushyingo 2025 yaguzwe i Sotheby's New York ku madolari miliyoni 236.4, harimo amafaranga y'ikiguzi, yinjira mu by'abantu ku giti cyabo."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('Vienna, Austria', 'Vienne, Otirishiya'),
    artist: {
      name: 'Gustav Klimt',
      birthYear: 1862,
      deathYear: 1918,
      nationality: b('Austrian', 'Umutirishiya'),
    },
    yearLabel: '1914–1916',
    yearStart: 1914,
    yearEnd: 1916,
    dimensions: '180.4 x 130.5 cm',
    image: {
      src: '/images/artworks/portrait-of-elisabeth-lederer.jpg',
      thumb: '/images/artworks/portrait-of-elisabeth-lederer-thumb.jpg',
      width: 1920,
      height: 2656,
      deepZoom: '/tiles/portrait-of-elisabeth-lederer.dzi',
      credit: 'Gustav Klimt, public domain, via Wikimedia Commons',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Gustav_Klimt_-_Bildnis_der_Elisabeth_Lederer_(1914-1916).jpg',
      modified: true,
    },
    valuation: {
      amount: 236400000,
      currency: 'USD',
      year: 2025,
      priceType: 'auction',
      sourceNote: b(
        "Sold at Sotheby's New York on 18 November 2025 for USD 236.4 million including fees. The sale was from the Leonard A. Lauder collection. The buyer was not identified.",
        "Yaguzwe i Sotheby's New York ku wa 18 Ugushyingo 2025 ku madolari miliyoni 236.4 harimo amafaranga y'ikiguzi. Igurisha ryaturutse mu by'umukusanyirizi Leonard A. Lauder. Uwayiguze ntabwo yamenyekanye."
      ),
    },
    location: {
      institution: b('Private collection', "Mu by'abantu ku giti cyabo"),
      city: '',
      country: '',
    },
    provenance: [
      prov(
        '1914–1916',
        1914,
        'creation',
        'Commissioned by the Lederer family',
        'Yatangiwe n’umuryango wa Lederer',
        'August and Serena Lederer commission Klimt to paint their daughter Elisabeth in Vienna.',
        "August na Serena Lederer basabye Klimt gushushanya umukobwa wabo Elisabeth i Vienne."
      ),
      prov(
        '1916',
        1916,
        'ownership',
        'Acquired by the Lederer family',
        'Yaguzwe n’umuryango wa Lederer',
        'The family acquires the portrait from the artist.',
        "Umuryango waguriye umuhanzi iyi shusho."
      ),
      prov(
        '1938',
        1938,
        'event',
        'Impounded in Vienna',
        'Yafatirwaga i Vienne',
        "The painting is impounded at the family's Vienna apartment after Austria's annexation.",
        "Iyi shusho yafatiwe mu nzu y'umuryango i Vienne nyuma y'igarurira Otirishiya."
      ),
      prov(
        '1939',
        1939,
        'event',
        'Seized by the courts',
        'Yafashwe n’inkiko',
        'It is seized by the Landesgericht Wien and deposited with Kirchner & Co.',
        "Yafashwe n'urukiko rw'i Vienne (Landesgericht Wien) ishyirwa kwa Kirchner & Co."
      ),
      prov(
        '1948',
        1948,
        'ownership',
        'Restituted to Erich Lederer',
        'Yasubijwe Erich Lederer',
        'The painting is returned to Erich Lederer in Geneva.',
        "Iyi shusho yasubijwe Erich Lederer i Geneva."
      ),
      prov(
        '1985',
        1985,
        'ownership',
        'Acquired by Leonard A. Lauder',
        'Yaguzwe na Leonard A. Lauder',
        'Leonard A. Lauder acquires the portrait in December.',
        'Leonard A. Lauder yaguriye iyi shusho mu Kuboza.'
      ),
      prov(
        '2025',
        2025,
        'sale',
        "Sold at Sotheby's New York",
        'Yaguzwe i Sotheby’s New York',
        "It sells for USD 236.4 million including fees on 18 November 2025, from the Leonard A. Lauder collection.",
        "Yaguzwe ku madolari miliyoni 236.4 harimo amafaranga y'ikiguzi ku wa 18 Ugushyingo 2025, iva mu bya Leonard A. Lauder."
      ),
    ],
    hotspots: [
      pin(
        'face',
        49,
        8,
        'The face',
        'Umuhamo',
        'Elisabeth Lederer looks straight out of the canvas. Her dark hair and calm, direct gaze stand out against the pale blue background.',
        "Elisabeth Lederer areba imbere y'ishusho. Umusatsi we wirabura n'amaso ye atuje kandi areba imbere bigaragara cyane kubera inyuma y'ubururu bwakimitse."
      ),
      pin(
        'dress',
        48,
        34,
        'The white dress',
        'Ikiyonga cyera',
        'She wears a white dress covered with a patterned veil or shawl. The pale fabric is painted with soft floral shapes.',
        "Yambaye ikiyonga cyera gipfutwe n'igifuniko cyangwa shali ifite imiterere. Umwenda woroshye washushanyijweho amababi y'indabyo."
      ),
      pin(
        'hands',
        47,
        52,
        'The folded hands',
        'Amaboko yikubye',
        'Her hands meet in front of her body, a quiet pose in the middle of a busy background.',
        "Amaboko ye yahuriye imbere y'umubiri we, ni uko kwikubita gatuje hagati y'inyuma yuzuye ibintu."
      ),
      pin(
        'carpet',
        50,
        89,
        'The patterned carpet',
        'Itapi ifite imiterere',
        'The orange-red carpet is filled with squares, flowers and small shapes. It anchors the figure at the bottom of the painting.',
        "Itapi y'ibara ry'umutuku n'umuhondo yuzuyemo uturyinyabutatu, indabyo n'utundi tuntu duto. Ituma uwo mukobwa ahagarara neza mu gice cyo hasi cy'ishusho."
      ),
      pin(
        'background',
        80,
        18,
        'The background figures',
        'Abantu bari inyuma',
        'Stylised figures ride horses and stand in rows behind her. Their bright colours contrast with the pale blue ground.',
        "Abantu bashushanyijwe mu buryo bw'ubuhanzi bagenda ku mafarasi kandi bahagaze mu mirongo inyuma ye. Amabara yabo akomeye atandukanye n'ubururu bwakimitse bw'inyuma."
      ),
    ],
    audio: track(
      'portrait-of-elisabeth-lederer',
      'This is Gustav Klimt\'s Portrait of Elisabeth Lederer, painted between 1914 and 1916. Elisabeth was the daughter of the Viennese collectors August and Serena Lederer, who commissioned the work. She stands in a white dress and blue robe on a patterned carpet, with stylised figures behind her. In 1938 the painting was impounded in Vienna, and in 1948 it was restituted to Erich Lederer. It later belonged to Leonard A. Lauder. On 18 November 2025 it sold at Sotheby\'s New York for 236.4 million dollars including fees, to a private buyer.',
      "Iyi ni ishusho ya Elisabeth Lederer yakozwe na Gustav Klimt hagati ya 1914 na 1916. Elisabeth yari umukobwa w'abakusanyirizi b'i Vienne August na Serena Lederer, ni bo batangiye iyi shusho. Ahagaze yambaye ikiyonga cyera n'umwenda w'ubururu ku matapi afite imiterere, inyuma ye hari abantu bashushanyijwe mu buryo bw'ubuhanzi. Mu 1938 iyi shusho yafatiwe i Vienne, hanyuma mu 1948 isubizwa Erich Lederer. Nyuma yaje kuba iya Leonard A. Lauder. Ku wa 18 Ugushyingo 2025 yaguzwe i Sotheby's New York ku madolari miliyoni 236.4 harimo amafaranga y'ikiguzi, igurwa n'umuntu ku giti cye."
    ),
  },
  {
    slug: 'blossoming-chestnut-trees',
    featured: false,
    category: 'world-masterpiece',
    title: b('Blossoming Chestnut Trees', 'Ibiti bya Kasitani Byatseye'),
    description: b(
      'Van Gogh painted this flowering chestnut tree at Auvers-sur-Oise on 22 and 23 May 1890, during his first week there after leaving the asylum at Saint-Rémy. Pale blossoms cover the crown of the tree against a blue sky. A white fence and blue shadows cross the lower part of the canvas. It belongs to the Kröller-Müller Museum in Otterlo, the Netherlands.',
      "Van Gogh yashushanyije igiti cya kasitani cyatseye i Auvers-sur-Oise ku wa 22 na 23 Gicurasi 1890, mu cyumweru cye cya mbere nyuma yo kuva mu kigo nderabuzima cya Saint-Rémy. Amababi yera y'ibura ry'igiti yuzuye impinga yacyo imbere y'ikirere kiburu. Uruzitiro rwera n'igicucu cy'ubururu birimo mu gice cyo hasi cy'igitambaro. Iki gihangano kiri mu nzu ndangamurage ya Kröller-Müller i Otterlo, mu Buholandi."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('Auvers-sur-Oise, France', 'Auvers-sur-Oise, Bufaransa'),
    artist: {
      name: 'Vincent van Gogh',
      birthYear: 1853,
      deathYear: 1890,
      nationality: b('Dutch', 'Umuholandi'),
    },
    yearLabel: '22–23 May 1890',
    yearStart: 1890,
    yearEnd: 1890,
    dimensions: '63.3 x 49.8 cm',
    image: {
      src: '/images/artworks/blossoming-chestnut-trees.jpg',
      thumb: '/images/artworks/blossoming-chestnut-trees-thumb.jpg',
      width: 1153,
      height: 1452,
      author: 'Vincent van Gogh',
      credit: 'Vincent van Gogh, public domain, via Wikimedia Commons',
      license: 'Public domain',
      licenseUrl: PD,
      // Commons file page (uploader's own photo in the Kröller-Müller Museum).
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Blossoming_chestnut_trees.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. It is held by the Kröller-Müller Museum in Otterlo, the Netherlands.',
        'Ntigurwa. Kigizwe mu nzu ndangamurage ya Kröller-Müller i Otterlo, mu Buholandi.'
      ),
    },
    location: {
      institution: b('Kröller-Müller Museum', 'Inzu ndangamurage ya Kröller-Müller'),
      city: 'Otterlo',
      country: 'Netherlands',
    },
    provenance: [
      prov(
        '16 May 1890',
        1890,
        'event',
        'Leaves the asylum at Saint-Rémy',
        'Ava mu kigo nderabuzima cya Saint-Rémy',
        'Van Gogh leaves the Saint-Paul-de-Mausole asylum and travels north to Auvers-sur-Oise.',
        'Van Gogh ava mu kigo nderabuzima cya Saint-Paul-de-Mausole ajya mu majyaruguru i Auvers-sur-Oise.'
      ),
      prov(
        '22–23 May 1890',
        1890,
        'creation',
        'Painted in Auvers-sur-Oise',
        'Yashushanyijwe i Auvers-sur-Oise',
        'In his first week in the village he paints the flowering chestnut tree.',
        "Mu cyumweru cye cya mbere mu mudugudu, ashushanya igiti cya kasitani cyari cyatseye."
      ),
      prov(
        '1890',
        1890,
        'ownership',
        'Collection of Theo van Gogh',
        'Mu bya Theo van Gogh',
        'The painting is recorded in the collection of Vincent\'s brother Theo van Gogh.',
        'Iyi shusho yanditswe mu byari bya Theo van Gogh, murumuna wa Vincent.'
      ),
      prov(
        '1891',
        1891,
        'ownership',
        'Collection of Johanna van Gogh-Bonger',
        'Mu bya Johanna van Gogh-Bonger',
        'After Theo van Gogh dies in January 1891, his widow Johanna keeps the collection.',
        'Nyuma y\'urupfu rwa Theo van Gogh mu Mutarama 1891, umugore we Johanna abungabunga ibihangano bye.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'Kröller-Müller Museum, Otterlo',
        'Kröller-Müller Museum, Otterlo',
        'The painting is held at the Kröller-Müller Museum in Otterlo, the Netherlands.',
        'Iki gihangano kigizwe mu nzu ndangamurage ya Kröller-Müller i Otterlo, mu Buholandi.'
      ),
    ],
    hotspots: [
      pin(
        'blossoms',
        55,
        28,
        'The blossoms',
        'Indabyo',
        'Pale, short strokes mark the chestnut flowers across the crown of the tree. They are mixed with dark green leaves.',
        'Imirongo migufi y\'ibara ryera yerekana indabyo za kasitani ku mpinga y\'igiti. Zivanze n\'amababi y\'icyatsi kibisi kijimye.'
      ),
      pin(
        'sky',
        82,
        14,
        'The blue sky',
        'Ikirere kiburu',
        'A flat blue sky fills the open space at the upper right. It makes the pale blossoms stand out.',
        'Ikirere kiburu gitwikiriye ahantu hafunguye ku buryo bw\'iburyo hejuru. Bituma indabyo zeruye zigaragaramo cyane.'
      ),
      pin(
        'trunk',
        23,
        70,
        'The trunk',
        'Igiti cy\'igiti',
        'The dark trunk leans to the left. Broad green and blue strokes describe its bark.',
        'Igiti cy\'igiti kijimye kinyerekeza ibumoso. Imirongo migari y\'icyatsi n\'ubururu yerekana uruhu rwacyo.'
      ),
      pin(
        'fence',
        55,
        70,
        'The white fence',
        'Uruzitiro rwera',
        'A white fence or wall runs behind the trunk. Blue shadows fall across its vertical boards.',
        'Uruzitiro cyangwa urukuta rwera ruciye inyuma y\'igiti. Igicucu cy\'ubururu kiguye ku mbaho zaryo zihagaze.'
      ),
      pin(
        'shadows',
        30,
        90,
        'The blue shadows',
        'Igicucu cy\'ubururu',
        'Strong blue and violet shadows cover the ground at the bottom of the painting, with a pale path running past.',
        'Igicucu gikomeye cy\'ubururu n\'ubwoko bw\'ibirungu gitwikiriye ubutaka mu gice cyo hasi cy\'ishusho, hari n\'inzira yera ibyara.'
      ),
    ],
    audio: track(
      'blossoming-chestnut-trees',
      'This is Blossoming Chestnut Trees by Vincent van Gogh. He painted it at Auvers-sur-Oise on 22 and 23 May 1890, in his first week after leaving the asylum at Saint-Remy. Look at the pale blossoms across the top of the tree, the blue sky at the right, and the white fence with blue shadows below. The painting is held at the Kroller-Muller Museum in Otterlo, the Netherlands, and is not for sale.',
      "Izi ni Ibiti bya Kasitani Byatseye bya Vincent van Gogh. Yabishushanyije i Auvers-sur-Oise ku wa 22 na 23 Gicurasi 1890, mu cyumweru cye cya mbere nyuma yo kuva mu kigo nderabuzima cya Saint-Rémy. Reba indabyo zeruye ku mpinga y'igiti, ikirere kiburu ku ruhande rw'iburyo, n'uruzitiro rwera rufite igicucu cy'ubururu munsi. Iki gihangano kigizwe mu nzu ndangamurage ya Kröller-Müller i Otterlo, mu Buholandi, kandi ntigurwa."
    ),
  },
  {
    slug: 'harlequin',
    featured: false,
    category: 'world-masterpiece',
    title: b('Harlequin', 'Harlequin'),
    description: b(
      "Paul Cézanne painted Harlequin between 1888 and 1890, one of four works on commedia dell'arte costumes. His son Paul posed for the figure. The young man wears a red and black diamond-patterned costume and holds a white wooden sword under one arm. The face is simplified and mask-like, and the blue background leaves the stage almost empty. It is in the National Gallery of Art, Washington.",
      "Paul Cézanne yashushanyije Harlequin hagati ya 1888 na 1890, ni kimwe mu bihangano bine byerekeye imyambaro ya commedia dell'arte. Umuhungu we Paul ni we wamubereye icyitegererezo. Umusore yambaye umwenda w'amabara atukura n'umukara ufite imiterere ya diyamente, afashe inkota y'igiti yera munsi y'ukuboko. Umuhamo waciriritse kandi usa n'igipfunsi, n'inyuma y'ubururu ituma ahantu ha tewatre hosa nk'ubusa. Iri shusho riri mu nzu ndangamurage y'igihugu y'ubuhanzi i Washington."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('France', 'Bufaransa'),
    artist: {
      name: 'Paul Cézanne',
      birthYear: 1839,
      deathYear: 1906,
      nationality: b('French', 'Umufaransa'),
    },
    yearLabel: '1888–1890',
    yearStart: 1888,
    yearEnd: 1890,
    dimensions: '101 x 65 cm',
    image: {
      src: '/images/artworks/harlequin.jpg',
      thumb: '/images/artworks/harlequin-thumb.jpg',
      width: 1920,
      height: 2984,
      credit: 'Paul Cézanne, CC0, via Wikimedia Commons (National Gallery of Art, Washington)',
      license: 'CC0',
      licenseUrl: CC0,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Paul_C%C3%A9zanne,_Harlequin,_1888-1890,_NGA_66405.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. Collection of Mr. and Mrs. Paul Mellon, National Gallery of Art, Washington.',
        'Ntigurwa. Ni mu bya Bwana na Madamu Paul Mellon, mu nzu ndangamurage y\'igihugu y\'ubuhanzi i Washington.'
      ),
    },
    location: {
      institution: b('National Gallery of Art', "Inzu ndangamurage y'igihugu y'ubuhanzi"),
      city: 'Washington, D.C.',
      country: 'United States',
    },
    provenance: [
      prov(
        '1888–1890',
        1888,
        'creation',
        'Painted in Paris and Aix',
        'Yashushanyijwe i Paris n\'i Aix',
        'Cézanne paints Harlequin, with his son Paul as the model.',
        'Cézanne ashushanya Harlequin, umuhungu we Paul ari we cyitegererezo.'
      ),
      prov(
        '1888–1890',
        1889,
        'event',
        'Part of a costume series',
        'Muri seri y\'imyambaro ya tewatre',
        'The picture belongs to a group of four works on commedia dell\'arte costumes, including one with Harlequin and Pierrot.',
        'Iri shusho riri mu itsinda ry\'ibihangano bine byerekeye imyambaro ya commedia dell\'arte, harimo kimwe kirimo Harlequin na Pierrot.'
      ),
      prov(
        '1906',
        1906,
        'event',
        'Death of Cézanne',
        'Urupfu rwa Cézanne',
        'Cézanne dies in Aix-en-Provence. His work begins to enter major collections.',
        'Cézanne apfira i Aix-en-Provence. Ibihangano bye bitangira kwinjira mu byo amakusanyirizo akomeye.'
      ),
      prov(
        '1985',
        1985,
        'ownership',
        'Enters the National Gallery of Art',
        'Yinjiye mu nzu ndangamurage y\'igihugu',
        'The painting enters the National Gallery of Art in Washington with the collection of Mr. and Mrs. Paul Mellon.',
        'Iri shusho yinjiye mu nzu ndangamurage y\'igihugu y\'ubuhanzi i Washington hamwe n\'ibya Bwana na Madamu Paul Mellon.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'On view in Washington',
        'Iracyerekanwa i Washington',
        'Harlequin is displayed at the National Gallery of Art in Washington, D.C.',
        'Harlequin ikerekanwa mu nzu ndangamurage y\'igihugu y\'ubuhanzi i Washington, D.C.'
      ),
    ],
    hotspots: [
      pin(
        'hat',
        46,
        6,
        'The white hat',
        'Ingofero yera',
        'A soft white hat bends over the head. Its pale shape is one of the lightest areas in the painting.',
        'Ingofero yera yoroshye igoramye ku mutwe. Ubuso bwayo bwera ni kimwe mu bice byeruye cyane mu ishusho.'
      ),
      pin(
        'face',
        47,
        13,
        'The mask-like face',
        'Umuhamo usa n\'igipfunsi',
        'Paul Cézanne\'s face is simplified into a calm mask. The eyes, nose and mouth are drawn with only a few strokes.',
        'Umuhamo wa Paul Cézanne waciritswe uhinduka igipfunsi gitje. Amaso, izuru n\'umunwa bishushanyijwe n\'imirongo micye gusa.'
      ),
      pin(
        'costume',
        48,
        40,
        'The diamond costume',
        'Umwenda wa diyamente',
        'Red and black diamonds cover the jacket and trousers. Loose brushstrokes make the pattern look alive.',
        'Amabara atukura n\'umukara afite imiterere ya diyamente yuzuye ikoti n\'umupira. Imirongo yoroshye y\'ubushushanyo ituma imiterere isa n\'izima.'
      ),
      pin(
        'sword',
        32,
        32,
        'The wooden sword',
        'Inkota y\'igiti',
        'A long white wooden sword rests under his arm and cuts across the dark costume.',
        'Inkota y\'igiti yera kandi rurerure iri munsi y\'ukuboko kwe kandi yambuka umwenda wijimye.'
      ),
      pin(
        'background',
        78,
        35,
        'The empty stage',
        'Ahantu ha tewatre hatuje',
        'The blue-grey background is almost bare. Only a yellow curtain at the top hints at a theatre stage.',
        'Inyuma y\'ubururu-bwirabura hafi ntacyo irimo. Ni umwenda w\'umuhondo w\'hejuru gusa werekana ko ari ahantu ha tewatre.'
      ),
    ],
    audio: track(
      'harlequin',
      'This is Harlequin by Paul Cezanne, painted between 1888 and 1890. Cezanne\'s son Paul posed for the figure. The young man wears a red and black diamond-patterned costume, a white hat and a wooden sword under his arm. His face is simplified like a mask, and the blue background leaves the stage almost empty. The painting is in the National Gallery of Art in Washington and is not for sale.',
      "Iyi ni Harlequin ya Paul Cézanne, yashushanyijwe hagati ya 1888 na 1890. Umuhungu wa Cézanne, Paul, ni we wamubereye icyitegererezo. Umusore yambaye umwenda w'amabara atukura n'umukara ufite imiterere ya diyamente, ingofero yera n'icumu ry'igiti munsi y'ukuboko. Umuhamo we waciritswe usa n'igipfunsi, n'inyuma y'ubururu ituma ahantu ha tewatre hosa nk'ubusa. Iri shusho riri mu nzu ndangamurage y'igihugu y'ubuhanzi i Washington kandi ntirigurwa."
    ),
  },
  {
    slug: 'reclining-nude',
    featured: false,
    category: 'world-masterpiece',
    title: b('Reclining Nude', 'Umugore wicaye agoramye'),
    description: b(
      'Amedeo Modigliani painted this reclining nude in 1917, part of a series of nudes that made his name in Paris. The woman lies on her side with her head on a white pillow, her long body stretching across the canvas. Her face is simple and calm, with almond-shaped eyes and a long nose. The painting is in the Metropolitan Museum of Art in New York.',
      "Amedeo Modigliani yashushanyije uyu mugore wicaye agoramye mu 1917, ni kimwe mu bihangano by'umugore utambaye byamumenyekanishije i Paris. Uwo mugore aryamye ku ruhande, umutwe we ku musego wera, umubiri we muremire ukwira ku gitambaro. Umuhamo we woroshye kandi utuje, amaso ameze nk'amande n'izuru rirerire. Iyi shusho iri mu nzu ndangamurage ya Metropolitan i New York."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('Paris, France', 'Paris, Bufaransa'),
    artist: {
      name: 'Amedeo Modigliani',
      birthYear: 1884,
      deathYear: 1920,
      nationality: b('Italian', 'Umutaliyani'),
    },
    yearLabel: '1917',
    yearStart: 1917,
    yearEnd: 1917,
    dimensions: '60.6 x 92.7 cm',
    image: {
      src: '/images/artworks/reclining-nude.jpg',
      thumb: '/images/artworks/reclining-nude-thumb.jpg',
      width: 1920,
      height: 1236,
      credit: 'Amedeo Modigliani, public domain, via Wikimedia Commons (The Metropolitan Museum of Art)',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Amedeo_Modigliani_Reclining_Nude_The_Metropolitan_Museum_of_Art.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. The Mr. and Mrs. Klaus G. Perls Collection, The Metropolitan Museum of Art, New York.',
        'Ntigurwa. Ni mu bya Bwana na Madamu Klaus G. Perls, mu nzu ndangamurage ya Metropolitan i New York.'
      ),
    },
    location: {
      institution: b('The Metropolitan Museum of Art', 'Inzu ndangamurage ya Metropolitan'),
      city: 'New York',
      country: 'United States',
    },
    provenance: [
      prov(
        '1917',
        1917,
        'creation',
        'Painted in Paris',
        'Yashushanyijwe i Paris',
        'Modigliani paints a series of reclining nudes in Paris, with elongated bodies and calm faces.',
        'Modigliani ashushanya urukurikirane rw\'ibihangano by\'abagore baryamye agoramye i Paris, imibiri miremire n\'imyenda ituje.'
      ),
      prov(
        '1917',
        1917,
        'event',
        'The nude series',
        'Urukurikirane rw\'abagore utambaye',
        'This canvas belongs to the group of nudes that Modigliani made in 1917 and that caused a stir in Paris.',
        'Iki gitambaro kiri mu itsinda ry\'ibihangano by\'abagore utambaye Modigliani yakoze mu 1917, byaje gutuma havuka impaka i Paris.'
      ),
      prov(
        '1920',
        1920,
        'event',
        'Death of Modigliani',
        'Urupfu rwa Modigliani',
        'Amedeo Modigliani dies in Paris on 24 January 1920, at the age of 35.',
        'Amedeo Modigliani apfira i Paris ku wa 24 Mutarama 1920, afite imyaka 35.'
      ),
      prov(
        '1997',
        1997,
        'ownership',
        'Enters the Metropolitan Museum of Art',
        'Yinjiye mu nzu ndangamurage ya Metropolitan',
        'The painting enters the Met with The Mr. and Mrs. Klaus G. Perls Collection.',
        'Iyi shusho yinjiye muri Metropolitan hamwe n\'ibya Bwana na Madamu Klaus G. Perls.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'On view in New York',
        'Iracyerekanwa i New York',
        'Reclining Nude is held by the Metropolitan Museum of Art in New York.',
        'Umugore wicaye agoramye abungwa mu nzu ndangamurage ya Metropolitan i New York.'
      ),
    ],
    hotspots: [
      pin(
        'face',
        8,
        37,
        'The face',
        'Umuhamo',
        'Her head rests sideways on the pillow. The almond-shaped eyes and long nose are typical of Modigliani\'s portraits.',
        'Umutwe we waryamye ku ruhande ku musego. Amaso ameze nk\'amande n\'izuru rirerire biranga amashusho ya Modigliani.'
      ),
      pin(
        'pillow',
        16,
        10,
        'The pillow',
        'Umusego',
        'A white pillow under her head is painted with broad, soft strokes. It frames the dark hair.',
        'Umusego wera munsi y\'umutwe we washushanyijwe n\'imirongo migari kandi yoroshye. Ugaragaza umusatsi wirabura.'
      ),
      pin(
        'body',
        48,
        46,
        'The long body',
        'Umubiri muremire',
        'Her body stretches almost the full width of the canvas. A dark line traces the curve of her side and hip.',
        'Umubiri we ukwira hafi ubugari bwose bw\'igitambaro. Umurongo w\'umukara ukurikiza igoramye ry\'urubavu n\'ikibuno cye.'
      ),
      pin(
        'background',
        74,
        20,
        'The red background',
        'Inyuma y\'umutuku',
        'A warm red-brown surface fills the background. The curved lines of her body stand out against it.',
        'Ubuso bw\'ibara ry\'umutuku-bwirabura bushyushye bwuzuye inyuma. Imirongo igoramye y\'umubiri we igaragara cyane iwuri imbere yabwo.'
      ),
    ],
    audio: track(
      'reclining-nude',
      'This is Reclining Nude by Amedeo Modigliani, painted in 1917. It belongs to the series of nudes that made his name in Paris. The woman lies on her side with her head on a white pillow, her body stretching across the canvas. Her face is calm, with almond-shaped eyes and a long nose. The painting is held by the Metropolitan Museum of Art in New York and is not for sale.',
      "Uyu ni Umugore wicaye agoramye wa Amedeo Modigliani, yashushanyijwe mu 1917. Uri mu rukurikirane rw'ibihangano by'abagore utambaye byamumenyekanishije i Paris. Uwo mugore aryamye ku ruhande, umutwe we ku musego wera, umubiri we ukwira ku gitambaro. Umuhamo we utuje, amaso ameze nk'amande n'izuru rirerire. Iyi shusho ibungwa mu nzu ndangamurage ya Metropolitan i New York kandi ntirigurwa."
    ),
  },
  {
    slug: 'portrait-of-adele-bloch-bauer-i',
    featured: false,
    category: 'world-masterpiece',
    title: b('Portrait of Adele Bloch-Bauer I', 'Ishusho ya Adele Bloch-Bauer I'),
    description: b(
      "Gustav Klimt completed this portrait in 1907. Adele Bloch-Bauer, wife of the Viennese sugar industrialist Ferdinand Bloch-Bauer, sits in a field of gold leaf decorated with eyes, triangles and spirals. Commissioned in 1903, it is the height of Klimt's golden style. After a long restitution case, the painting was returned to the Bloch-Bauer heirs in 2006 and bought by the Neue Galerie New York for a reported USD 135 million.",
      "Gustav Klimt yarangije iyi shusho mu 1907. Adele Bloch-Bauer, umugore w'umucuruzi w'isukari w'i Vienne Ferdinand Bloch-Bauer, yicaye mu mwanya w'izahabu irimo amaso, imbuga n'utuziga. Yatangiwe mu 1903, ni urugero rwo hejuru rw'ubuhanzi bw'izahabu bwa Klimt. Nyuma y'urubanza rurerure rwo kugarura ibintu, iyi shusho yasubijwe abo mu muryango wa Bloch-Bauer mu 2006, hanyuma igurwa na Neue Galerie New York ku giciro cyavuzwe ko ari miliyoni 135 z'amadolari."
    ),
    medium: b('Oil, silver and gold on canvas', 'Amavuta, ifeza n\'izahabu ku gitambaro (canvas)'),
    placeCreated: b('Vienna, Austria', 'Vienne, Otirishiya'),
    artist: {
      name: 'Gustav Klimt',
      birthYear: 1862,
      deathYear: 1918,
      nationality: b('Austrian', 'Umutirishiya'),
    },
    yearLabel: '1907',
    yearStart: 1907,
    yearEnd: 1907,
    dimensions: '140 x 140 cm',
    image: {
      src: '/images/artworks/portrait-of-adele-bloch-bauer-i.jpg',
      thumb: '/images/artworks/portrait-of-adele-bloch-bauer-i-thumb.jpg',
      width: 1920,
      height: 1919,
      credit: 'Gustav Klimt, public domain, via Wikimedia Commons',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Gustav_Klimt,_1907,_Adele_Bloch-Bauer_I,_Neue_Galerie_New_York.jpg',
      modified: true,
    },
    valuation: {
      amount: 135000000,
      currency: 'USD',
      year: 2006,
      priceType: 'private-reported',
      sourceNote: b(
        'Reported estimate. The Neue Galerie bought the painting by private sale in 2006. The price was reported by The New York Times as USD 135 million; the museum did not state the price. This is not an auction result.',
        'Igereranyo ryavuzwe. Neue Galerie yaguriye iyi shusho mu igurisha ry\'ibanga mu 2006. Igiciro cyavuzwe na The New York Times ko ari miliyoni 135 z\'amadolari; inzu ndangamurage ntiyatangaje igiciro. Ntabwo ari igisubizo cy\'icyamunara.'
      ),
    },
    location: {
      institution: b('Neue Galerie New York', 'Neue Galerie New York'),
      city: 'New York',
      country: 'United States',
    },
    provenance: [
      prov(
        '1903',
        1903,
        'creation',
        'Commissioned by Ferdinand Bloch-Bauer',
        'Yatangiwe na Ferdinand Bloch-Bauer',
        'Ferdinand Bloch-Bauer commissions a portrait of his wife Adele.',
        'Ferdinand Bloch-Bauer yatangiye ishusho y\'umugore we Adele.'
      ),
      prov(
        '1907',
        1907,
        'creation',
        'Completed and acquired',
        'Yarangijwe kandi igurwa',
        'Klimt completes the portrait in 1907. The Bloch-Bauer family acquires it from the artist.',
        'Klimt arangiza iyi shusho mu 1907. Umuryango wa Bloch-Bauer uyigura kuri uyu muhanzi.'
      ),
      prov(
        '1938',
        1938,
        'event',
        'Seized by the Nazis',
        'Yafashwe n\'Abadage ya Nazi',
        'The painting is seized from Ferdinand Bloch-Bauer after the Nazi annexation of Austria.',
        'Iyi shusho yafashwe kuri Ferdinand Bloch-Bauer nyuma y\'Abadage ya Nazi bigaruriye Otirishiya.'
      ),
      prov(
        '1941',
        1941,
        'ownership',
        'Österreichische Galerie Belvedere',
        'Österreichische Galerie Belvedere',
        'The painting enters the Österreichische Galerie Belvedere in Vienna.',
        'Iyi shusho yinjiye mu nzu ndangamurage ya Österreichische Galerie Belvedere i Vienne.'
      ),
      prov(
        '2006',
        2006,
        'ownership',
        'Restituted to the heirs',
        'Yasubijwe abazungura ba Bloch-Bauer',
        'An Austrian arbitration panel rules that the portrait and four other Klimt paintings must be returned to the Bloch-Bauer heirs.',
        'Urukiko rw\'arbitration rw\'Otirishiya rwemeje ko iyi shusho n\'izindi enye za Klimt zigomba gusubizwa abazungura ba Bloch-Bauer.'
      ),
      prov(
        '2006',
        2006,
        'sale',
        'Neue Galerie acquisition',
        'Neue Galerie iyigura',
        'The Neue Galerie New York acquires the portrait by private sale. The price is reported as USD 135 million.',
        'Neue Galerie New York yaguriye iyi shusho mu igurisha ry\'ibanga. Igiciro cyavuzwe ko ari miliyoni 135 z\'amadolari.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'On permanent view in New York',
        'Iracyerekanwa buri gihe i New York',
        'The portrait is on permanent view at the Neue Galerie New York.',
        'Iyi shusho ikerekanwa buri gihe muri Neue Galerie New York.'
      ),
    ],
    hotspots: [
      pin(
        'face',
        61,
        13,
        'The face',
        'Umuhamo',
        'Adele Bloch-Bauer looks out from a dense field of gold. Her pale face and dark hair are painted with smooth, realistic care.',
        'Adele Bloch-Bauer areba hanze avuye mu izahabu nyinshi. Umuhamo we woroshye n\'umusatsi wirabura bashushanyije n\'uburyo bworoshye kandi busa n\'ukuri.'
      ),
      pin(
        'hands',
        58,
        32,
        'The clasped hands',
        'Amaboko yikubye',
        'Her hands are folded at her chest. One hand bends gently over a golden bracelet.',
        'Amaboko ye yikubye ku gituza. Ukuboko kumwe kugoramye buhoro hejuru y\'umukandara w\'izahabu.'
      ),
      pin(
        'dress',
        57,
        62,
        'The patterned dress',
        'Umwenda ufite imiterere',
        'Eyes, triangles and spirals cover the gold dress. The shapes are part of Klimt\'s decorative style.',
        'Amaso, imbuga n\'utuziga bitwikiriye umwenda w\'izahabu. Izi miterere ni igice cy\'ubuhanzi bwa Klimt bw\'umurongo.'
      ),
      pin(
        'gold',
        15,
        35,
        'The gold ground',
        'Ubuso bw\'izahabu',
        'The background is covered with thin gold leaf. Small squares and spirals break up the flat gold surface.',
        'Inyuma yuzuyemo izahabu yoroheje. Uturyinyabutatu duto n\'utuziga bitandukanya ubuso bw\'izahabu butunganye.'
      ),
      pin(
        'hair',
        60,
        6,
        'The dark hair',
        'Umusatsi wirabura',
        'Her black hair rises in a broad shape above her forehead, framing the pale face.',
        'Umusatsi we wirabura uzamuka ubugari hejuru y\'urugero, ugakikiza umuhamo woroshye.'
      ),
    ],
    audio: track(
      'portrait-of-adele-bloch-bauer-i',
      'This is Gustav Klimt\'s Portrait of Adele Bloch-Bauer I, completed in 1907. Adele Bloch-Bauer was the wife of the Viennese sugar industrialist Ferdinand Bloch-Bauer, who commissioned the portrait in 1903. Gold leaf, silver and oil paint cover the canvas, with eyes, triangles and spirals in the dress and background. The painting was seized by the Nazis in 1938 and later hung in the Belvedere in Vienna. In 2006 it was restituted to the Bloch-Bauer heirs and bought by the Neue Galerie New York. The price was reported as 135 million dollars. It is a reported estimate from a private sale, not an auction result.',
      "Iyi ni ishusho ya Adele Bloch-Bauer I ya Gustav Klimt, yarangijwe mu 1907. Adele Bloch-Bauer yari umugore w'umucuruzi w'isukari w'i Vienne Ferdinand Bloch-Bauer, ni we watangiye iyi shusho mu 1903. Izahabu, ifeza n'amavuta bitwikiriye igitambaro, hamwe n'amaso, imbuga n'utuziga mu mwenda no mu nyuma. Iyi shusho yafashwe n'Abadage ya Nazi mu 1938 hanyuma ikerekanwa muri Belvedere i Vienne. Mu 2006 yasubijwe abanyamuryango ba Bloch-Bauer, hanyuma igurwa na Neue Galerie New York. Igiciro cyavuzwe ko ari miliyoni 135 z'amadolari. Ni igereranyo ryavuzwe mu igurisha ry'ibanga, si igisubizo cy'icyamunara."
    ),
  },
  {
    slug: 'the-scream',
    featured: false,
    category: 'world-masterpiece',
    title: b('The Scream', 'Induru'),
    description: b(
      'Edvard Munch painted The Scream in 1893, the first of several versions of the same motif. A figure with hands pressed to its face stands on a bridge under a red and orange sky. Two people walk behind, and dark water curves below the railing. It belongs to the National Museum in Oslo, Norway, and is not for sale.',
      "Edvard Munch yashushanyije Induru mu 1893, ni yo ya mbere mu zindi verisiyo nyinshi z'iyi shusho imwe. Umuntu wifashe mu maso n'amaboko yombi ahagaze ku ikiraro munsi y'ikirere gitukura n'umuhondo. Abantu babiri bagenda inyuma ye, n'amazi yijimye arenga munsi y'uruzitiro. Iri shusho riri mu nzu ndangamurage y'igihugu i Oslo, mu Norvege, kandi ntirigurwa."
    ),
    medium: b('Tempera and crayon on cardboard', 'Tempera na krayoni ku ikarita y\'igikaratasi'),
    placeCreated: b('Oslo, Norway', 'Oslo, Norvege'),
    artist: {
      name: 'Edvard Munch',
      birthYear: 1863,
      deathYear: 1944,
      nationality: b('Norwegian', 'Umunorvege'),
    },
    yearLabel: '1893',
    yearStart: 1893,
    yearEnd: 1893,
    dimensions: '91 x 73.5 cm',
    image: {
      src: '/images/artworks/the-scream.jpg',
      thumb: '/images/artworks/the-scream-thumb.jpg',
      width: 1920,
      height: 2384,
      credit: 'Edvard Munch, public domain, via Wikimedia Commons (National Museum, Oslo)',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Edvard_Munch_-_The_Scream_-_NG.M.00939_-_National_Museum_of_Art,_Architecture_and_Design.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. Held by the National Museum in Oslo (NG.M.00939).',
        'Ntigurwa. Ibungwa mu nzu ndangamurage y\'igihugu i Oslo (NG.M.00939).'
      ),
    },
    location: {
      institution: b('National Museum (Nasjonalmuseet)', 'Inzu ndangamurage y\'igihugu (Nasjonalmuseet)'),
      city: 'Oslo',
      country: 'Norway',
    },
    provenance: [
      prov(
        '1893',
        1893,
        'creation',
        'Painted in Oslo',
        'Yashushanyijwe i Oslo',
        'Munch paints this version in 1893. It is now widely agreed to be the first painted version of The Scream.',
        'Munch ashushanya iyi verisiyo mu 1893. Ubu abahanga bumvira kimwe ko ari yo verisiyo ya mbere yashushanyijwe y\'Induru.'
      ),
      prov(
        '1893',
        1893,
        'event',
        'Shown with the Frieze of Life',
        'Yerekanwe hamwe na Frieze of Life',
        'The work is exhibited in 1893 alongside other pictures in the series Munch called The Frieze of Life.',
        'Iki gihangano cyerekanwe mu 1893 hamwe n\'izindi shusho mu rukurikirane Munch yise The Frieze of Life.'
      ),
      prov(
        '1910',
        1910,
        'ownership',
        'Donated to the National Gallery',
        'Yahawe inzu ndangamurage y\'igihugu',
        'The painting is donated to the National Gallery in Oslo.',
        'Iyi shusho yahawe inzu ndangamurage y\'igihugu i Oslo.'
      ),
      prov(
        '1994',
        1994,
        'event',
        'Stolen and recovered',
        'Yibwe hanyuma iboneke',
        'The painting is stolen from the National Gallery in Oslo and recovered the same year.',
        'Iyi shusho yibwe mu nzu ndangamurage y\'igihugu i Oslo hanyuma iboneka uwo mwaka.'
      ),
      prov(
        '2022',
        2022,
        'exhibition',
        'New National Museum opens',
        'Inzu ndangamurage nshya y\'igihugu ifungura',
        'The National Museum opens in Oslo in 2022. The painting is shown in its Munch room.',
        'Inzu ndangamurage y\'igihugu ifungura i Oslo mu 2022. Iyi shusho ikerekanwa mu cyumba cyayo cya Munch.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'On view in Oslo',
        'Iracyerekanwa i Oslo',
        'The Scream is displayed at the National Museum in Oslo, Norway.',
        'Induru ikerekanwa mu nzu ndangamurage y\'igihugu i Oslo, mu Norvege.'
      ),
    ],
    hotspots: [
      pin(
        'face',
        52,
        56,
        'The screaming figure',
        'Umuntu uri kurira',
        'The figure holds both hands to its head, mouth open. Its face is skull-like and turned towards the visitor.',
        'Uwo muntu afashe umutwe amaboko yombi, umunwa wafungutse. Umuhamo we usa n\'igufwa ry\'umutwe kandi werekeje umureba.'
      ),
      pin(
        'sky',
        50,
        10,
        'The red sky',
        'Ikirere gitukura',
        'Wavy bands of red, orange and yellow fill the sky. The lines bend and flow like water.',
        'Imirongo igoramye y\'ibara ritukura, umuhondo n\'umuhondo-orange yuzuye ikirere. Imirongo igoramye kandi ikora nk\'amazi.'
      ),
      pin(
        'bridge',
        30,
        60,
        'The bridge railing',
        'Uruzitiro rw\'ikiraro',
        'The wooden railing cuts diagonally across the painting. Its strong lines pull the eye towards the distance.',
        'Uruzitiro rw\'igiti rwambuka mu buryo bwa diagonal mu ishusho. Imirongo yarwo ikomeye yerekeza amaso kure.'
      ),
      pin(
        'figures',
        9,
        38,
        'The two people behind',
        'Abantu babiri bari inyuma',
        'Two dark figures walk away along the bridge. They seem not to notice the person in front.',
        'Abantu babiri barijimye bagenda ku kiraro. Basa n\'abatabona uwo uri imbere.'
      ),
      pin(
        'water',
        72,
        35,
        'The dark water',
        'Amazi yijimye',
        'Blue and black swirls below the horizon stand for the fjord. Small boats can be seen in the distance.',
        'Imizingo y\'ubururu n\'umukara munsi y\'ubutaka yerekana ikiyaga (fjord). Utubwato duto tugaragara kure.'
      ),
    ],
    audio: track(
      'the-scream',
      'This is The Scream by Edvard Munch, painted in 1893. It is the Oslo version in the National Museum and is widely agreed to be the first painted version. A figure with hands pressed to its face stands on a bridge under a red and orange sky. Two people walk behind, and dark water curves below the railing. The painting was donated to the National Gallery in 1910. It was stolen in 1994 and recovered the same year. It is not for sale.',
      "Iyi ni Induru ya Edvard Munch, yashushanyijwe mu 1893. Ni verisiyo ya Oslo iri mu nzu ndangamurage y'igihugu, kandi abahanga bumvira kimwe ko ari yo ya mbere yashushanyijwe. Umuntu wifashe mu maso n'amaboko yombi ahagaze ku ikiraro munsi y'ikirere gitukura n'umuhondo. Abantu babiri bagenda inyuma ye, n'amazi yijimye arenga munsi y'uruzitiro. Iyi shusho yahawe inzu ndangamurage y'igihugu mu 1910. Yibwe mu 1994 hanyuma iboneka uwo mwaka. Ntirigurwa."
    ),
  },
  {
    slug: 'girl-with-a-pearl-earring',
    featured: false,
    category: 'world-masterpiece',
    title: b('Girl with a Pearl Earring', 'Umukobwa w\'Isaro'),
    description: b(
      'Johannes Vermeer painted this small oil picture around 1665. It is not a portrait of a named person but a tronie: a study of a young woman in imagined, exotic dress. She turns her head over her shoulder, lips parted, wearing a blue and yellow turban and a large pearl earring. The Mauritshuis in The Hague has owned it since 1903.',
      "Johannes Vermeer yashushanyije iyi shusho nto y'amavuta ahagana mu 1665. Si ishusho y'umuntu w'izina ryamenyekanye, ni tronie: ubushakashatsi ku mukobwa wambaye imyambaro idasanzwe y'igihugu kindi. Yegurira umutwe hejuru y'igitugu, umunwa we ufunguye, yambaye igitambaro cy'ubururu n'umuhondo n'isaro rinini mu gutwi. Inzu ndangamurage ya Mauritshuis i La Haye iyitunze kuva mu 1903."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('Delft, Netherlands', 'Delft, Ubuholandi'),
    artist: {
      name: 'Johannes Vermeer',
      birthYear: 1632,
      deathYear: 1675,
      nationality: b('Dutch', 'Umuholandi'),
    },
    yearLabel: 'c. 1665',
    yearStart: 1665,
    yearEnd: 1665,
    dimensions: '44.5 x 39 cm',
    image: {
      src: '/images/artworks/girl-with-a-pearl-earring.jpg',
      thumb: '/images/artworks/girl-with-a-pearl-earring-thumb.jpg',
      width: 1920,
      height: 2248,
      credit: 'Johannes Vermeer, public domain, via Wikimedia Commons (Mauritshuis)',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. Bequest of Arnoldus des Tombe, Mauritshuis, The Hague, 1903 (inv. 670).',
        'Ntigurwa. Yahawe n\'ikarito ya Arnoldus des Tombe, Mauritshuis, La Haye, 1903 (inv. 670).'
      ),
    },
    location: {
      institution: b('Mauritshuis', 'Mauritshuis'),
      city: 'The Hague',
      country: 'Netherlands',
    },
    provenance: [
      prov(
        'c. 1665',
        1665,
        'creation',
        'Painted in Delft',
        'Yashushanyijwe i Delft',
        'Vermeer paints the girl in Delft around 1665.',
        'Vermeer ashushanya uwo mukobwa i Delft ahagana mu 1665.'
      ),
      prov(
        'c. 1665',
        1665,
        'event',
        'A tronie, not a portrait',
        'Ni tronie, si ishusho y\'umuntu',
        'The picture is a tronie: a study of a type or character in imaginary dress, not a commissioned portrait.',
        'Iyi shusho ni tronie: ubushakashatsi ku bwoko cyangwa umuntu w\'imyambaro idasanzwe, si ishusho y\'umuntu yatumijwe.'
      ),
      prov(
        '1881',
        1881,
        'sale',
        'Bought at auction in The Hague',
        'Yaguzwe mu cyamunara i La Haye',
        'Arnoldus des Tombe buys the painting at auction in The Hague for 2.30 guilders.',
        'Arnoldus des Tombe yaguriye iyi shusho mu cyamunara i La Haye ku amafaranga 2.30 y\'iguilders.'
      ),
      prov(
        '1903',
        1903,
        'ownership',
        'Bequeathed to the Mauritshuis',
        'Yahawe Mauritshuis n\'ikarito',
        'Arnoldus des Tombe leaves the painting to the Mauritshuis in The Hague.',
        'Arnoldus des Tombe yasigiye iyi shusho Mauritshuis i La Haye mu karito ye.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'On view in The Hague',
        'Iracyerekanwa i La Haye',
        'Girl with a Pearl Earring is on view at the Mauritshuis in The Hague.',
        'Umukobwa w\'Isaro ukerekanwa muri Mauritshuis i La Haye.'
      ),
    ],
    hotspots: [
      pin(
        'eyes',
        40,
        38,
        'The eyes',
        'Amaso',
        'She looks back over her shoulder straight at the visitor. The bright eyes stand out against the dark background.',
        'Areba inyuma hejuru y\'igitugu, areba umureba mu maso. Amaso meza agaragara cyane kubera inyuma yijimye.'
      ),
      pin(
        'lips',
        36,
        48,
        'The parted lips',
        'Iminwa yafungutse',
        'Her lips are slightly open and painted with a wet highlight, as if she is about to speak.',
        'Iminwa ye yafungutse gato kandi yashushanyijwe n\'urumuri rusa n\'amazi, nk\'aho agiye kuvuga.'
      ),
      pin(
        'pearl',
        62,
        53,
        'The pearl earring',
        'Isaro ry\'ugutwi',
        'The pearl is painted with only a few touches: a bright spot and a soft glow. It hangs from her ear against the dark shadow of her neck.',
        'Isaro ryashushanyijwe n\'utubone duke: ahantu hirabura n\'urumuri rworoshye. Rimanitse ku gutwi kwe ku igicucu cyijimye cy\'ijosi.'
      ),
      pin(
        'turban',
        55,
        18,
        'The blue and yellow turban',
        'Igitambaro cy\'ubururu n\'umuhondo',
        'A blue cloth wraps her head, with yellow fabric falling down the back.',
        'Umwenda w\'ubururu utwikiriye umutwe we, n\'umwenda w\'umuhondo ugwa inyuma.'
      ),
      pin(
        'collar',
        42,
        72,
        'The white collar',
        'Ikola ryera',
        'A small white collar catches the light above her brown-yellow jacket.',
        'Ikola rito ryera rifata urumuri hejuru y\'ikoti rye ry\'ibara ry\'umuhondo.'
      ),
    ],
    audio: track(
      'girl-with-a-pearl-earring',
      'This is Girl with a Pearl Earring by Johannes Vermeer, painted around 1665. It is not a portrait of a named person but a tronie, a study of a young woman in imagined dress. She turns her head over her shoulder, lips parted, wearing a blue and yellow turban and a large pearl earring. The Mauritshuis in The Hague has owned the painting since 1903, when Arnoldus des Tombe left it to the museum. It is not for sale.',
      "Uyu ni Umukobwa w'Isaro wa Johannes Vermeer, yashushanyijwe ahagana mu 1665. Si ishusho y'umuntu w'izina ryamenyekanye, ni tronie, ubushakashatsi ku mukobwa wambaye imyambaro idasanzwe. Yegurira umutwe hejuru y'igitugu, umunwa we ufunguye, yambaye igitambaro cy'ubururu n'umuhondo n'isaro rinini mu gutwi. Inzu ndangamurage ya Mauritshuis i La Haye iyitunze kuva mu 1903, ubwo Arnoldus des Tombe yayisigiraga iyo nzu ndangamurage. Ntirigurwa."
    ),
  },
  {
    slug: 'the-night-watch',
    featured: false,
    category: 'world-masterpiece',
    title: b('The Night Watch', 'Abalinda b\'Ijoro'),
    description: b(
      'Rembrandt completed this large group portrait in 1642 for the civic guard company of District II in Amsterdam, led by Captain Frans Banninck Cocq and Lieutenant Willem van Ruytenburch. Instead of a still row of men, the guards march forward in a burst of movement and light. The painting is 379.5 by 453.5 cm and hangs in the Rijksmuseum in Amsterdam.',
      "Rembrandt yarangije iyi shusho nini y'itsinda mu 1642 ku mugwi w'abalinda b'igihugu w'Akarere ka II i Amsterdam, uyobowe na Kapiteni Frans Banninck Cocq na Liyutenanti Willem van Ruytenburch. Aho kuba abantu bahagaze mu murongo utuje, abalinda bagenda imbere n'umuvuduko n'urumuri rwinshi. Iyi shusho ifite cm 379.5 ku 453.5, kandi iri mu nzu ndangamurage ya Rijksmuseum i Amsterdam."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('Amsterdam, Netherlands', 'Amsterdam, Ubuholandi'),
    artist: {
      name: 'Rembrandt van Rijn',
      birthYear: 1606,
      deathYear: 1669,
      nationality: b('Dutch', 'Umuholandi'),
    },
    yearLabel: '1642',
    yearStart: 1642,
    yearEnd: 1642,
    dimensions: '379.5 x 453.5 cm',
    image: {
      src: '/images/artworks/the-night-watch.jpg',
      thumb: '/images/artworks/the-night-watch-thumb.jpg',
      width: 1920,
      height: 1562,
      credit: 'Rembrandt van Rijn, public domain, via Wikimedia Commons (Rijksmuseum)',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:The_Nightwatch_by_Rembrandt_-_Rijksmuseum.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. On loan from the City of Amsterdam to the Rijksmuseum, Amsterdam (SK-C-5).',
        'Ntigurwa. Yatijwe mu mujyi wa Amsterdam mu nzu ndangamurage ya Rijksmuseum i Amsterdam (SK-C-5).'
      ),
    },
    location: {
      institution: b('Rijksmuseum', 'Rijksmuseum'),
      city: 'Amsterdam',
      country: 'Netherlands',
    },
    provenance: [
      prov(
        '1640',
        1640,
        'creation',
        'Commissioned by the civic guard',
        'Yatumijwe n\'umugwi w\'abalinda',
        'The militia company of District II in Amsterdam commissions a group portrait from Rembrandt.',
        'Umugwi w\'abalinda w\'Akarere ka II i Amsterdam utumije Rembrandt ishusho y\'itsinda.'
      ),
      prov(
        '1642',
        1642,
        'creation',
        'Completed and hung in the Kloveniersdoelen',
        'Yarangijwe ishyirwa mu Kloveniersdoelen',
        'Rembrandt completes the painting in 1642. It is placed in the Great Hall of the Kloveniersdoelen in Amsterdam.',
        'Rembrandt arangiza iyi shusho mu 1642. Ishyirwa mu Cyumba Kinini cya Kloveniersdoelen i Amsterdam.'
      ),
      prov(
        '1715',
        1715,
        'ownership',
        'Moved to the Amsterdam Town Hall',
        'Yimuwe mu nzu y\'umujyi wa Amsterdam',
        'The painting moves from the militia hall to the Amsterdam Town Hall.',
        'Iyi shusho yimuwe iva mu nzu y\'abalinda ijya mu nzu y\'umujyi wa Amsterdam.'
      ),
      prov(
        '1808',
        1808,
        'exhibition',
        'On loan to the national museum',
        'Yatijwe mu nzu ndangamurage y\'igihugu',
        'The City of Amsterdam lends the painting to the national museum in Amsterdam.',
        'Umujyi wa Amsterdam watije iyi shusho mu nzu ndangamurage y\'igihugu i Amsterdam.'
      ),
      prov(
        '1885',
        1885,
        'exhibition',
        'Rijksmuseum opens',
        'Rijksmuseum ifungura',
        'The Rijksmuseum building opens in Amsterdam, and The Night Watch hangs in the Gallery of Honour.',
        'Inzu ya Rijksmuseum ifungura i Amsterdam, n\'Abalinda b\'Ijoro bamanikwa mu Cyumba cy\'Icyubahiro.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'Night Watch Gallery, Amsterdam',
        'Icyumba cy\'Abalinda b\'Ijoro, Amsterdam',
        'The painting is displayed in its own gallery at the Rijksmuseum in Amsterdam.',
        'Iyi shusho ikerekanwa mu cyumba cyayo muri Rijksmuseum i Amsterdam.'
      ),
    ],
    hotspots: [
      pin(
        'captain',
        45,
        55,
        'Captain Frans Banninck Cocq',
        'Kapiteni Frans Banninck Cocq',
        'The captain stands at the centre in black with a red sash. He stretches one hand forward as he leads the company.',
        'Kapiteni ahagaze hagati yambaye umukara n\'umukandara utukura. Atambura ukuboko imbere nk\'aho ayobora umugwi.'
      ),
      pin(
        'lieutenant',
        61,
        58,
        'Lieutenant Willem van Ruytenburch',
        'Liyutenanti Willem van Ruytenburch',
        'The lieutenant stands beside the captain in a pale yellow suit. His bright clothes catch the light.',
        'Liyutenanti ahagaze iruhande rwa kapiteni yambaye umwenda w\'umuhondo woroshye. Imyambaro ye yeruye ifata urumuri.'
      ),
      pin(
        'girl',
        30,
        60,
        'The girl with the chicken',
        'Umukobwa ufite inkoko',
        'A small girl in a pale dress moves through the crowd. A chicken hangs at her belt, a detail that makes the scene feel alive.',
        'Umukobwa muto wambaye umwenda woroshye anyura mu bantu. Inkoko imanitse ku mukandara we, ni ibintu bituma iyi shusho isa n\'izima.'
      ),
      pin(
        'drum',
        93,
        73,
        'The drum',
        'Ingoma',
        'A large drum fills the right edge of the painting. The drummer stands beside it, partly cut off by the frame.',
        'Ingoma nini yuzuye ku ruhande rw\'iburyo rw\'ishusho. Uyivuza ahagaze iruhande yayo, mu gice kigaragara gato.'
      ),
      pin(
        'dog',
        81,
        78,
        'The dog',
        'Imbwa',
        'A small dog barks near the musketeer on the right. It is one of the small moving details in the crowd.',
        'Imbwa nto itera hejuru y\'umusirikare w\'iburyo. Ni kimwe mu bintu bito bigenda mu itsinda ry\'abantu.'
      ),
    ],
    audio: track(
      'the-night-watch',
      'This is The Night Watch by Rembrandt, completed in 1642. It is a group portrait of a civic guard company from District II in Amsterdam, led by Captain Frans Banninck Cocq and Lieutenant Willem van Ruytenburch. The guards march forward in a burst of movement and light, with a drum, a barking dog and a small girl carrying a chicken. The painting measures 379.5 by 453.5 centimetres. It hangs in the Rijksmuseum in Amsterdam on loan from the City of Amsterdam, and is not for sale.',
      "Aba ni Abalinda b'Ijoro ba Rembrandt, yarangijwe mu 1642. Ni shusho y'itsinda y'umugwi w'abalinda b'igihugu w'Akarere ka II i Amsterdam, uyobowe na Kapiteni Frans Banninck Cocq na Liyutenanti Willem van Ruytenburch. Abalinda bagenda imbere n'umuvuduko n'urumuri rwinshi, hari ingoma, imbwa itera n'umukobwa muto witwaje inkoko. Iyi shusho ifite cm 379.5 ku 453.5. Imanitse muri Rijksmuseum i Amsterdam ku ntizo y'umujyi wa Amsterdam, kandi ntigurwa."
    ),
  },
  {
    slug: 'the-great-wave',
    featured: false,
    category: 'world-masterpiece',
    title: b('The Great Wave off Kanagawa', 'Umuraba Munini w\'i Kanagawa'),
    description: b(
      'Katsushika Hokusai made this woodblock print around 1830–32 as part of the series Thirty-six Views of Mount Fuji. A great wave rises on the left, its foam stretching over three narrow boats. Mount Fuji sits small and still in the background. Many impressions exist; this one is in the Metropolitan Museum of Art in New York.',
      "Katsushika Hokusai yakoze iyi shusho icapishijwe ku giti ahagana mu 1830–32 muri seri ya Thirty-six Views of Mount Fuji. Umuraba munini uzamuka ibumoso, ifuro ryacyo ryaguka hejuru y'ubwato buto butatu. Umusozi wa Fuji ugaragara muto kandi utuje inyuma. Izi shusho zicapishijwe ku giti ziri nyinshi; iyi iri mu nzu ndangamurage ya Metropolitan i New York."
    ),
    medium: b('Woodblock print; ink and color on paper', 'Shusho yacapishijwe ku giti; wino n\'amabara ku rupapuro'),
    placeCreated: b('Edo (Tokyo), Japan', 'Edo (Tokyo), Ubuyapani'),
    artist: {
      name: 'Katsushika Hokusai',
      birthYear: 1760,
      deathYear: 1849,
      nationality: b('Japanese', 'Umuyapani'),
    },
    yearLabel: 'c. 1830–1832',
    yearStart: 1830,
    yearEnd: 1832,
    dimensions: '25.7 x 37.9 cm',
    image: {
      src: '/images/artworks/the-great-wave.jpg',
      thumb: '/images/artworks/the-great-wave-thumb.jpg',
      width: 1920,
      height: 1291,
      credit: 'Katsushika Hokusai, public domain, via Wikimedia Commons (The Metropolitan Museum of Art)',
      license: 'Public domain',
      licenseUrl: PD,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tsunami_by_hokusai_19th_century.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Not for sale. H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929, The Metropolitan Museum of Art, New York (JP1847).',
        'Ntigurwa. Ni mu bya H. O. Havemeyer, byahawe n\'ikarito ya Madamu H. O. Havemeyer, 1929, mu nzu ndangamurage ya Metropolitan i New York (JP1847).'
      ),
    },
    location: {
      institution: b('The Metropolitan Museum of Art', 'Inzu ndangamurage ya Metropolitan'),
      city: 'New York',
      country: 'United States',
    },
    provenance: [
      prov(
        'c. 1830–1832',
        1830,
        'creation',
        'Designed and published in Edo',
        'Yashushanyijwe kandi icapishwa i Edo',
        'Hokusai designs the print in Edo, today Tokyo. Carvers and printers make the woodblocks and the impressions.',
        'Hokusai yashushanyije iyi shusho i Edo, ubu ni Tokyo. Abanyabugeni baciye ibiti n\'abacapishi bakora ibicapo.'
      ),
      prov(
        'c. 1830–1833',
        1831,
        'event',
        'Part of Thirty-six Views of Mount Fuji',
        'Muri Thirty-six Views of Mount Fuji',
        'The wave is one of the prints in Hokusai\'s series Thirty-six Views of Mount Fuji.',
        'Umuraba ni kimwe mu bicapo biri mu rukurikirane rwa Hokusai Thirty-six Views of Mount Fuji.'
      ),
      prov(
        'Edo period',
        1831,
        'event',
        'A popular ukiyo-e print',
        'Icapishwa rizwi cyane rya ukiyo-e',
        'The design is printed from woodblocks and sold as a popular ukiyo-e image. Many impressions survive in museums around the world.',
        'Iyi shusho yacapishijwe ku giti igurishwa nk\'icapo rizwi cyane rya ukiyo-e. Ibicapo byinshi biracyaboneka mu nzu ndangamurage hirya no hino ku isi.'
      ),
      prov(
        '1929',
        1929,
        'ownership',
        'Havemeyer bequest',
        'Ikarito ya Havemeyer',
        'The Metropolitan Museum of Art receives this impression in the bequest of Mrs. H. O. Havemeyer.',
        'Inzu ndangamurage ya Metropolitan ihabwa iki capo mu karito ya Madamu H. O. Havemeyer.'
      ),
      prov(
        'Today',
        2026,
        'exhibition',
        'On view in New York',
        'Iracyerekanwa i New York',
        'The print is held by the Metropolitan Museum of Art in New York.',
        'Iki capo kibungwa mu nzu ndangamurage ya Metropolitan i New York.'
      ),
    ],
    hotspots: [
      pin(
        'wave',
        45,
        25,
        'The great wave',
        'Umuraba munini',
        'The wave rises high above the boats and curls to the right. Deep blue bands describe the body of the water.',
        'Umuraba uzamuka cyane hejuru y\'ubwato kandi ugazingira iburyo. Imirongo y\'ubururu bwakimitse yerekana umubiri w\'amazi.'
      ),
      pin(
        'foam',
        48,
        34,
        'The claw-like foam',
        'Ifuro rimeze nk\'inzara',
        'The white crest breaks into many small, hooked fingers of foam. They curl over the boats below.',
        'Igice cy\'umweru kigaburira mu ntoki nyinshi nto z\'ifuro zikozwe mu buryo bwa fukumwe. Zigazingira hejuru y\'ubwato buri munsi.'
      ),
      pin(
        'fuji',
        62,
        68,
        'Mount Fuji',
        'Umusozi wa Fuji',
        'The mountain sits small in the distance, almost hidden by the waves. Its calm shape contrasts with the moving water.',
        'Umusozi ugaragara muto kure, hafi yigiwe n\'imiraba. Imiterere yawo ituje itandukanye n\'amazi agenda.'
      ),
      pin(
        'boats',
        48,
        62,
        'The fishing boats',
        'Ubwato bw\'aburobe',
        'Three long, narrow boats ride low in the water. Rowers hold on as the waves lift them.',
        'Ubwato butatu burebure kandi bunto buheze mu mazi. Abagenderamo bafata cyane iyo imiraba ibuzamura.'
      ),
      pin(
        'signature',
        8,
        12,
        'The title and signature',
        'Umutwe n\'umukono',
        'A boxed inscription at the upper left gives the title and Hokusai\'s name.',
        'Inyandiko iri mu kazu ku buryo bw\'ibumoso hejuru itanga umutwe n\'izina rya Hokusai.'
      ),
    ],
    audio: track(
      'the-great-wave',
      'This is The Great Wave off Kanagawa by Katsushika Hokusai, a woodblock print made around 1830 to 1832. It belongs to the series Thirty-six Views of Mount Fuji. A great wave rises on the left, its white foam curling over three narrow fishing boats. Mount Fuji sits small and still in the background. Many impressions exist; this one is at the Metropolitan Museum of Art in New York, and is not for sale.',
      "Uyu ni Umuraba Munini w'i Kanagawa wa Katsushika Hokusai, icapishwa ku giti ryakozwe ahagana mu 1830 kugeza 1832. Ni kimwe mu bicapo bya seri Thirty-six Views of Mount Fuji. Umuraba munini uzamuka ibumoso, ifuro ryacyo ryera rigazingira hejuru y'ubwato buto butatu bw'aburobe. Umusozi wa Fuji ugaragara muto kandi utuje inyuma. Izi shusho ziri nyinshi; iyi iri mu nzu ndangamurage ya Metropolitan i New York, kandi ntigurwa."
    ),
  },
  {
    slug: 'interchange',
    featured: false,
    category: 'world-masterpiece',
    dataOnly: true,
    title: b('Interchange', 'Interchange'),
    description: b(
      'An abstract painting by Willem de Kooning from 1955, with sweeping strokes of pink, yellow, blue and white. It was first sold in 1955 for USD 4,000. In September 2015 the David Geffen Foundation sold it privately to Kenneth C. Griffin for a reported USD 300 million. The price was reported by news outlets and was not published by the parties.',
      "Ni shusho y'ubuhanzi butagaragara neza yakozwe na Willem de Kooning mu 1955, irimo imirongo migari y'amabara y'umuhondo, ubururu n'umweru. Yaguzwe bwa mbere mu 1955 ku madolari 4,000. Mu Nzeli 2015, David Geffen Foundation yayigurishije ku giti cyabo kuri Kenneth C. Griffin ku giciro cyavuzwe ko ari miliyoni 300 z'amadolari. Igiciro cyavuzwe n'itangazamakuru, abagiranye amasezerano ntibacyatangaje."
    ),
    medium: b('Oil on canvas', 'Amavuta ku gitambaro (canvas)'),
    placeCreated: b('New York, United States', 'New York, Leta Zunze Ubumwe'),
    artist: {
      name: 'Willem de Kooning',
      birthYear: 1904,
      deathYear: 1997,
      nationality: b('Dutch-American', 'Umuholandi w\'Abanyamerika'),
    },
    yearLabel: '1955',
    yearStart: 1955,
    yearEnd: 1955,
    dimensions: '200.7 x 175.3 cm',
    image: {
      src: '',
      thumb: '',
      width: null,
      height: null,
      credit: 'Data-only record: no freely licensed image is available.',
      license: 'Not licensed for reuse',
      licenseUrl: '',
      sourceUrl: 'https://en.wikipedia.org/wiki/Interchange_(de_Kooning)',
      modified: false,
    },
    valuation: {
      amount: 300000000,
      currency: 'USD',
      year: 2015,
      priceType: 'private-reported',
      sourceNote: b(
        'Reported estimate. Private sale in September 2015 from the David Geffen Foundation to Kenneth C. Griffin, reported by CNN and other news outlets. The parties did not publish the price. Not an auction result.',
        'Igereranyo ryavuzwe. Igurisha ry\'ibanga mu Nzeli 2015 riva kuri David Geffen Foundation rijya kuri Kenneth C. Griffin, ryatangajwe na CNN n\'izindi nkuru. Abagiranye amasezerano ntibatangaje igiciro. Ntabwo ari igisubizo cy\'icyamunara.'
      ),
    },
    location: {
      institution: b('Private collection', "Mu by'abantu ku giti cyabo"),
      city: '',
      country: '',
    },
    provenance: [
      prov(
        '1955',
        1955,
        'creation',
        'Painted in New York',
        'Yashushanyijwe i New York',
        'De Kooning completes Interchange in 1955.',
        'De Kooning arangiza Interchange mu 1955.'
      ),
      prov(
        '1955',
        1955,
        'sale',
        'First sold for USD 4,000',
        'Yaguzwe bwa mbere ku madolari 4,000',
        'The artist sells the painting in 1955 for USD 4,000.',
        'Umuhanzi yagurishije iyi shusho mu 1955 ku madolari 4,000.'
      ),
      prov(
        '2015',
        2015,
        'sale',
        'Reported private sale',
        'Igurisha ry\'ibanga ryavuzwe',
        'The David Geffen Foundation sells the painting privately to Kenneth C. Griffin in September 2015 for a reported USD 300 million.',
        'David Geffen Foundation yagurishije iyi shusho ku giti cyabo kuri Kenneth C. Griffin mu Nzeli 2015 ku giciro cyavuzwe ko ari miliyoni 300 z\'amadolari.'
      ),
      prov(
        '2016',
        2016,
        'event',
        'Price reported by CNN',
        'Igiciro cyatangajwe na CNN',
        'In February 2016 CNN reports the USD 300 million price, citing a person close to the matter.',
        'Mu Gashyantare 2016, CNN yatangaje igiciro cy\'amadolari miliyoni 300, ivuga umuntu wari hafi y\'ibyabaye.'
      ),
      prov(
        'Today',
        2026,
        'ownership',
        'Private collection',
        "Mu by'abantu ku giti cyabo",
        'The painting is in a private collection.',
        'Iyi shusho iri mu by\'abantu ku giti cyabo.'
      ),
    ],
    hotspots: [],
    audio: track(
      'interchange',
      'This is Interchange by Willem de Kooning, painted in 1955. It is an abstract work with sweeping strokes of pink, yellow, blue and white. The artist first sold it in 1955 for four thousand dollars. In September 2015 the David Geffen Foundation sold it privately to Kenneth C. Griffin for a reported three hundred million dollars. The price was reported by news outlets and was not published by the parties. This is a reported estimate from a private sale, not an auction result. No licensed image is shown for this work.',
      "Iyi ni Interchange ya Willem de Kooning, yashushanyijwe mu 1955. Ni shusho y'ubuhanzi butagaragara neza irimo imirongo migari y'amabara y'umuhondo, ubururu n'umweru. Umuhanzi yayigurishije bwa mbere mu 1955 ku madolari ibihumbi bine. Mu Nzeli 2015, David Geffen Foundation yayigurishije ku giti cyabo kuri Kenneth C. Griffin ku giciro cyavuzwe ko ari miliyoni magana atatu z'amadolari. Igiciro cyavuzwe n'itangazamakuru, abagiranye amasezerano ntibacyatangaje. Ni igereranyo ryavuzwe mu igurisha ry'ibanga, si igisubizo cy'icyamunara. Nta foto ifite uruhushya igaragazwa ku iyi shusho."
    ),
  },
  {
    slug: 'shot-sage-blue-marilyn',
    featured: false,
    category: 'world-masterpiece',
    dataOnly: true,
    title: b('Shot Sage Blue Marilyn', 'Shot Sage Blue Marilyn'),
    description: b(
      "Andy Warhol made this portrait of Marilyn Monroe in 1964, using a photograph screen-printed on linen in acrylic and silkscreen ink. It is one of a group of Marilyn canvases from that year. On 9 May 2022 it sold at Christie's New York for USD 195,040,000 including fees, then the highest auction price for a work of the 20th century.",
      "Andy Warhol yakoze iyi shusho ya Marilyn Monroe mu 1964, akoresheje ifoto yashyizwe ku gitambaro (linen) mu buryo bwa silkscreen n'amavuta. Ni imwe mu shusho za Marilyn zakoze uwo mwaka. Ku wa 9 Gicurasi 2022 yaguzwe i Christie's New York ku madolari 195,040,000 harimo amafaranga y'ikiguzi, icyo gihe rikaba ari igiciro gikomeye cyane mu cyamunara ku buhanzi bwo mu kinyejana cya 20."
    ),
    medium: b('Acrylic and silkscreen ink on linen', 'Acrylic na wino ya silkscreen ku gitambaro (linen)'),
    placeCreated: b('New York, United States', 'New York, Leta Zunze Ubumwe'),
    artist: {
      name: 'Andy Warhol',
      birthYear: 1928,
      deathYear: 1987,
      nationality: b('American', 'Umunyamerika'),
    },
    yearLabel: '1964',
    yearStart: 1964,
    yearEnd: 1964,
    dimensions: '101.6 x 101.6 cm',
    image: {
      src: '',
      thumb: '',
      width: null,
      height: null,
      credit: 'Data-only record: no freely licensed image is available.',
      license: 'Not licensed for reuse',
      licenseUrl: '',
      sourceUrl: 'https://www.christies.com/en/lot/lot-6369449',
      modified: false,
    },
    valuation: {
      amount: 195040000,
      currency: 'USD',
      year: 2022,
      priceType: 'auction',
      sourceNote: b(
        "Sold at Christie's New York on 9 May 2022 for USD 195,040,000 including fees, in The Collection of Thomas and Doris Ammann evening sale. It was then the highest auction price for a work of the 20th century.",
        "Yaguzwe i Christie's New York ku wa 9 Gicurasi 2022 ku madolari 195,040,000 harimo amafaranga y'ikiguzi, mu igurisha ry'ibihangano bya Thomas na Doris Ammann. Icyo gihe cyari igiciro gikomeye cyane mu cyamunara ku buhanzi bwo mu kinyejana cya 20."
      ),
    },
    location: {
      institution: b('Private collection', "Mu by'abantu ku giti cyabo"),
      city: '',
      country: '',
    },
    provenance: [
      prov(
        '1964',
        1964,
        'creation',
        'Painted at the Factory',
        'Yakozwe muri Factory',
        'Warhol makes the portrait in New York in 1964 using a photograph of Marilyn Monroe and silkscreen ink.',
        'Warhol yakoze iyi shusho i New York mu 1964 akoresheje ifoto ya Marilyn Monroe na wino ya silkscreen.'
      ),
      prov(
        '1964',
        1964,
        'event',
        'The Shot Marilyn series',
        'Urukurikirane rwa Shot Marilyn',
        "The name 'Shot' comes from an incident in 1964 when a visitor fired a gun at a stack of Marilyn canvases at Warhol's studio.",
        "Izina 'Shot' riva mu byabaye mu 1964 ubwo umushyitsi yarashe imbunda ku rundo ry'amashusho ya Marilyn mu kigo cya Warhol."
      ),
      prov(
        '1986',
        1986,
        'ownership',
        'Thomas Ammann Fine Art AG',
        'Thomas Ammann Fine Art AG',
        'The painting is acquired by Thomas Ammann Fine Art AG in Zurich through Gagosian Gallery.',
        'Iyi shusho yaguzwe na Thomas Ammann Fine Art AG i Zurich anyuze kuri Gagosian Gallery.'
      ),
      prov(
        '9 May 2022',
        2022,
        'sale',
        "Sold at Christie's New York",
        'Yaguzwe i Christie’s New York',
        "It sells for USD 195,040,000 including fees in the Collection of Thomas and Doris Ammann evening sale at Christie's New York.",
        "Yaguzwe ku madolari 195,040,000 harimo amafaranga y'ikiguzi mu igurisha ry'ibihangano bya Thomas na Doris Ammann i Christie's New York."
      ),
      prov(
        'Today',
        2026,
        'ownership',
        'Private collection',
        "Mu by'abantu ku giti cyabo",
        'The work is in a private collection.',
        "Iri shangano riri mu by'abantu ku giti cyabo."
      ),
    ],
    hotspots: [],
    audio: track(
      'shot-sage-blue-marilyn',
      'This is Shot Sage Blue Marilyn by Andy Warhol, made in 1964. Warhol used a photograph of Marilyn Monroe, screen-printed on linen in acrylic and silkscreen ink. On 9 May 2022 it sold at Christies New York for 195 million and 40 thousand dollars including fees, then the highest auction price for a work of the 20th century. No licensed image is shown for this work.',
      "Iyi ni Shot Sage Blue Marilyn ya Andy Warhol, yakozwe mu 1964. Warhol yakoze ifoto ya Marilyn Monroe, ayishyira ku gitambaro (linen) mu buryo bwa silkscreen n'amavuta. Ku wa 9 Gicurasi 2022 yaguzwe i Christie's New York ku madolari miliyoni 195 n'ibihumbi 40 harimo amafaranga y'ikiguzi, icyo gihe rikaba ari igiciro gikomeye cyane mu cyamunara ku buhanzi bwo mu kinyejana cya 20. Nta foto ifite uruhushya igaragazwa ku iyi shusho."
    ),
  },
  {
    slug: 'agaseke-baskets',
    featured: false,
    category: 'rwandan-heritage',
    needsReview: true,
    title: b('Agaseke baskets', 'Agaseke'),
    description: b(
      'Agaseke are woven lidded baskets from Rwanda. This record is marked for review. A Wikimedia Commons image is shown with its author and licence recorded, but the other details still need review, so no price is shown.',
      "Agaseke ni ibiseke biboshye bifite ibifuniko biva mu Rwanda. Iyi nyandiko iri mu rwego rwo kugenzurwa. Ifoto iva kuri Wikimedia Commons igaragazwa n'umwanditsi wayo n'uruhushya rwayo byanditswe, ariko ibindi bisobanuro biracyakeneye kugenzurwa, bityo nta giciro kigaragazwa."
    ),
    medium: b('Woven plant fibres', 'Imigozi y\'ibimera iboshwe'),
    placeCreated: b('Rwanda', 'U Rwanda'),
    artist: {
      name: 'Rwandan weavers (community art)',
      birthYear: null,
      deathYear: null,
      nationality: b('Rwandan', 'Abanyarwanda'),
    },
    yearLabel: 'Traditional, ongoing',
    yearStart: null,
    yearEnd: null,
    dimensions: 'Varies',
    image: {
      src: '/images/artworks/agaseke-baskets.jpg',
      thumb: '/images/artworks/agaseke-baskets-thumb.jpg',
      width: 1920,
      height: 2560,
      author: 'Justinebaekc',
      credit: 'Justinebaekc, CC0, via Wikimedia Commons',
      license: 'CC0',
      licenseUrl: CC0,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Agaseke_1.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Needs review. No price is given. The image licence is recorded; the other details still need review.',
        'Iri mu rwego rwo kugenzurwa. Nta giciro gitangwa. Uruhushya rw\'ifoto rwaranditswe; ibindi bisobanuro biracyakeneye kugenzurwa.'
      ),
    },
    location: {
      institution: b('Rwandan weaving cooperatives', 'Amakoperative y\'ababoshi mu Rwanda'),
      city: '',
      country: 'Rwanda',
    },
    provenance: [],
    hotspots: [],
    audio: track(
      'agaseke-baskets',
      'This record needs review. Agaseke are woven lidded baskets from Rwanda. An image from Wikimedia Commons is shown with its licence recorded. The other details still need review, so no price is shown.',
      "Iyi nyandiko iri mu rwego rwo kugenzurwa. Agaseke ni ibiseke biboshye bifite ibifuniko biva mu Rwanda. Ifoto iva kuri Wikimedia Commons igaragazwa n'uruhushya rwayo rwanditswe. Ibindi bisobanuro biracyakeneye kugenzurwa, bityo nta giciro kigaragazwa."
    ),
  },
  {
    slug: 'royal-drums',
    featured: false,
    category: 'rwandan-heritage',
    needsReview: true,
    title: b('Royal drums', 'Ingoma z\'umwami'),
    description: b(
      'Royal drums hold a place in Rwandan court tradition. This record is marked for review. A Wikimedia Commons image is shown with its author and licence recorded, but the other details still need review, so no price is shown.',
      "Ingoma z'umwami zifite umwanya mu muco w'ibwami bw'u Rwanda. Iyi nyandiko iri mu rwego rwo kugenzurwa. Ifoto iva kuri Wikimedia Commons igaragazwa n'umwanditsi wayo n'uruhushya rwayo byanditswe, ariko ibindi bisobanuro biracyakeneye kugenzurwa, bityo nta giciro kigaragazwa."
    ),
    medium: b('Wood and animal hide', 'Igiti n\'uruhu rw\'inyamaswa'),
    placeCreated: b('Rwanda', 'U Rwanda'),
    artist: {
      name: 'Rwandan drum makers (traditional)',
      birthYear: null,
      deathYear: null,
      nationality: b('Rwandan', 'Abanyarwanda'),
    },
    yearLabel: 'Traditional, ongoing',
    yearStart: null,
    yearEnd: null,
    dimensions: 'Varies',
    image: {
      src: '/images/artworks/royal-drums.jpg',
      thumb: '/images/artworks/royal-drums-thumb.jpg',
      width: 1920,
      height: 1280,
      author: 'Muhirehussein12',
      credit: 'Muhirehussein12, CC BY-SA 4.0, via Wikimedia Commons',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ingoma_z%27_umwami.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Needs review. No price is given. The image licence is recorded; the other details still need review.',
        'Iri mu rwego rwo kugenzurwa. Nta giciro gitangwa. Uruhushya rw\'ifoto rwaranditswe; ibindi bisobanuro biracyakeneye kugenzurwa.'
      ),
    },
    location: {
      institution: b('Royal drum tradition, Rwanda', 'Umuco w\'ingoma z\'umwami, u Rwanda'),
      city: '',
      country: 'Rwanda',
    },
    provenance: [],
    hotspots: [],
    audio: track(
      'royal-drums',
      'This record needs review. Royal drums hold a place in Rwandan court tradition. An image from Wikimedia Commons is shown with its licence recorded. The other details still need review, so no price is shown.',
      "Iyi nyandiko iri mu rwego rwo kugenzurwa. Ingoma z'umwami zifite umwanya mu muco w'ibwami bw'u Rwanda. Ifoto iva kuri Wikimedia Commons igaragazwa n'uruhushya rwayo rwanditswe. Ibindi bisobanuro biracyakeneye kugenzurwa, bityo nta giciro kigaragazwa."
    ),
  },
  {
    slug: 'art-for-peace',
    featured: false,
    category: 'rwandan-heritage',
    needsReview: true,
    title: b('Art for Peace collection', 'Urusobe rwa Art for Peace'),
    description: b(
      'A collection of artworks connected with peace in Rwanda. This record is marked for review. The museum has not yet recorded permission for an image, so no image and no price are shown.',
      "Ni urusobe rw'ibihangano bihuye n'amahoro mu Rwanda. Iyi nyandiko iri mu rwego rwo kugenzurwa. Inzu ndangamurage ntirakora uruhushya rwo gukoresha ifoto, bityo nta foto nta giciro bigaragara."
    ),
    medium: b('Mixed media', 'Ibintu bitandukanye'),
    placeCreated: b('Rwanda', 'U Rwanda'),
    artist: {
      name: 'Various artists (collection)',
      birthYear: null,
      deathYear: null,
      nationality: b('Various', 'Batandukanye'),
    },
    yearLabel: 'Contemporary',
    yearStart: null,
    yearEnd: null,
    dimensions: 'Varies',
    image: {
      src: '',
      thumb: '',
      width: null,
      height: null,
      credit: '',
      license: '',
      licenseUrl: '',
      sourceUrl: '',
      modified: false,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: b(
        'Needs review. No price is given. An image will be added only after permission is recorded.',
        'Iri mu rwego rwo kugenzurwa. Nta giciro gitangwa. Ifoto iziyongerwa gusa nyuma y\'uko uruhushya rwanditswe.'
      ),
    },
    location: {
      institution: b('Art for Peace collection', 'Urusobe rwa Art for Peace'),
      city: '',
      country: 'Rwanda',
    },
    provenance: [],
    hotspots: [],
    audio: track(
      'art-for-peace',
      'This record needs review. Art for Peace is a collection of artworks connected with peace in Rwanda. No image or price is shown until the museum records permission.',
      "Iyi nyandiko iri mu rwego rwo kugenzurwa. Art for Peace ni urusobe rw'ibihangano bihuye n'amahoro mu Rwanda. Nta foto cyangwa giciro bigaragara kugeza ubwo inzu ndangamurage yanditse uruhushya."
    ),
  },
];

module.exports = artworks;
