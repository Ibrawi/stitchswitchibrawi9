
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// --- DATA SIMULATION ---
// We duplicate the minimal data needed here to avoid complex Typescript imports in a Node script.
const formats = [
  'jpg', 'png', 'bmp', 'svg', 'dxf', 'ai', 'eps', 'pdf', 'cdr', 'plt',
  'dst', 'exp', 'cnd', 'z00', 't01', 'u01', 'dat', 'dsb', 'tap', 'inb', '10o',
  'pes', 'pec', 'phc', 'jef', 'jef-plus', 'sew', 'vp3', 'vip', 'shv', 'hus', 'pcd', 'pcm', 'pcs', 'xxx', 'csd', 'emd', 'art',
  'emb', 'stx', 'hqf', 'iqp', 'qcc', 'csv', 'txt'
];

const machines = [
  'Brother', 'Janome', 'Bernina', 'Baby Lock', 'Husqvarna Viking', 'Singer', 
  'Pfaff', 'Elna', 'Tajima', 'Barudan', 'Melco', 'ZSK', 'SWF', 'Happy', 'Toyota'
];

// Enhanced articles data with images for Image SEO
const articles = [
  { slug: "best-free-embroidery-digitizing-software-2025", image: "https://images.unsplash.com/photo-1620799140408-ed5341cd2431?auto=format&fit=crop&q=80&w=1000", title: "Best Free Embroidery Software" },
  { slug: "comprehensive-guide-embroidery-stabilizers", image: "https://images.unsplash.com/photo-1617329759328-93669fa4932e?auto=format&fit=crop&q=80&w=1000", title: "Embroidery Stabilizers Guide" },
  { slug: "fix-embroidery-thread-breaks-tension", image: "https://images.unsplash.com/photo-1599694467069-16f561d332df?auto=format&fit=crop&q=80&w=1000", title: "Fix Thread Breaks" },
  { slug: "3d-puff-embroidery-tutorial", image: "https://images.unsplash.com/photo-1575443274268-2c91629dcae9?auto=format&fit=crop&q=80&w=1000", title: "3D Puff Embroidery Tutorial" },
  { slug: "embroidery-file-formats-explained-dst-pes-jef", image: "https://images.unsplash.com/photo-1632269324677-2f779776d0ce?auto=format&fit=crop&q=80&w=1000", title: "File Formats Explained" },
  { slug: "how-to-hoop-difficult-items", image: "https://images.unsplash.com/photo-1528695028087-73d722db3cb3?auto=format&fit=crop&q=80&w=1000", title: "Hooping Guide" },
  { slug: "convert-jpg-logo-to-embroidery", image: "https://images.unsplash.com/photo-1626544827763-d516dce335ca?auto=format&fit=crop&q=80&w=1000", title: "Convert JPG to Embroidery" },
  { slug: "starting-embroidery-business-cost", image: "https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?auto=format&fit=crop&q=80&w=1000", title: "Embroidery Business Cost" },
  { slug: "best-embroidery-fonts-bx", image: "https://images.unsplash.com/photo-1560472355-536de3962603?auto=format&fit=crop&q=80&w=1000", title: "BX Fonts Guide" },
  { slug: "machine-maintenance-checklist", image: "https://images.unsplash.com/photo-1605218427306-022065d57a9f?auto=format&fit=crop&q=80&w=1000", title: "Machine Maintenance" },
  { slug: "embroidery-on-towels-guide", image: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&q=80&w=1000", title: "Embroidery on Towels" },
  { slug: "choosing-thread-rayon-vs-polyester", image: "https://images.unsplash.com/photo-1520960858461-ac6788db3404?auto=format&fit=crop&q=80&w=1000", title: "Thread Choice Guide" },
  { slug: "troubleshooting-bobbin-issues", image: "https://images.unsplash.com/photo-1626297374826-64bc95207797?auto=format&fit=crop&q=80&w=1000", title: "Bobbin Troubleshooting" },
  { slug: "applique-step-by-step", image: "https://images.unsplash.com/photo-1597423244036-ef5020e83f3c?auto=format&fit=crop&q=80&w=1000", title: "Applique Tutorial" },
  { slug: "organizing-embroidery-files", image: "https://images.unsplash.com/photo-1544396821-4dd40b938ad3?auto=format&fit=crop&q=80&w=1000", title: "File Organization" }
];

const DOMAIN = 'https://stitchconverters.netlify.app';

// Helper to calculate routes
const generateRoutes = () => {
  const routes = [];
  formats.forEach(source => {
    formats.forEach(target => {
      if (source !== target) {
        routes.push(`${source}-to-${target}`);
      }
    });
  });
  return routes;
};

const generateSitemap = () => {
  console.log('Generating sitemap...');
  
  const routes = generateRoutes();
  const currentDate = new Date().toISOString();

  // Added xmlns:image for Google Image Sitemap support
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <!-- Static Pages -->
  <url>
    <loc>${DOMAIN}/</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${DOMAIN}/formats</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${DOMAIN}/machines</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${DOMAIN}/learn</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`;

  // Dynamic Article Pages with Image Tags
  articles.forEach(article => {
    xml += `  <url>
    <loc>${DOMAIN}/learn/${article.slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <image:image>
      <image:loc>${article.image}</image:loc>
      <image:title>${article.title}</image:title>
    </image:image>
  </url>
`;
  });

  // Dynamic Format Pages
  formats.forEach(slug => {
    xml += `  <url>
    <loc>${DOMAIN}/format/${slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
  });

  // Dynamic Machine Pages
  machines.forEach(brand => {
    const slug = brand.toLowerCase().replace(/\s+/g, '-');
    xml += `  <url>
    <loc>${DOMAIN}/machine/${slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
`;
  });

  // Dynamic Conversion Routes (The Money Pages)
  routes.forEach(slug => {
    xml += `  <url>
    <loc>${DOMAIN}/converter/${slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
`;
  });

  xml += `</urlset>`;

  // Ensure public directory exists
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const publicDir = path.join(__dirname, '..', 'public');
  
  if (!fs.existsSync(publicDir)){
    fs.mkdirSync(publicDir);
  }

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml);
  console.log(`✅ Sitemap generated with ${routes.length + formats.length + machines.length + articles.length + 4} URLs at public/sitemap.xml`);
};

generateSitemap();
