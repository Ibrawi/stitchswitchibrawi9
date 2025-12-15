
import { GoogleGenAI, Type } from "@google/genai";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// --- SETUP ENV ---
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_ENV_PATH = path.join(__dirname, '..', '.env.local');
const ENV_PATH = path.join(__dirname, '..', '.env');

if (fs.existsSync(LOCAL_ENV_PATH)) {
  dotenv.config({ path: LOCAL_ENV_PATH });
} else {
  dotenv.config({ path: ENV_PATH });
}

// --- DATA PATHS ---
const DATA_DIR = path.join(__dirname, '..', 'data');
const PUBLIC_CONTENT_DIR = path.join(__dirname, '..', 'public', 'content');
const TS_FILE = path.join(DATA_DIR, 'generatedContent.ts');

// Ensure directories exist
if (!fs.existsSync(PUBLIC_CONTENT_DIR)) {
  fs.mkdirSync(PUBLIC_CONTENT_DIR, { recursive: true });
}

// --- DATA DEFINITIONS ---
const formatSpecs = {
  // Raster Images
  jpg: { name: "JPEG Image", type: "Raster Image", machineBrand: "None (Source)" },
  png: { name: "PNG Image", type: "Raster Image", machineBrand: "None (Source)" },
  bmp: { name: "Bitmap Image", type: "Raster Image", machineBrand: "Legacy Industrial" },
  // Vectors
  svg: { name: "Scalable Vector Graphics", type: "Vector", machineBrand: "Web/Design Standard" },
  dxf: { name: "Drawing Exchange Format", type: "Vector", machineBrand: "Laser/CNC/Quilting" },
  ai: { name: "Adobe Illustrator", type: "Vector", machineBrand: "Design Standard" },
  eps: { name: "Encapsulated PostScript", type: "Vector", machineBrand: "Print/Cutters" },
  pdf: { name: "Portable Document Format", type: "Vector/Raster", machineBrand: "Document Standard" },
  cdr: { name: "CorelDRAW Image", type: "Vector", machineBrand: "Design Standard" },
  plt: { name: "HPGL Plotter File", type: "Vector", machineBrand: "Plotters/Cutters" },
  // Industrial Formats
  dst: { name: "Tajima DST", type: "Industrial Stitch", machineBrand: "Tajima (Universal)" },
  exp: { name: "Melco EXP", type: "Industrial Stitch", machineBrand: "Melco / Bernina" },
  cnd: { name: "Melco Condensed", type: "Industrial Object", machineBrand: "Melco" },
  z00: { name: "ZSK Z00", type: "Industrial Stitch", machineBrand: "ZSK" },
  t01: { name: "Wilcom / Barudan T01", type: "Industrial Tape", machineBrand: "Barudan/Tajima" },
  u01: { name: "Barudan U01", type: "Industrial Stitch", machineBrand: "Barudan" },
  dat: { name: "Barudan DAT", type: "Industrial Stitch", machineBrand: "Barudan" },
  dsb: { name: "Tajima DSB", type: "Industrial Stitch", machineBrand: "Tajima" },
  tap: { name: "Happy TAP", type: "Industrial Stitch", machineBrand: "HappyJapan" },
  inb: { name: "Inbro INB", type: "Industrial Stitch", machineBrand: "Inbro" },
  "10o": { name: "Toyota 10O", type: "Industrial Stitch", machineBrand: "Toyota" },
  // Home Formats
  pes: { name: "Brother PES", type: "Home Stitch", machineBrand: "Brother / Baby Lock" },
  pec: { name: "Brother PEC", type: "Home Stitch", machineBrand: "Brother" },
  phc: { name: "Brother PHC", type: "Home Stitch", machineBrand: "Brother" },
  jef: { name: "Janome JEF", type: "Home Stitch", machineBrand: "Janome / Elna" },
  "jef-plus": { name: "Janome JEF+", type: "Home Object", machineBrand: "Janome" },
  sew: { name: "Janome SEW", type: "Home Stitch", machineBrand: "Janome (Legacy)" },
  vp3: { name: "Husqvarna Viking VP3", type: "Home Stitch", machineBrand: "Husqvarna / Pfaff" },
  vip: { name: "Pfaff VIP", type: "Home Stitch", machineBrand: "Pfaff / Husqvarna" },
  shv: { name: "Viking SHV", type: "Home Stitch", machineBrand: "Husqvarna Viking" },
  hus: { name: "Husqvarna HUS", type: "Home Stitch", machineBrand: "Husqvarna Viking" },
  pcd: { name: "Pfaff PCD", type: "Home Stitch", machineBrand: "Pfaff" },
  pcm: { name: "Pfaff PCM", type: "Home Stitch", machineBrand: "Pfaff" },
  pcs: { name: "Pfaff PCS", type: "Home Stitch", machineBrand: "Pfaff" },
  xxx: { name: "Singer XXX", type: "Home Stitch", machineBrand: "Singer" },
  csd: { name: "Singer/Poem CSD", type: "Home Stitch", machineBrand: "Singer / Poem" },
  emd: { name: "Elna EMD", type: "Home Stitch", machineBrand: "Elna" },
  art: { name: "Bernina ART", type: "Home Object", machineBrand: "Bernina" },
  // Other/Quilting
  emb: { name: "Wilcom EMB", type: "Object Source", machineBrand: "Wilcom Software" },
  stx: { name: "DataStitch STX", type: "Industrial", machineBrand: "DataStitch" },
  hqf: { name: "HandiQuilter HQF", type: "Quilting", machineBrand: "HandiQuilter" },
  iqp: { name: "IntelliQuilter IQP", type: "Quilting", machineBrand: "IntelliQuilter" },
  qcc: { name: "QuiltCad QCC", type: "Quilting", machineBrand: "QuiltCad" },
  // Data
  csv: { name: "CSV Data", type: "Data", machineBrand: "Analysis" },
  txt: { name: "Text Coordinates", type: "Data", machineBrand: "Analysis" }
};

// --- MIGRATION & LOADING LOGIC ---

function loadAndMigrateContent() {
  if (!fs.existsSync(TS_FILE)) return {};
  
  console.log('📖 Reading existing data file...');
  const fileContent = fs.readFileSync(TS_FILE, 'utf-8');
  
  // Extract JSON object from TS export
  // Matches: export const generatedContent... = { ... };
  const match = fileContent.match(/export const generatedContent\s*[:\s\w<>,]*=\s*(\{[\s\S]*\});?/);
  
  if (!match) {
    console.log('⚠️ Could not parse existing TS file structure. Starting fresh.');
    return {};
  }

  let fullData = {};
  try {
    // Attempt to parse the JSON object string
    fullData = JSON.parse(match[1]);
  } catch (e) {
    console.error("⚠️ Failed to parse existing data as JSON. If you have a valid massive file, ensure it uses standard JSON syntax.");
    return {};
  }

  const lightweightIndex = {};
  let migrationCount = 0;

  console.log(`📦 Analyzing ${Object.keys(fullData).length} entries for migration...`);

  for (const [slug, data] of Object.entries(fullData)) {
    // 1. Check if this entry is "Heavy" (has contentHtml)
    if (data.contentHtml) {
      // Save Heavy Content to Public JSON
      const jsonPath = path.join(PUBLIC_CONTENT_DIR, `${slug}.json`);
      fs.writeFileSync(jsonPath, JSON.stringify({
        contentHtml: data.contentHtml,
        structuredData: data.structuredData
      }, null, 2));
      migrationCount++;
    }

    // 2. Always Build Lightweight Index (Title/Meta)
    lightweightIndex[slug] = {
      title: data.title,
      metaDesc: data.metaDesc
    };
  }

  if (migrationCount > 0) {
    console.log(`✅ Migrated ${migrationCount} pages to static JSON files in /public/content/`);
    
    // 3. Overwrite generatedContent.ts with the lightweight index
    const indexContent = `
// This file is auto-generated.
// RICH CONTENT is now located in /public/content/{slug}.json
// This file only contains metadata for routing and SEO heads.

import { GeneratedContentMetadata } from '../types';

export const generatedContent: Record<string, GeneratedContentMetadata> = ${JSON.stringify(lightweightIndex, null, 2)};
`;
    fs.writeFileSync(TS_FILE, indexContent);
    console.log('⚡ Updated generatedContent.ts to lightweight index mode.');
  } else {
    console.log('ℹ️ No heavy content found to migrate (or file is already lightweight).');
  }

  return lightweightIndex;
}

// --- GENERATORS ---

async function generateConversionPage(sourceSlug, targetSlug, specs) {
  const source = specs[sourceSlug];
  const target = specs[targetSlug];
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-2.5-flash';

  const isTargetStitch = target.type.includes('Stitch') || target.type.includes('Industrial') || target.type.includes('Home');
  let stepSectionTitle = isTargetStitch && target.machineBrand !== "None (Source)" 
    ? `Step-by-Step Guide for ${target.machineBrand} Compatibility`
    : `Step-by-Step Guide: Preparing the ${target.name} for Optimal Use`;

  const prompt = `
    You are a Senior Embroidery Engineer. Generate unique, technical content for **${source.name} (${sourceSlug}) to ${target.name} (${targetSlug})**.
    Target Context: ${target.machineBrand}.
    Conflict: Source ${source.type} vs Target ${target.type}.
    
    Output JSON:
    {
      "title": "Optimized Page Title (Max 60 chars)",
      "metaDesc": "Meta Description (Max 160 chars)",
      "contentHtml": "HTML body string (h2, p, table, div, ol, li). Do NOT include h1.",
      "structuredData": "JSON-LD string (WebApplication or HowTo)"
    }
    
    HTML Rules:
    - Section 1: H2 "Technical Breakdown: ${sourceSlug.toUpperCase()} vs ${targetSlug.toUpperCase()}" + content + table.
    - Section 2: H2 "CRITICAL CONVERSION WARNING: [Specific Title]" + div.bg-red-50 containing warning.
    - Section 3: H2 "${stepSectionTitle}" + ol step-by-step.
    - Section 4: H2 "Frequently Asked Questions" + div containing 3 Q&A pairs.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          metaDesc: { type: Type.STRING },
          contentHtml: { type: Type.STRING },
          structuredData: { type: Type.STRING }
        },
        required: ["title", "metaDesc", "contentHtml", "structuredData"]
      }
    }
  });

  return JSON.parse(response.text);
}

async function main() {
  console.log('🚀 AI Content Engine Starting...');
  
  // 1. MIGRATION & LOAD
  // This reads the existing TS file. If it has heavy content, it splits it out.
  // It returns the lightweight index.
  const indexData = loadAndMigrateContent(); 
  
  if (!process.env.API_KEY) {
    console.log('⚠️ API_KEY not found. Skipping generation of new pages (Migration only).');
    return;
  }

  // 2. IDENTIFY MISSING PAGES
  // We check public/content/ for JSONs to know what is missing.
  let queue = [];
  const keys = Object.keys(formatSpecs);
  
  keys.forEach(source => {
    keys.forEach(target => {
      if (source !== target) {
        const slug = `${source}-to-${target}`;
        if (!fs.existsSync(path.join(PUBLIC_CONTENT_DIR, `${slug}.json`))) {
          queue.push({ type: 'route', slug, source, target });
        }
      }
    });
  });

  // queue = queue.slice(0, 5); // Uncomment to limit batch size

  console.log(`📊 Missing pages to generate: ${queue.length}`);

  // 3. GENERATE BATCH
  for (const task of queue) {
    console.log(`Generating: ${task.slug}`);
    try {
      let data;
      if (task.type === 'route') {
        data = await generateConversionPage(task.source, task.target, formatSpecs);
      }
      
      // Save Rich Content to JSON
      fs.writeFileSync(path.join(PUBLIC_CONTENT_DIR, `${task.slug}.json`), JSON.stringify({
        contentHtml: data.contentHtml,
        structuredData: data.structuredData
      }, null, 2));

      // Update Index in Memory
      indexData[task.slug] = { title: data.title, metaDesc: data.metaDesc };
      
      // Update Index File (Atomic update)
      const fileContent = `
// This file is auto-generated.
// RICH CONTENT is now located in /public/content/{slug}.json
// This file only contains metadata for routing and SEO heads.

import { GeneratedContentMetadata } from '../types';

export const generatedContent: Record<string, GeneratedContentMetadata> = ${JSON.stringify(indexData, null, 2)};
`;
      fs.writeFileSync(TS_FILE, fileContent);
      
      await new Promise(r => setTimeout(r, 2000)); // Rate limit
    } catch (e) {
      console.error(`Error generating ${task.slug}:`, e.message);
    }
  }
  
  console.log('✅ Done.');
}

main();
