'use strict';

/**
 * Seed script: upserts every museum artwork by slug. Safe to re-run at any
 * time: existing records are updated in place, so links and bookmarks keep
 * working. Records whose slug is no longer in the seed list are removed.
 *
 *   npm run seed
 *
 * Facts come only from the build brief's anchor facts. Works with no market
 * price keep valuation.amount = null, never 0.
 */

const mongoose = require('mongoose');

const config = require('./config');
const Artwork = require('./models/Artwork');

const audio = (slug, enTranscript, rwTranscript) => ({
  en: { url: `/audio/${slug}.en.mp3`, durationSec: null, transcript: enTranscript },
  rw: { url: `/audio/${slug}.rw.mp3`, durationSec: null, transcript: rwTranscript },
});

const artworks = [
  {
    slug: 'mona-lisa',
    featured: true,
    category: 'world-masterpiece',
    title: { en: 'Mona Lisa', rw: 'Mona Lisa' },
    description: {
      en: 'A portrait by Leonardo da Vinci, begun around 1503 and worked on for years afterwards. The sitter is commonly identified as Lisa Gherardini. The painting is famous for its soft modelling and for her calm, direct gaze. It hangs in the Louvre in Paris.',
      rw: "Ni ishusho y'umugore yakozwe na Leonardo da Vinci, yatangiye ahagana mu 1503 kandi yakomeje kuyikoraho imyaka myinshi. Uwo mugore bakunze kuvuga ko ari Lisa Gherardini. Iyi shusho izwi kubera uburyo bworoshye bwo kuyishushanya n'amaso ye atuje kandi abona mu maso. Iherereye mu nzu ndangamurage ya Louvre i Paris.",
    },
    medium: { en: 'Oil on poplar panel', rw: "Amavuta ku mbaho y'igiti cy'umuvumu" },
    placeCreated: { en: 'Florence, Italy', rw: 'Florence, Ubutaliyani' },
    artist: {
      name: 'Leonardo da Vinci',
      birthYear: 1452,
      deathYear: 1519,
      nationality: { en: 'Italian', rw: 'Umutaliyani' },
    },
    yearLabel: 'c. 1503-1519',
    yearStart: 1503,
    yearEnd: 1519,
    dimensions: '77 x 53 cm',
    image: {
      src: '/images/artworks/mona-lisa.jpg',
      thumb: '/images/artworks/mona-lisa-thumb.jpg',
      width: 1920,
      height: 2851,
      deepZoom: '/tiles/mona-lisa.dzi',
      credit: 'Leonardo da Vinci, public domain, via Wikimedia Commons',
      license: 'Public domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Leonardo_da_Vinci_-_Mona_Lisa_(Louvre,_Paris).jpg',
      modified: true,
    },
    valuation: {
      amount: 100000000,
      currency: 'USD',
      year: 1962,
      priceType: 'insured',
      sourceNote: {
        en: 'Not for sale. USD 100 million is a historic insurance figure from 1962, not a market price.',
        rw: "Ntiragurwa. Miliyoni 100 z'amadolari ni ikigereranyo cya kera cy'ubwishingizi cyo mu 1962, si igiciro cy'isoko.",
      },
    },
    location: {
      institution: { en: 'Musée du Louvre', rw: 'Inzu ndangamurage ya Louvre' },
      city: 'Paris',
      country: 'France',
    },
    provenance: [
      {
        yearLabel: 'c. 1503',
        sortYear: 1503,
        type: 'creation',
        title: { en: 'Begun in Florence', rw: 'Yatangiriwe i Florence' },
        description: {
          en: 'Leonardo da Vinci begins the portrait. He keeps working on it for years afterwards.',
          rw: "Leonardo da Vinci atangira ishusho y'agakobwa. Akomeza kuyikoraho imyaka myinshi nyuma y'aho.",
        },
      },
      {
        yearLabel: 'After 1519',
        sortYear: 1519,
        type: 'ownership',
        title: { en: 'Collection of Francis I', rw: 'Mu bya Francis I' },
        description: {
          en: 'The painting enters the collection of Francis I of France.',
          rw: 'Iyi shusho yinjiye mu bikoresho bya Francis I wa Bufaransa.',
        },
      },
      {
        yearLabel: '1911',
        sortYear: 1911,
        type: 'event',
        title: { en: 'Stolen from the Louvre', rw: 'Yibwe mu Louvre' },
        description: {
          en: 'Vincenzo Peruggia takes the painting from the Louvre.',
          rw: 'Vincenzo Peruggia yambye iyi shusho mu nzu ndangamurage ya Louvre.',
        },
      },
      {
        yearLabel: '1913',
        sortYear: 1913,
        type: 'event',
        title: { en: 'Recovered', rw: 'Yongeye kuboneka' },
        description: {
          en: 'The painting is recovered and returned to the Louvre.',
          rw: 'Iyi shusho yongeye kuboneka isubizwa mu nzu ndangamurage ya Louvre.',
        },
      },
      {
        yearLabel: '1962',
        sortYear: 1962,
        type: 'event',
        title: { en: 'Insured for USD 100 million', rw: "Yashyizwe mu bwishingizi bwa miliyoni 100 z'amadolari" },
        description: {
          en: 'A historic insurance figure. It is not a market price, and the painting is not for sale.',
          rw: "Ni ikigereranyo cy'ubwishingizi cya kera. Si igiciro cy'isoko, kandi iyi shusho ntiragurwa.",
        },
      },
      {
        yearLabel: 'Today',
        sortYear: 2026,
        type: 'exhibition',
        title: { en: 'On view at the Louvre', rw: 'Iracyaboneka muri Louvre' },
        description: {
          en: 'The painting is held and displayed by the Musée du Louvre in Paris.',
          rw: 'Iyi shusho ibungwa kandi ikerekanwa mu nzu ndangamurage ya Louvre i Paris.',
        },
      },
    ],
    hotspots: [
      {
        id: 'smile',
        x: 52,
        y: 32,
        title: { en: 'The smile', rw: 'Umuseke' },
        description: {
          en: 'The mouth is soft at the corners. Leonardo blurred the edges, so the smile seems to change as you look at it.',
          rw: "Umunwa worohereye ku mpande. Leonardo yateshejeho imipaka, bityo umuseke usa n'uhinduka uko ureba.",
        },
      },
      {
        id: 'eyes',
        x: 44,
        y: 26,
        title: { en: 'The eyes', rw: 'Amaso' },
        description: {
          en: 'She looks straight at the visitor. The eyes have no hard outline, which gives them a quiet, living look.',
          rw: "Areba umuntu Uhagaze imbere ye mu maso. Amaso nta murongo ukomeye afite, bityo asa n'ayazima kandi atuje.",
        },
      },
      {
        id: 'hands',
        x: 45,
        y: 80,
        title: { en: 'The folded hands', rw: 'Amaboko yikubye' },
        description: {
          en: 'Her hands rest one over the other. This calm pose is one of the reasons the portrait feels still and balanced.',
          rw: 'Amaboko ye yikubye, rimwe hejuru y’irindi. Uku kwikubita gatuje ni kimwe mu bituma iyi shusho isa n’ituje kandi itunganye.',
        },
      },
      {
        id: 'landscape',
        x: 18,
        y: 42,
        title: { en: 'The landscape', rw: 'Ubutaka n’imisozi' },
        description: {
          en: 'Behind her are winding paths, water and mountains. The distant land is painted in soft, cool tones that fade into the sky.',
          rw: "Inyuma ye hari inzira zigenda zigazingira, amazi n'imisozi. Igihugu kiri kure gishushanyijwe n'amabara yoroshye kandi akonje, agenda ashyira mu kirere.",
        },
      },
      {
        id: 'veil',
        x: 60,
        y: 18,
        title: { en: 'The veil', rw: 'Igifuniko cy’umutwe' },
        description: {
          en: 'A thin veil covers her hair and falls over her shoulders. It is painted so lightly that it is easy to miss.',
          rw: 'Igifuniko cyoroshye gitwikiriye umusatsi we kandi kigera ku bitugu. Gishushanyijwe mu buryo bworoshye ku buryo ushobora kutakibona.',
        },
      },
    ],
    audio: audio(
      'mona-lisa',
      'Welcome to the Mona Lisa. Leonardo da Vinci began this portrait around 1503 and worked on it for years. The sitter is commonly identified as Lisa Gherardini. Notice the soft edges around her eyes and mouth, and the deep landscape behind her. The painting hangs in the Louvre in Paris. In 1911 it was stolen from the museum by Vincenzo Peruggia, and it was recovered in 1913. It is not for sale. The figure of one hundred million dollars is a historic insurance value from 1962, not a market price.',
      "Murakaza neza kuri Mona Lisa. Leonardo da Vinci yatangiye iyi shusho ahagana mu 1503, amara imyaka myinshi arayikoraho. Uwo mugore bakunze kuvuga ko ari Lisa Gherardini. Reba uburyo amaso n'umunwa bye byoroshye, n'ubutaka bunini buri inyuma ye. Iyi shusho iherereye mu nzu ndangamurage ya Louvre i Paris. Mu 1911, Vincenzo Peruggia yayibye muri iyo nzu ndangamurage, hanyuma yongera kuboneka mu 1913. Ntiragurwa. Miliyoni ijana z'amadolari ni agaciro ka kera k'ubwishingizi ko mu 1962, si igiciro cy'isoko."
    ),
  },
  {
    slug: 'salvator-mundi',
    featured: false,
    category: 'world-masterpiece',
    title: { en: 'Salvator Mundi', rw: 'Salvator Mundi' },
    description: {
      en: 'A painting of Christ as the Saviour of the World, attributed to Leonardo da Vinci and dated around 1500. He raises one hand in blessing and holds a crystal orb in the other. The work passed through many hands and was long thought to be a copy. Its attribution is still debated by scholars.',
      rw: "Ni ishusho ya Kristo nk'Umukiza w'Isi, bavuga ko ari ya Leonardo da Vinci kandi yashushanyijwe ahagana mu 1500. Azamuye ukuboko kumwe amugisha, mu bundi afashe urubuto rw'ikirahuri gisa n'urubenga. Iyi shusho yanyuze mu maboko menshi kandi igihe kirekire yatekerezwaga ko ari kopi. Abahanga ntibemera rumwe ko ari ya Leonardo.",
    },
    medium: { en: 'Oil on walnut panel', rw: "Amavuta ku mbaho y'igiti cy'umuhoro (walnut)" },
    placeCreated: { en: 'Italy', rw: 'Ubutaliyani' },
    artist: {
      name: 'Leonardo da Vinci (attributed)',
      birthYear: 1452,
      deathYear: 1519,
      nationality: { en: 'Italian', rw: 'Umutaliyani' },
    },
    yearLabel: 'c. 1500',
    yearStart: 1500,
    yearEnd: 1500,
    dimensions: '',
    image: {
      src: '/images/artworks/salvator-mundi.jpg',
      thumb: '/images/artworks/salvator-mundi-thumb.jpg',
      width: 733,
      height: 958,
      credit: 'Attributed to Leonardo da Vinci, public domain, via Wikimedia Commons (white border cropped)',
      license: 'Public domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Salvator_mundi_L%C3%A9onard_de_Vinci.jpg',
      modified: true,
      cropped: true,
    },
    valuation: {
      amount: 450300000,
      currency: 'USD',
      year: 2017,
      priceType: 'auction',
      sourceNote: {
        en: "Sold at Christie's New York on 15 November 2017 for USD 450.3 million, including fees. It is the highest public auction price ever paid for a painting. Scholars still debate the attribution, and its current location has not been publicly confirmed.",
        rw: "Yaguzwe i Christie's New York ku wa 15 Ugushyingo 2017 ku madolari miliyoni 450.3, harimo n'amanjyaruguru y'ikiguzi. Ni igiciro gikomeye kurusha ibindi cyose cyigeze kwishyurwa mu cyamunara rusange ku ishusho. Abahanga baracyaganira kuva ari ya Leonardo, kandi aho iherereye ubu ntabwo bizwi ku ruhande rwa bose.",
      },
    },
    location: {
      institution: { en: 'Current location not publicly confirmed', rw: 'Aho iherereye ubu ntabwo bizwi ku ruhande rwa bose' },
      city: '',
      country: '',
    },
    provenance: [
      {
        yearLabel: 'c. 1500',
        sortYear: 1500,
        type: 'creation',
        title: { en: 'Painted around 1500', rw: 'Yashushanyijwe ahagana mu 1500' },
        description: {
          en: 'The panel is dated to around 1500 and attributed to Leonardo da Vinci.',
          rw: "Iyi mbaho ivugwa ko yashushanyijwe ahagana mu 1500, abahanga bakavuga ko ari ya Leonardo da Vinci.",
        },
      },
      {
        yearLabel: '17th century',
        sortYear: 1625,
        type: 'ownership',
        title: { en: 'Owned by Charles I of England', rw: 'Yari iya Charles I w’u Bwongereza' },
        description: {
          en: 'The painting was once owned by Charles I of England.',
          rw: 'Iyi shusho yigeze kuba iya Charles I w’u Bwongereza.',
        },
      },
      {
        yearLabel: '1958',
        sortYear: 1958,
        type: 'sale',
        title: { en: 'Sold for 45 pounds as a copy', rw: 'Yaguzwe amapawundi 45 nk’ikopi' },
        description: {
          en: 'It is sold at auction for 45 pounds, because it is then believed to be a copy.',
          rw: "Yaguzwe mu cyamunara ku mapawundi 45, kuko icyo gihe abantu batekerezaga ko ari ikopi.",
        },
      },
      {
        yearLabel: '2005',
        sortYear: 2005,
        type: 'sale',
        title: { en: 'Bought by a dealer consortium', rw: 'Yaguzwe n’itsinda ry’abacuruzi' },
        description: {
          en: 'A consortium of art dealers buys it for under USD 10,000. The painting is then restored.',
          rw: "Itsinda ry'abacuruzi b'ubugeni riyigura ku madolari atageze ku 10,000. Nyuma y'aho iyi shusho isanwa.",
        },
      },
      {
        yearLabel: '2011',
        sortYear: 2011,
        type: 'exhibition',
        title: { en: 'Shown at the National Gallery', rw: 'Yerekanwe mu nzu ndangamurage y’igihugu' },
        description: {
          en: "The restored painting is included in the National Gallery's 2011 Leonardo exhibition in London.",
          rw: 'Iyi shusho yasanwe yashyizwe mu imurikagurisha rya Leonardo ryabereye mu nzu ndangamurage y’igihugu i Londres mu 2011.',
        },
      },
      {
        yearLabel: '2017',
        sortYear: 2017,
        type: 'sale',
        title: { en: "Sold at Christie's New York", rw: 'Yaguzwe i Christie’s New York' },
        description: {
          en: 'It sells for USD 450.3 million, including fees, on 15 November 2017. This is the highest public auction price ever paid for a painting.',
          rw: "Yaguzwe ku madolari miliyoni 450.3, harimo n'amanjyaruguru y'ikiguzi, ku wa 15 Ugushyingo 2017. Ni igiciro gikomeye kurusha ibindi cyose cyigeze kwishyurwa mu cyamunara rusange ku ishusho.",
        },
      },
      {
        yearLabel: 'Today',
        sortYear: 2026,
        type: 'event',
        title: { en: 'Location not publicly confirmed', rw: 'Aho iherereye ntabwo bizwi' },
        description: {
          en: 'The current location of the painting has not been publicly confirmed, and the attribution remains debated.',
          rw: "Aho iyi shusho iherereye ubu ntabwo bizwi ku ruhande rwa bose, kandi abahanga baracyaganira kuva ari ya Leonardo.",
        },
      },
    ],
    hotspots: [
      {
        id: 'blessing-hand',
        x: 62,
        y: 38,
        title: { en: 'The blessing hand', rw: 'Ukuboko kumugisha' },
        description: {
          en: 'Two fingers are raised in a gesture of blessing. The hand is one of the parts most often discussed when scholars study the painting.',
          rw: "Amagara abiri azamuwe mu kimenyetso cyo kumugisha. Ukuboko ni kimwe mu bice abahanga bakunze kuganiraho iyo basuzuma iyi shusho.",
        },
      },
      {
        id: 'orb',
        x: 38,
        y: 62,
        title: { en: 'The crystal orb', rw: 'Urubuto rw’ikirahuri' },
        description: {
          en: 'Christ holds a clear orb that stands for the world. Its glass is painted with small points of light.',
          rw: "Kristo afashe urubuto rw'ikirahuri rugaragaza isi. Ikirahuri cyarwo gishushanyijwe n'utubone duto tw'urumuri.",
        },
      },
      {
        id: 'face',
        x: 50,
        y: 22,
        title: { en: 'The face', rw: 'Umuhamo' },
        description: {
          en: 'The face is calm and looks straight out. The soft shading around the eyes and cheeks is close to the style of Leonardo.',
          rw: "Umuhamo utuje kandi ureba imbere. Uburyo bw'igicucu cyoroshye ku maso no ku matama busa n'ubwa Leonardo.",
        },
      },
      {
        id: 'curls',
        x: 46,
        y: 14,
        title: { en: 'The curls', rw: 'Imisatsi igazingira' },
        description: {
          en: 'Long curls fall on both shoulders. They are painted with fine, looping strokes that catch the light.',
          rw: "Imisatsi miremire igazingira ku bitugu byombi. Yashushanyijwe n'imirongo yoroshye izenguruka ifata urumuri.",
        },
      },
    ],
    audio: audio(
      'salvator-mundi',
      'This is Salvator Mundi, a painting of Christ as the Saviour of the World, attributed to Leonardo da Vinci and dated around 1500. It was once owned by Charles I of England. In 1958 it sold for 45 pounds because it was thought to be a copy. A group of dealers bought it in 2005 for under ten thousand dollars and had it restored. It was shown in the National Gallery Leonardo exhibition in 2011. On 15 November 2017 it sold at Christies in New York for 450.3 million dollars, including fees, the highest public auction price ever. Scholars still debate the attribution, and its current location has not been publicly confirmed.',
      "Iyi ni Salvator Mundi, ishusho ya Kristo nk'Umukiza w'Isi, bavuga ko ari ya Leonardo da Vinci, yashushanyijwe ahagana mu 1500. Yigeze kuba iya Charles I w'u Bwongereza. Mu 1958 yaguzwe ku mapawundi 45 kuko batekerezaga ko ari ikopi. Mu 2005 itsinda ry'abacuruzi b'ubugeni ryayigura ku madolari atageze ku 10,000, hanyuma irazanwa. Yerekanwe mu imurikagurisha rya Leonardo mu nzu ndangamurage y'igihugu mu 2011. Ku wa 15 Ugushyingo 2017 yaguzwe i Christie's i New York ku madolari miliyoni 450.3, harimo amafaranga y'ikiguzi, igiciro gikomeye kurusha ibindi mu cyamunara rusange. Abahanga baracyaganira kuva ari ya Leonardo, kandi aho iherereye ubu ntabwo bizwi ku ruhande rwa bose."
    ),
  },
  {
    slug: 'the-starry-night',
    featured: true,
    category: 'world-masterpiece',
    title: { en: 'The Starry Night', rw: 'Ijoro Ryuzuye Inyenyeri' },
    description: {
      en: 'Vincent van Gogh painted this night scene in June 1889 from the window of his room at the Saint-Paul-de-Mausole asylum in Saint-Rémy-de-Provence. A cypress tree rises in the foreground under a sky of rolling light. It has been held at MoMA in New York since 1941 and is not for sale.',
      rw: "Vincent van Gogh yashushanyije iyi joro mu Giyerarufi (June) 1889, areba mu idirishya ry'icyumba cye mu kigo nderabuzima cya Saint-Paul-de-Mausole i Saint-Rémy-de-Provence. Imbere hari igiti cy'umuberoshi (cypress) kizamuka munsi y'ikirere kizenguruka urumuri. Iyi shusho ibungwa muri MoMA i New York kuva mu 1941, kandi ntiragurwa.",
    },
    medium: { en: 'Oil on canvas', rw: 'Amavuta ku gitambaro (canvas)' },
    placeCreated: { en: 'Saint-Rémy-de-Provence, France', rw: 'Saint-Rémy-de-Provence, Bufaransa' },
    artist: {
      name: 'Vincent van Gogh',
      birthYear: 1853,
      deathYear: 1890,
      nationality: { en: 'Dutch', rw: 'Umuholandi' },
    },
    yearLabel: 'June 1889',
    yearStart: 1889,
    yearEnd: 1889,
    dimensions: '73.7 x 92.1 cm',
    image: {
      src: '/images/artworks/the-starry-night.jpg',
      thumb: '/images/artworks/the-starry-night-thumb.jpg',
      deepZoom: '/tiles/the-starry-night.dzi',
      responsive: [
        { width: 640, src: '/images/artworks/the-starry-night-640.jpg' },
        { width: 960, src: '/images/artworks/the-starry-night-960.jpg' },
        { width: 1280, src: '/images/artworks/the-starry-night-1280.jpg' },
        { width: 1920, src: '/images/artworks/the-starry-night.jpg' },
      ],
      width: 1920,
      height: 1520,
      credit: 'Vincent van Gogh, public domain, via Wikimedia Commons (Google Art Project)',
      license: 'Public domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: {
        en: 'Not for sale. It is held by MoMA as part of the museum collection, so any figure for it is speculative.',
        rw: "Ntiragurwa. Ibungwa muri MoMA mu murongo w'iby'umuryango wose, bityo igiciro cyose cyavugwa ku cyerekeye kiba ikigereranyo gusa.",
      },
    },
    location: {
      institution: { en: 'Museum of Modern Art (MoMA)', rw: 'Inzu ndangamurage y’ubuhanzi bushya (MoMA)' },
      city: 'New York',
      country: 'United States',
    },
    provenance: [
      {
        yearLabel: 'June 1889',
        sortYear: 1889,
        type: 'creation',
        title: { en: 'Painted at Saint-Rémy', rw: 'Yashushanyijwe i Saint-Rémy' },
        description: {
          en: 'Van Gogh paints the work in June 1889 while staying at the Saint-Paul-de-Mausole asylum.',
          rw: "Van Gogh yashushanyije iyi shusho mu Giyerarufi (June) 1889, igihe yari mu kigo nderabuzima cya Saint-Paul-de-Mausole.",
        },
      },
      {
        yearLabel: 'June 1889',
        sortYear: 1889,
        type: 'event',
        title: { en: 'From his window', rw: 'Areebye mu idirishya' },
        description: {
          en: 'The view is painted from the window of his room. The sky at night, the hills and the village below come from what he saw there.',
          rw: "Aho yarebye hakozwe mu idirishya ry'icyumba cye. Ikirere nijoro, imisozi n'umudugudu uri hasi ni ibyo yabonaga aho hantu.",
        },
      },
      {
        yearLabel: '1941',
        sortYear: 1941,
        type: 'ownership',
        title: { en: 'Enters the MoMA collection', rw: 'Yinjiye mu bya MoMA' },
        description: {
          en: 'The painting becomes part of the collection of the Museum of Modern Art in New York.',
          rw: "Iyi shusho yinjiye mu by'umuryango w'inzu ndangamurage y'ubuhanzi bushya i New York.",
        },
      },
      {
        yearLabel: '1941',
        sortYear: 1941,
        type: 'exhibition',
        title: { en: 'On view in New York', rw: 'Iracyerekanwa i New York' },
        description: {
          en: 'It has been held and displayed at MoMA since 1941.',
          rw: 'Ibungwa kandi ikerekanwa muri MoMA kuva mu 1941.',
        },
      },
      {
        yearLabel: 'Today',
        sortYear: 2026,
        type: 'event',
        title: { en: 'Not for sale', rw: 'Ntiragurwa' },
        description: {
          en: 'The Starry Night is not for sale. Any auction figure you hear for it is speculative.',
          rw: "Ijoro Ryuzuye Inyenyeri ntiragurwa. Igiciro cyose wumva ku cyerekeye mu cyamunara ni ikigereranyo gusa.",
        },
      },
      {
        yearLabel: 'Today',
        sortYear: 2026,
        type: 'exhibition',
        title: { en: 'MoMA, New York', rw: 'MoMA, New York' },
        description: {
          en: 'The work is held at the Museum of Modern Art in New York.',
          rw: "Iyi shusho ibungwa mu nzu ndangamurage y'ubuhanzi bushya i New York.",
        },
      },
    ],
    hotspots: [
      {
        id: 'swirl',
        x: 46,
        y: 30,
        title: { en: 'The great swirl', rw: 'Umukingo munini w’ikirere' },
        description: {
          en: 'A wide band of light curls across the middle of the sky. Van Gogh paints it with short, thick strokes placed side by side.',
          rw: "Umurongo munini w'urumuri uzenguruka hagati y'ikirere. Van Gogh yawushushanyije n'imirongo migufi kandi miremire, ishyizwe ku ruhande.",
        },
      },
      {
        id: 'stars',
        x: 78,
        y: 20,
        title: { en: 'The stars', rw: 'Inyenyeri' },
        description: {
          en: 'Each star sits inside a ring of light. The moon at the upper right glows with the same warm colour.',
          rw: "Buri nyenyeri iri mu ruziga rw'urumuri. Ukwezi kuri iburyo hejuru kurasira n'amabara asa n'ayo.",
        },
      },
      {
        id: 'cypress',
        x: 26,
        y: 68,
        title: { en: 'The cypress', rw: 'Igiti cy’umuberoshi' },
        description: {
          en: 'A tall dark cypress stands in front of the village. It reaches from the bottom of the canvas almost to the top.',
          rw: "Igiti kirekire kijimye cy'umuberoshi kihagaze imbere y'umudugudu. Kiva munsi y'igitambaro kigera hafi hejuru.",
        },
      },
      {
        id: 'village',
        x: 58,
        y: 78,
        title: { en: 'The village', rw: 'Umudugudu' },
        description: {
          en: 'Small houses with lit windows lie below the hills. The church spire rises above the roofs.',
          rw: "Utuzu duto dufite amadirishya yaka turi munsi y'imisozi. Umunara w'itorero uzamuka hejuru y'ibisenge.",
        },
      },
    ],
    audio: audio(
      'the-starry-night',
      'This is The Starry Night by Vincent van Gogh. He painted it in June 1889 from the window of his room at the Saint-Paul-de-Mausole asylum in Saint-Remy-de-Provence. Look at the great swirl of light in the sky, the stars in their rings of light, and the dark cypress tree in front of the village. The painting has been at the Museum of Modern Art in New York since 1941. It is not for sale, so any price you hear for it is a guess.',
      "Iyi ni Ijoro Ryuzuye Inyenyeri ya Vincent van Gogh. Yayishushanyije mu Giyerarufi (June) 1889, areba mu idirishya ry'icyumba cye mu kigo nderabuzima cya Saint-Paul-de-Mausole i Saint-Rémy-de-Provence. Reba umukingo munini w'urumuri mu kirere, inyenyeri ziri mu tuziga tw'urumuri, n'igiti cy'umuberoshi kijimye imbere y'umudugudu. Iyi shusho ibungwa mu nzu ndangamurage y'ubuhanzi bushya i New York kuva mu 1941. Ntiragurwa, bityo igiciro cyose wumva ku cyerekeye ni ikigereranyo gusa."
    ),
  },
  {
    slug: 'imigongo',
    featured: true,
    category: 'rwandan-heritage',
    title: { en: 'Imigongo', rw: 'Imigongo' },
    description: {
      en: 'Imigongo is a traditional Rwandan art form from the Gisaka region, today Kirehe District in the Eastern Province. Artists build geometric relief patterns from cow dung and paint them with natural pigments, traditionally black, white and red or ochre. Tradition links the art to Prince Kakira of Gisaka. Women\'s cooperatives keep the craft alive today.',
      rw: "Imigongo ni ubuhanzi gakondo bw'u Rwanda bukomoka mu karere ka Gisaka, ubu ni Akarere ka Kirehe mu Ntara y'Iburasirazuba. Abahanzi bakora imigongo bakoresha amahenge y'inka bagakora imiterere y'imigongo, hanyuma bagashyiraho amarangi asanzwe: umukara, umweru n'umutuku cyangwa umuhondo w'ubutaka. Umuco uvuga ko imigongo yaturutse kwa Prince Kakira wa Gisaka. Amakoperative y'abagore aracyakomeza ubu buhanzi kugeza ubu.",
    },
    medium: {
      en: 'Cow dung relief on panel with natural pigments',
      rw: "Amahenge y'inka ku mbaho, hamwe n'amarangi asanzwe",
    },
    placeCreated: { en: 'Gisaka, Rwanda', rw: 'Gisaka, u Rwanda' },
    artist: {
      name: 'Imigongo artisans of Gisaka (community art)',
      birthYear: null,
      deathYear: null,
      nationality: { en: 'Rwandan', rw: 'Abanyarwanda' },
    },
    yearLabel: 'Traditional, ongoing',
    yearStart: null,
    yearEnd: null,
    dimensions: 'Varies by panel',
    image: {
      src: '/images/artworks/imigongo.jpg',
      thumb: '/images/artworks/imigongo-thumb.jpg',
      width: 1920,
      height: 1156,
      credit: 'Ji-Elle, CC BY-SA 3.0, via Wikimedia Commons',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Imigongo_traditional_patterns_(1).jpg',
      modified: true,
    },
    valuation: {
      amount: null,
      currency: null,
      year: null,
      priceType: 'not-for-sale',
      sourceNote: {
        en: 'Cultural heritage, not a commodity. Not for sale. No market price is given for Imigongo.',
        rw: "Ni umurage ndangamuco, si ibicuruzwa. Ntigurwa. Nta giciro cy'isoko gitangwa ku migongo.",
      },
    },
    location: {
      institution: { en: "Imigongo women's cooperatives", rw: 'Amakoperative y’abagore akora imigongo' },
      city: 'Kirehe District',
      country: 'Rwanda',
    },
    provenance: [
      {
        yearLabel: 'Traditional',
        sortYear: 1700,
        type: 'creation',
        title: { en: 'Origins in Gisaka', rw: 'Inkomoko muri Gisaka' },
        description: {
          en: 'The art form comes from the Gisaka region, which is today Kirehe District in the Eastern Province of Rwanda.',
          rw: "Ubu buhanzi bukomoka mu karere ka Gisaka, aka kaba ari Akarere ka Kirehe mu Ntara y'Iburasirazuba y'u Rwanda.",
        },
      },
      {
        yearLabel: 'By tradition',
        sortYear: 1750,
        type: 'event',
        title: { en: 'Linked to Prince Kakira', rw: 'Buhuzwa na Prince Kakira' },
        description: {
          en: 'Tradition links Imigongo to Prince Kakira of Gisaka.',
          rw: 'Umuco uvuga ko imigongo zihuzwa na Prince Kakira wa Gisaka.',
        },
      },
      {
        yearLabel: 'Traditional technique',
        sortYear: 1800,
        type: 'event',
        title: { en: 'Cow dung and natural pigments', rw: 'Amahenge y’inka n’amarangi asanzwe' },
        description: {
          en: 'Artists shape geometric relief patterns from cow dung and colour them with natural pigments, traditionally black, white and red or ochre.',
          rw: "Abahanzi bakora imiterere y'imigongo ikozwe mu mahenge y'inka, hanyuma bagashyiraho amarangi asanzwe: umukara, umweru n'umutuku cyangwa umuhondo w'ubutaka.",
        },
      },
      {
        yearLabel: '20th century to today',
        sortYear: 1975,
        type: 'event',
        title: { en: 'Revived by women’s cooperatives', rw: 'Byazamuwe n’amakoperative y’abagore' },
        description: {
          en: "Women's cooperatives revived the craft and still sustain it today.",
          rw: "Amakoperative y'abagore yazamuye ubu buhanzi kandi aracyabukomeza kugeza ubu.",
        },
      },
      {
        yearLabel: 'Today',
        sortYear: 2026,
        type: 'ownership',
        title: { en: 'Kirehe District, Eastern Province', rw: 'Akarere ka Kirehe, Intara y’Iburasirazuba' },
        description: {
          en: 'The Gisaka region of the tradition is today Kirehe District in the Eastern Province of Rwanda.',
          rw: "Akarere ka Gisaka kavugwa mu muco ni Akarere ka Kirehe mu Ntara y'Iburasirazuba y'u Rwanda.",
        },
      },
    ],
    hotspots: [
      {
        id: 'geometric-pattern',
        x: 50,
        y: 45,
        title: { en: 'The geometric pattern', rw: 'Imiterere y’imigongo' },
        description: {
          en: 'The panel is built from repeated geometric shapes. Lines are pressed by hand, so they stay slightly uneven.',
          rw: "Iki gishushanyo gikozwe mu miterere y'imigongo isubirwamo. Imirongo ikandagirwa n'intoki, bityo ntisubira rumwe neza.",
        },
      },
      {
        id: 'relief',
        x: 30,
        y: 55,
        title: { en: 'Raised relief', rw: 'Uburebure bugaragara' },
        description: {
          en: 'The dung mixture is built up so the pattern stands above the surface. Light and shadow make the shapes easy to see.',
          rw: "Uruvange rw'amahenge rwubakwa ku buryo imiterere ihagaze hejuru y'ubuso. Urumuri n'igicucu bituma imiterere yoroha kubonwa.",
        },
      },
      {
        id: 'colors',
        x: 70,
        y: 35,
        title: { en: 'The colours', rw: 'Amarangi' },
        description: {
          en: 'Traditional Imigongo uses black, white and red or ochre pigments. Some newer works add more colours.',
          rw: "Imigongo gakondo zikoresha amarangi y'umukara, umweru n'umutuku cyangwa umuhondo w'ubutaka. Imigongo nshya zishobora kugira amarangi menshi.",
        },
      },
      {
        id: 'material',
        x: 50,
        y: 80,
        title: { en: 'The material', rw: 'Ibikoresho' },
        description: {
          en: 'The pattern is made from cow dung, a material found in every Rwandan village. This is why Imigongo is often called art from the home.',
          rw: "Imiterere ikozwe mu mahenge y'inka, ibintu biboneka mu mudugudu wose w'u Rwanda. Ni yo mpamvu imigongo zikunze kuvugwa nk'ubuhanzi bukomoka mu rugo.",
        },
      },
    ],
    audio: audio(
      'imigongo',
      'Imigongo is a traditional Rwandan art form from the Gisaka region, which is today Kirehe District in the Eastern Province. Artists build geometric relief patterns from cow dung and paint them with natural pigments, traditionally black, white and red or ochre. Tradition links the art to Prince Kakira of Gisaka. Women cooperatives revived the craft and keep it alive today. Imigongo is cultural heritage, not a commodity, so this museum gives it no market price.',
      "Imigongo ni ubuhanzi gakondo bw'u Rwanda bukomoka mu karere ka Gisaka, ubu ni Akarere ka Kirehe mu Ntara y'Iburasirazuba. Abahanzi bakora imiterere y'imigongo ikozwe mu mahenge y'inka, hanyuma bagashyiraho amarangi asanzwe: umukara, umweru n'umutuku cyangwa umuhondo w'ubutaka. Umuco uvuga ko imigongo zihuzwa na Prince Kakira wa Gisaka. Amakoperative y'abagore yazamuye ubu buhanzi kandi aracyabukomeza kugeza ubu. Imigongo ni umurage ndangamuco, si ibicuruzwa, bityo iyi nzu ndangamurage nta giciro cy'isoko iyiha."
    ),
  },
  ...require('./seedPhase6'),
];

function checkArtwork(artwork) {
  const problems = [];
  const needsReview = Boolean(artwork.needsReview);
  const dataOnly = Boolean(artwork.dataOnly);

  // Records under review have no image yet, so they may have no hotspots or
  // provenance. Data-only records have no image for the same reason.
  if (!needsReview && !dataOnly && (artwork.hotspots.length < 3 || artwork.hotspots.length > 5)) {
    problems.push(`hotspots must be 3-5 (found ${artwork.hotspots.length})`);
  }

  if (!needsReview && (artwork.provenance.length < 5 || artwork.provenance.length > 7)) {
    problems.push(`provenance must be 5-7 (found ${artwork.provenance.length})`);
  }

  const bilingualFields = [
    artwork.title,
    artwork.description,
    artwork.medium,
    artwork.placeCreated,
    artwork.artist.nationality,
    artwork.valuation.sourceNote,
    artwork.location.institution,
    ...artwork.hotspots.flatMap((pin) => [pin.title, pin.description]),
    ...artwork.provenance.flatMap((event) => [event.title, event.description]),
  ];

  bilingualFields.forEach((field, index) => {
    if (!field || !field.en || !field.rw) {
      problems.push(`bilingual field #${index} is missing an en or rw value`);
    }
  });

  const valuation = artwork.valuation || {};

  if (valuation.amount === 0) {
    problems.push('valuation.amount must be null, not 0, when there is no market price');
  }

  if (valuation.priceType === 'not-for-sale' && valuation.amount !== null && valuation.amount !== undefined) {
    problems.push('a not-for-sale work must have a null valuation amount');
  }

  if (valuation.amount !== null && valuation.amount !== undefined && !valuation.currency) {
    problems.push('a priced work must have a currency');
  }

  if (!needsReview && !artwork.image.src && !dataOnly) {
    problems.push('an image work must have an image source');
  }

  if (artwork.image.src && artwork.image.credit && !artwork.image.licenseUrl) {
    problems.push('an image needs a licenseUrl link');
  }

  if (artwork.image.cropped && !artwork.image.modified) {
    problems.push('a cropped image must be marked as modified');
  }

  if (problems.length) {
    throw new Error(`Seed data for "${artwork.slug}" is invalid: ${problems.join('; ')}`);
  }
}

async function seed() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log(`[seed] connected to ${mongoose.connection.name}`);

  artworks.forEach(checkArtwork);

  const slugs = artworks.map((artwork) => artwork.slug);

  // Rebuild indexes so the text index exists before the API serves searches.
  await Artwork.syncIndexes();

  const stale = await Artwork.deleteMany({ slug: { $nin: slugs } });
  if (stale.deletedCount > 0) {
    console.log(`[seed] removed ${stale.deletedCount} artwork(s) no longer in the seed list`);
  }

  let upserted = 0;
  let updated = 0;
  for (const artwork of artworks) {
    const result = await Artwork.updateOne(
      { slug: artwork.slug },
      { $set: artwork },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    if (result.upsertedCount > 0) upserted += 1;
    else updated += 1;
  }

  const inserted = await Artwork.find({ slug: { $in: slugs } }).sort({ _id: 1 }).lean();
  console.log(`[seed] upserted ${upserted} new and updated ${updated} existing artwork(s)`);

  console.log('\n[seed] summary');
  console.log('------------------------------------------------------------');

  inserted.forEach((artwork) => {
    const amount =
      artwork.valuation.amount === null
        ? 'no market price (null)'
        : `${artwork.valuation.currency} ${artwork.valuation.amount.toLocaleString('en-US')}`;

    console.log(
      `  ${artwork.slug.padEnd(32)} ${artwork.category.padEnd(18)} ` +
        `${artwork.hotspots.length} hotspots, ${artwork.provenance.length} events, ` +
        `${artwork.valuation.priceType}, ${amount}`
    );
  });

  console.log('------------------------------------------------------------');
  console.log(`[seed] collection has ${inserted.length} artworks`);

  await mongoose.connection.close();
  console.log('[seed] done');
}

if (require.main === module) {
  seed().catch(async (error) => {
    console.error('[seed] failed:', error.message);
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  });
}

module.exports = { artworks, checkArtwork, seed };
