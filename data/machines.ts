import { EmbroideryMachine } from '../types';

export const machines: EmbroideryMachine[] = [
  {
    brand: "Brother",
    description: "A market leader in home and small business embroidery, known for user-friendly interfaces and the ubiquitous PES format.",
    primaryFormat: "pes",
    supportedFormats: ["pes", "dst", "phc", "pec", "pen"],
    history: "Founded in Nagoya, Japan in 1908, Brother Industries has grown from a sewing repair shop to a global electronics giant, dominating the home embroidery market since the 1990s.",
    quirks: "Brother machines are sensitive to hoop definitions in PES files. If the design header specifies a hoop larger than the machine supports, it may refuse to load the file even if the stitches fit."
  },
  {
    brand: "Janome",
    description: "Japanese manufacturer famous for precision engineering and the Memory Craft line. Uses JEF as its standard.",
    primaryFormat: "jef",
    supportedFormats: ["jef", "jef+", "sew", "dst"],
    history: "Established in 1921, Janome (meaning 'Snake Eye' for their bobbin design) introduced the world's first programmable home embroidery machine in 1990.",
    quirks: "JEF files are strictly coordinate-based from the center of the hoop. Unlike DST files which can be positioned anywhere, JEF files must be perfectly centered to load correctly on the machine."
  },
  {
    brand: "Bernina",
    description: "Swiss perfectionism in sewing form. Bernina machines are high-end, often using ART for design and EXP for stitching.",
    primaryFormat: "art",
    supportedFormats: ["art", "exp", "pes", "dst"],
    history: "A fourth-generation family business from Switzerland, Bernina has been synonymous with high-end textile engineering since 1893.",
    quirks: "Bernina machines are picky. While they read EXP, the native ART format is proprietary and usually requires their specific software. EXP files for Bernina often rely on an accompanying .INF file for correct colors."
  },
  {
    brand: "Baby Lock",
    description: "Closely related to Brother but with distinct high-end features. Extremely popular in the US prosumer market.",
    primaryFormat: "pes",
    supportedFormats: ["pes", "dst", "phc", "pec"],
    history: "Founded to bring the first home serger to market, Baby Lock is a favorite among US prosumers for their 'Gold Standard' service and ease of use.",
    quirks: "Most Baby Lock machines are manufactured by Brother, so they share the PES format. However, high-end multi-needle models often prefer DST or specific PES versions to handle color sorting efficiently."
  },
  {
    brand: "Husqvarna Viking",
    description: "Swedish brand known for innovation. Moved from HUS to VIP and now VP3 formats.",
    primaryFormat: "vp3",
    supportedFormats: ["vp3", "vip", "hus", "shv", "dst"],
    history: "With roots in a royal arms factory in 1689, Husqvarna Viking brings Swedish precision to sewing, known for their Designer series machines.",
    quirks: "Modern VP3 files offer excellent compression and color handling. However, older machines may strictly require the legacy HUS format and have very low stitch count limits per design."
  },
  {
    brand: "Singer",
    description: "The historic American brand. Modern Singer embroidery machines typically use the XXX format.",
    primaryFormat: "xxx",
    supportedFormats: ["xxx", "dst", "csd"],
    history: "Isaac Singer transformed the industry in 1851. While the original company has changed hands, the brand remains a household name for accessible sewing technology.",
    quirks: "Modern Singer machines (using the XXX format) are robust but can be sensitive to header information in converted files. They often require the design to be split if it exceeds a specific block size."
  },
  {
    brand: "Pfaff",
    description: "German heritage, known for the IDT system. Legacy machines use PCS; modern ones share VP3 with Viking.",
    primaryFormat: "vp3",
    supportedFormats: ["vp3", "vip", "pcs", "pcd", "pcm", "dst"],
    history: "Founded in 1862 in Kaiserslautern, Germany. Pfaff is famous for the IDT (Integrated Dual Feed) system and precision stitching.",
    quirks: "Pfaff machines share the VP3 ecosystem now, but legacy PCS files have strict stitch count limits (often around 12,000 stitches) and small hoop limitations."
  },
  {
    brand: "Elna",
    description: "Swiss design, now manufactured with Janome. Known for the EMD format and high reliability.",
    primaryFormat: "emd",
    supportedFormats: ["emd", "jef", "dst", "sew"],
    history: "A Swiss symbol of quality, Elna introduced the first compact, portable electric sewing machine in 1940.",
    quirks: "Elna EMD files are rare. Most Elna users rely on JEF (due to the Janome partnership) or standard DST files. The machines are generally very forgiving with converted files."
  },
  {
    brand: "Tajima",
    description: "The global standard for industrial embroidery. The creator of the DST format.",
    primaryFormat: "dst",
    supportedFormats: ["dst", "dsb", "dsz", "t01"],
    history: "Tajima Industries, founded in 1944, set the global standard for industrial embroidery. Their DST format is effectively the 'PDF of embroidery'.",
    quirks: "Tajima DST files do not store color information. They rely on a sequence of Stop commands (Control codes) where the operator must manually assign threads on the machine head."
  },
  {
    brand: "Barudan",
    description: "Tajima's main industrial rival, known for robust machinery and the U01/DAT formats.",
    primaryFormat: "dst",
    supportedFormats: ["dat", "u01", "fdr", "dst", "t01"],
    history: "A major competitor to Tajima, Barudan machines are prized for their stitch quality and reliability in mass production environments.",
    quirks: "Barudan machines handle jump stitches differently than Tajima. A specialized U01 or DAT file is often preferred over generic DST for smoother trimming and fewer thread breaks."
  },
  {
    brand: "Melco",
    description: "American commercial manufacturer, famous for the AMAYA modular system. Uses EXP and CND.",
    primaryFormat: "exp",
    supportedFormats: ["exp", "cnd", "dst"],
    history: "Melco revolutionized the industry with digitizing systems in the 1970s and later the modular AMAYA machine network which decentralized production.",
    quirks: "EXP files for Melco are often stitch-only. However, Melco's native formats (CND, OFM) contain object properties allowing for wire-frame resizing without density loss."
  },
  {
    brand: "ZSK",
    description: "German industrial heavyweights. Machines are robust and use the Z00 or DST formats.",
    primaryFormat: "dst",
    supportedFormats: ["z00", "dst", "t01"],
    history: "ZSK Stickmaschinen represents German engineering in the industrial sector, known for specialty heads like sequin and cording.",
    quirks: "ZSK machines use the Z00 transport code natively, though they readily accept DST. Z00 allows for more specific machine speed control commands embedded in the design."
  },
  {
    brand: "SWF",
    description: "Korean industrial manufacturer offering cost-effective multi-head machines.",
    primaryFormat: "dst",
    supportedFormats: ["dst", "sst"],
    history: "SunStar's SWF brand from Korea made multi-head embroidery accessible to smaller shops with cost-effective pricing in the 2000s.",
    quirks: "SWF machines generally use DST files but can have issues with high-density designs if the 'Jump' commands are not optimized correctly in the converter."
  },
  {
    brand: "Happy",
    description: "Japanese industrial brand. Their HAP/TAP formats exist, but they primarily run on DST.",
    primaryFormat: "dst",
    supportedFormats: ["tap", "dst"],
    history: "HappyJapan produces industrial machines known for their compact footprint and quiet operation, often used in retail settings.",
    quirks: "Happy machines are very tolerant of generic DST files, but their proprietary TAP format allows for better console previews and color assignment retention."
  },
  {
    brand: "Toyota",
    description: "Expert series machines. While no longer producing new embroidery models, they are workhorses using 10O.",
    primaryFormat: "10o",
    supportedFormats: ["10o", "dst"],
    history: "Part of the Aisin Seiki group, Toyota embroidery machines brought automotive manufacturing principles to textiles before ceasing production.",
    quirks: "The 10O format is largely obsolete, but legacy Toyota machines are workhorses. They function best with DST files that have conservative jump stitch lengths."
  }
];