'use strict';

const mongoose = require('mongoose');

const { Schema } = mongoose;

/**
 * Bilingual text. Every user-facing field in this API has an en and an rw version.
 */
const bilingualSchema = new Schema(
  {
    en: { type: String, default: '', trim: true },
    rw: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const bilingualRequiredSchema = new Schema(
  {
    en: { type: String, required: true, trim: true },
    rw: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const responsiveImageSchema = new Schema(
  {
    width: { type: Number, required: true },
    src: { type: String, required: true },
  },
  { _id: false }
);

const imageSchema = new Schema(
  {
    src: { type: String, default: '' },
    // Smaller copies of the same image for responsive srcset (phones load less).
    responsive: { type: [responsiveImageSchema], default: [] },
    thumb: { type: String, default: '' },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    // Author or photographer named in the Commons file metadata.
    author: { type: String, default: '' },
    credit: { type: String, default: '' },
    license: { type: String, default: '' },
    licenseUrl: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
    // True when the saved file is resized or cropped from the source file.
    // CC BY-SA images must say that they were modified.
    modified: { type: Boolean, default: false },
    // True when the saved file was cropped as well as resized.
    cropped: { type: Boolean, default: false },
    // Path to an OpenSeadragon tile descriptor (DZI) for deep zoom, if built.
    deepZoom: { type: String, default: '' },
  },
  { _id: false }
);

/**
 * Valuation.
 * amount is nullable on purpose: works that are not for sale have no market
 * price. A null amount must never be shown as $0.
 * priceType keeps auction results, reported private sales, historic insurance
 * figures and works that are not for sale separate.
 */
const valuationSchema = new Schema(
  {
    amount: { type: Number, default: null, min: 0 },
    currency: { type: String, default: null, trim: true, uppercase: true },
    year: { type: Number, default: null },
    priceType: {
      type: String,
      enum: ['auction', 'private-reported', 'insured', 'not-for-sale'],
      required: true,
    },
    sourceNote: { type: bilingualSchema, default: () => ({}) },
  },
  { _id: false }
);

const locationSchema = new Schema(
  {
    institution: { type: bilingualSchema, default: () => ({}) },
    city: { type: String, default: '' },
    country: { type: String, default: '' },
  },
  { _id: false }
);

const provenanceSchema = new Schema(
  {
    yearLabel: { type: String, required: true },
    sortYear: { type: Number, required: true },
    type: {
      type: String,
      enum: ['creation', 'ownership', 'sale', 'event', 'exhibition'],
      required: true,
    },
    title: { type: bilingualRequiredSchema, required: true },
    description: { type: bilingualRequiredSchema, required: true },
  },
  { _id: false }
);

/**
 * Hotspot coordinates are percentages (0-100) of the image width and height.
 * The client positions pins with left/top in %, so they stay locked to the
 * painting at every zoom level.
 */
const hotspotSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    x: { type: Number, required: true, min: 0, max: 100 },
    y: { type: Number, required: true, min: 0, max: 100 },
    title: { type: bilingualRequiredSchema, required: true },
    description: { type: bilingualRequiredSchema, required: true },
  },
  { _id: false }
);

const audioTrackSchema = new Schema(
  {
    url: { type: String, default: '' },
    durationSec: { type: Number, default: null },
    transcript: { type: String, default: '' },
  },
  { _id: false }
);

const audioSchema = new Schema(
  {
    en: { type: audioTrackSchema, default: () => ({}) },
    rw: { type: audioTrackSchema, default: () => ({}) },
  },
  { _id: false }
);

const artistSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    birthYear: { type: Number, default: null },
    deathYear: { type: Number, default: null },
    // Artist's nationality, kept apart from where the work was made.
    nationality: { type: bilingualSchema, default: () => ({}) },
  },
  { _id: false }
);

const artworkSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    featured: { type: Boolean, default: false, index: true },
    category: {
      type: String,
      enum: ['world-masterpiece', 'rwandan-heritage'],
      required: true,
    },
    needsReview: { type: Boolean, default: false, index: true },
    dataOnly: { type: Boolean, default: false },
    title: { type: bilingualRequiredSchema, required: true },
    description: { type: bilingualRequiredSchema, required: true },
    medium: { type: bilingualSchema, default: () => ({}) },
    // Where the work was made (city and/or country), in both languages.
    placeCreated: { type: bilingualSchema, default: () => ({}) },
    artist: { type: artistSchema, required: true },
    yearLabel: { type: String, default: '' },
    yearStart: { type: Number, default: null },
    yearEnd: { type: Number, default: null },
    dimensions: { type: String, default: '' },
    image: { type: imageSchema, default: () => ({}) },
    valuation: { type: valuationSchema, required: true },
    location: { type: locationSchema, default: () => ({}) },
    provenance: { type: [provenanceSchema], default: [] },
    hotspots: { type: [hotspotSchema], default: [] },
    audio: { type: audioSchema, default: () => ({}) },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      // Keep the API output tidy: no Mongo internals.
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Full-text search across both languages, the artist, nationality and place.
artworkSchema.index(
  {
    'title.en': 'text',
    'title.rw': 'text',
    'artist.name': 'text',
    'artist.nationality.en': 'text',
    'artist.nationality.rw': 'text',
    'placeCreated.en': 'text',
    'placeCreated.rw': 'text',
  },
  {
    name: 'artwork_text',
    weights: {
      'title.en': 10,
      'title.rw': 10,
      'artist.name': 5,
      'artist.nationality.en': 3,
      'artist.nationality.rw': 3,
      'placeCreated.en': 2,
      'placeCreated.rw': 2,
    },
  }
);

// Gallery filters and the "highest valuation" view use these.
artworkSchema.index({ category: 1 });
artworkSchema.index({ 'valuation.amount': -1 });

const Artwork = mongoose.model('Artwork', artworkSchema);

module.exports = Artwork;
