
import { formats } from '../data/formats';
import { machines } from '../data/machines';
import { allConversionRoutes } from './conversionGenerator';
import { EmbroideryFormat, EmbroideryMachine, ConversionRoute } from '../types';

export const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')  // Remove all non-word chars
    .replace(/--+/g, '-')     // Replace multiple - with single -
    .replace(/^-+/, '')       // Trim - from start of text
    .replace(/-+$/, '');      // Trim - from end of text
};

// Data Retrieval Helpers
export const getFormatBySlug = (slug: string): EmbroideryFormat | undefined => {
  return formats.find(f => f.slug === slug);
};

export const getMachineByBrand = (slug: string): EmbroideryMachine | undefined => {
  // Compare the slugified brand from data with the incoming slug from URL
  return machines.find(m => slugify(m.brand) === slug);
};

export const getConversionBySlug = (slug: string): ConversionRoute | undefined => {
  return allConversionRoutes.find(r => r.slug === slug);
};
