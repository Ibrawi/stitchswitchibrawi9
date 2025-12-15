
export interface EmbroideryFormat {
  slug: string;
  name: string;
  description: string;
  extensions: string[];
  compatibleMachines: string[];
  pros: string[];
  cons: string[];
  category: 'vector' | 'image' | 'industrial' | 'home' | 'quilting' | 'other';
}

export interface EmbroideryMachine {
  brand: string;
  description: string;
  primaryFormat: string;
  supportedFormats: string[];
  history: string;
  quirks: string;
}

// Lightweight Metadata for Routing & SEO Heads (Fast Load)
export interface GeneratedContentMetadata {
  title: string;
  metaDesc: string;
}

// Heavy Content for Dynamic Fetching (Lazy Load)
export interface GeneratedRichContent {
  contentHtml: string;
  structuredData: string;
}

export interface ConversionRoute {
  from: string;
  to: string;
  slug: string;
  title: string;
  metaDescription: string;
  h1: string;
  // Semantic Enrichment Fields
  guideTitle: string;
  guideContent: string[];
  machineContext?: string;
  // Flag to tell UI to fetch rich content
  hasRichContent?: boolean; 
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  content: string; // HTML content
  tags: string[];
  publishedDate: string;
  author: string;
  coverImage?: string; // Optional emoji or color code placeholder
  imageAlt?: string; // Descriptive alt text for accessibility
}
