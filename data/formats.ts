
import { EmbroideryFormat } from '../types';

export const formats: EmbroideryFormat[] = [
  // --- Raster Images (Digitizing Sources) ---
  {
    slug: "jpg",
    name: "JPEG Image",
    description: "JPEG is the most common image format in the world. In the embroidery context, converting a JPG to a stitch file (like PES or DST) is known as 'digitizing'. This process interprets the pixels of the image to create stitch paths.",
    extensions: [".jpg", ".jpeg"],
    compatibleMachines: ["None (Source Only)"],
    pros: ["Universally available", "Photo realistic"],
    cons: ["Not a stitch file", "Requires complex digitizing", "No vector data"],
    category: "image"
  },
  {
    slug: "png",
    name: "Portable Network Graphics",
    description: "PNG is a raster graphics file format that supports lossless data compression. It is preferred over JPG for embroidery digitizing because it supports transparency and cleaner edges, making auto-digitizing results significantly better.",
    extensions: [".png"],
    compatibleMachines: ["None (Source Only)"],
    pros: ["Supports transparency", "Lossless quality", "Clean edges for digitizing"],
    cons: ["Not a stitch file", "Requires digitizing"],
    category: "image"
  },
  {
    slug: "bmp",
    name: "Bitmap Image",
    description: "BMP is an uncompressed raster image format. Many older embroidery software suites and industrial machines (for logo display) specifically require BMP files due to their simple, raw structure.",
    extensions: [".bmp"],
    compatibleMachines: ["Some Machine Screens"],
    pros: ["Uncompressed", "Legacy software support"],
    cons: ["Large file size", "No transparency"],
    category: "image"
  },

  // --- Standard Vectors (High SEO Volume Sources) ---
  {
    slug: "svg",
    name: "Scalable Vector Graphics",
    description: "SVG is the industry standard for vector graphics. While not a direct stitch file, it is the most popular source format for 'auto-digitizing'. Converting SVG to embroidery formats allows users to turn logos and illustrations into stitchable patterns without manual digitization.",
    extensions: [".svg"],
    compatibleMachines: ["All (via Digitizing)"],
    pros: ["Infinite scaling", "Industry standard source", "Perfect for logos"],
    cons: ["Contains no stitch data", "Requires conversion", "Not read directly by machines"],
    category: "vector"
  },
  {
    slug: "dxf",
    name: "Drawing Exchange Format",
    description: "DXF is a CAD data file format developed by Autodesk. It is heavily used for quilting machines (long-arm) and laser cutters. Converting DXF to embroidery formats allows for precise geometric stitching patterns.",
    extensions: [".dxf"],
    compatibleMachines: ["Long-arm Quilters", "CNC", "Laser Cutters"],
    pros: ["Vector precision", "CAD standard", "Great for geometric patterns"],
    cons: ["No thread color data", "Strictly vector paths"],
    category: "vector"
  },
  {
    slug: "ai",
    name: "Adobe Illustrator",
    description: "AI is the proprietary format of Adobe Illustrator. Professional designers use this for creating logos and vector art. Converting AI files directly to embroidery formats bridges the gap between graphic design and textile production.",
    extensions: [".ai"],
    compatibleMachines: ["None (Source Only)"],
    pros: ["Professional standard", "Layer support", "High precision"],
    cons: ["Proprietary", "Complex to parse"],
    category: "vector"
  },
  {
    slug: "eps",
    name: "Encapsulated PostScript",
    description: "EPS is a legacy vector format that is still widely used in the print and sign industry. Many stock vector websites provide designs in EPS, making it a common starting point for embroidery digitizing.",
    extensions: [".eps"],
    compatibleMachines: ["None (Source Only)"],
    pros: ["Universal vector support", "Scalable"],
    cons: ["Older standard", "No stitch data"],
    category: "vector"
  },
  {
    slug: "pdf",
    name: "Portable Document Format",
    description: "PDFs often contain vector data. Converting PDF to embroidery formats is a frequent request from clients sending logos for uniform embroidery who do not have the original AI or EPS files.",
    extensions: [".pdf"],
    compatibleMachines: ["None (Source Only)"],
    pros: ["Extremely common", "Can contain vectors"],
    cons: ["May contain raster data", "Complex structure"],
    category: "vector"
  },
  {
    slug: "cdr",
    name: "CorelDRAW Image",
    description: "CDR is the native format for CorelDRAW. In the embroidery industry, CorelDRAW is often preferred over Illustrator because of its integration with Wilcom software. Converting CDR to stitch files is a standard workflow.",
    extensions: [".cdr"],
    compatibleMachines: ["None (Source Only)"],
    pros: ["Wilcom integration", "Vector based"],
    cons: ["Proprietary", "Less common than AI"],
    category: "vector"
  },
  {
    slug: "plt",
    name: "HPGL Plotter File",
    description: "PLT files are vector plotter files. They are used in the apparel industry for pattern making and by older quilting machines. They contain pure path data which converts easily to running stitches.",
    extensions: [".plt", ".hpgl"],
    compatibleMachines: ["Plotters", "Cutters"],
    pros: ["Pure path data", "Simple structure"],
    cons: ["No colors", "Lines only"],
    category: "vector"
  },
  
  // --- Industrial & Commercial ---
  {
    slug: "dst",
    name: "Tajima DST",
    description: "The Tajima DST format is arguably the most widely used industrial embroidery standard. It relies on ternary coordinate instructions, making it incredibly durable across different machine brands but harder to resize.",
    extensions: [".dst"],
    compatibleMachines: ["Tajima", "Barudan", "Brother", "Janome", "Bernina", "Melco", "ZSK", "Happy", "Toyota", "SWF"],
    pros: ["Universal compatibility", "Industry standard", "Robust stitch data"],
    cons: ["No color info", "Difficult to resize"],
    category: "industrial"
  },
  {
    slug: "exp",
    name: "Melco EXP",
    description: "EXP is the native format for Melco commercial machines and is also used by Bernina. It is conceptually similar to DST but often paired with an .inf file for color data.",
    extensions: [".exp"],
    compatibleMachines: ["Melco", "Bernina", "Bravo"],
    pros: ["Clean stitch data", "Industrial grade"],
    cons: ["Raw format lacks colors", "Requires auxiliary files"],
    category: "industrial"
  },
  {
    slug: "cnd",
    name: "Melco Condensed",
    description: "CND is a 'condensed' format for Melco machines. Unlike EXP (which is expanded stitches), CND contains the outline and density data, allowing the design to be recalculated and resized perfectly.",
    extensions: [".cnd"],
    compatibleMachines: ["Melco"],
    pros: ["Infinitely scalable", "Editable density", "Master file format"],
    cons: ["Proprietary", "Requires Melco software"],
    category: "industrial"
  },
  {
    slug: "z00",
    name: "ZSK Z00",
    description: "Z00 is the native transport code for ZSK embroidery machines (German). It is highly specialized for ZSK's transport mechanism and head logic.",
    extensions: [".z00"],
    compatibleMachines: ["ZSK"],
    pros: ["Native ZSK support", "German engineering standard"],
    cons: ["Rare outside Europe", "Strictly industrial"],
    category: "industrial"
  },
  {
    slug: "t01",
    name: "Wilcom / Barudan T01",
    description: "T01 is a tape-image format often used by Wilcom software and older Barudan machines. It represents the data as it would appear on a paper punch tape.",
    extensions: [".t01"],
    compatibleMachines: ["Barudan", "Tajima"],
    pros: ["Legacy industrial support", "Tape simulation"],
    cons: ["Obsolete", "No metadata"],
    category: "industrial"
  },
  {
    slug: "u01",
    name: "Barudan U01",
    description: "U01 is a specific format for Barudan machines ensuring correct needle addressing and jump stitch codes that generic DST files sometimes mishandle on Barudan hardware.",
    extensions: [".u01"],
    compatibleMachines: ["Barudan"],
    pros: ["Optimized for Barudan", "Better trim handling"],
    cons: ["Brand specific"],
    category: "industrial"
  },
  {
    slug: "dat",
    name: "Barudan DAT",
    description: "DAT is another variation of Barudan's machine language, often found on their newer high-speed commercial heads.",
    extensions: [".dat"],
    compatibleMachines: ["Barudan"],
    pros: ["High speed optimization", "Native Barudan"],
    cons: ["Brand specific"],
    category: "industrial"
  },
  {
    slug: "dsb",
    name: "Tajima DSB",
    description: "DSB is used for Tajima's chenille or looping machines. It stores stitch commands similarly to DST but handles specialized hardware commands.",
    extensions: [".dsb"],
    compatibleMachines: ["Tajima", "Barudan"],
    pros: ["Supports Chenille", "Specialized industrial use"],
    cons: ["Less universal than DST", "Specific use case"],
    category: "industrial"
  },
  {
    slug: "tap",
    name: "Happy TAP",
    description: "The TAP format is the proprietary format for Happy (HappyJapan) industrial embroidery machines.",
    extensions: [".tap"],
    compatibleMachines: ["Happy", "HappyJapan"],
    pros: ["Native Happy support", "Reliable trims"],
    cons: ["Rare outside Happy ecosystem", "Older format"],
    category: "industrial"
  },
  {
    slug: "inb",
    name: "Inbro INB",
    description: "INB is the format for Inbro industrial machines. These are less common today but still operate in many textile factories.",
    extensions: [".inb"],
    compatibleMachines: ["Inbro"],
    pros: ["Native support"],
    cons: ["Very niche", "Legacy"],
    category: "industrial"
  },
  {
    slug: "10o",
    name: "Toyota 10O",
    description: "The 10O format is specific to Toyota expert embroidery machines.",
    extensions: [".10o"],
    compatibleMachines: ["Toyota"],
    pros: ["Optimized for Toyota", "Industrial command set"],
    cons: ["Very niche", "Toyota stopped embroidery production"],
    category: "industrial"
  },

  // --- Home & Prosumer ---
  {
    slug: "pes",
    name: "Brother PES",
    description: "Brother's PES format is the dominant file type for the home market. It stores stitch data, hoop info, colors, and preview images.",
    extensions: [".pes"],
    compatibleMachines: ["Brother", "Baby Lock", "Bernina"],
    pros: ["Stores colors", "Hoop data", "Widely supported"],
    cons: ["Version compatibility issues", "Proprietary"],
    category: "home"
  },
  {
    slug: "pec",
    name: "Brother PEC",
    description: "PEC is a simpler 'card' format from Brother. Often embedded inside PES files but can exist standalone.",
    extensions: [".pec"],
    compatibleMachines: ["Brother", "Baby Lock"],
    pros: ["Legacy support", "Compact"],
    cons: ["No hoop info", "Limited features"],
    category: "home"
  },
  {
    slug: "phc",
    name: "Brother PHC",
    description: "PHC is a format specific to Brother's internal machine memory (\"My Creations\").",
    extensions: [".phc"],
    compatibleMachines: ["Brother"],
    pros: ["Internal machine format", "Color support"],
    cons: ["Hard to edit", "Internal use"],
    category: "home"
  },
  {
    slug: "jef",
    name: "Janome JEF",
    description: "JEF is the native file type for Janome machines. It is tied closely to the physical hoop constraints.",
    extensions: [".jef"],
    compatibleMachines: ["Janome", "Elna", "Kenmore"],
    pros: ["Center-referenced", "Reliable", "Stores colors"],
    cons: ["Strict hoop limits"],
    category: "home"
  },
  {
    slug: "jef-plus",
    name: "Janome JEF+",
    description: "JEF+ is an enhanced version of JEF for newer Janome machines, allowing for editable object data.",
    extensions: [".jef+"],
    compatibleMachines: ["Janome"],
    pros: ["Advanced features", "Larger hoops"],
    cons: ["Not backward compatible"],
    category: "home"
  },
  {
    slug: "sew",
    name: "Janome SEW",
    description: "SEW is the original legacy format for Janome (Memory Craft). Limited colors and hoop size.",
    extensions: [".sew"],
    compatibleMachines: ["Janome", "Elna", "Kenmore"],
    pros: ["Vintage hardware support"],
    cons: ["Severe limits", "Max 12 colors"],
    category: "home"
  },
  {
    slug: "vp3",
    name: "Husqvarna Viking VP3",
    description: "VP3 is the modern standard for Husqvarna Viking and Pfaff. Offers superior compression and color data.",
    extensions: [".vp3"],
    compatibleMachines: ["Husqvarna Viking", "Pfaff"],
    pros: ["High compression", "Modern architecture"],
    cons: ["Proprietary encryption"],
    category: "home"
  },
  {
    slug: "vip",
    name: "Pfaff VIP",
    description: "VIP is a bridge format between legacy formats and VP3. Common on mid-2000s machines.",
    extensions: [".vip"],
    compatibleMachines: ["Pfaff", "Husqvarna Viking"],
    pros: ["Bridge format", "Reliable"],
    cons: ["Older standard"],
    category: "home"
  },
  {
    slug: "shv",
    name: "Viking SHV",
    description: "SHV is specific to the Viking Designer 1 floppy disk system.",
    extensions: [".shv"],
    compatibleMachines: ["Husqvarna Viking"],
    pros: ["Designer 1 Native"],
    cons: ["Obsolete hardware"],
    category: "home"
  },
  {
    slug: "hus",
    name: "Husqvarna HUS",
    description: "HUS is the legacy format for Husqvarna machines. Still widely used in archives.",
    extensions: [".hus"],
    compatibleMachines: ["Husqvarna Viking"],
    pros: ["Legacy compatibility"],
    cons: ["Stitch count limits"],
    category: "home"
  },
  {
    slug: "pcd",
    name: "Pfaff PCD",
    description: "PCD is a legacy format for Pfaff machines, typically for the smaller hoop Creative series.",
    extensions: [".pcd"],
    compatibleMachines: ["Pfaff"],
    pros: ["Legacy Pfaff"],
    cons: ["Small hoop only"],
    category: "home"
  },
  {
    slug: "pcm",
    name: "Pfaff PCM",
    description: "PCM is another legacy Pfaff format, often used on the Pfaff PC-Designer software.",
    extensions: [".pcm"],
    compatibleMachines: ["Pfaff"],
    pros: ["Legacy support"],
    cons: ["Obsolete"],
    category: "home"
  },
  {
    slug: "pcs",
    name: "Pfaff PCS",
    description: "PCS is the most common legacy format for Pfaff machines before VP3.",
    extensions: [".pcs"],
    compatibleMachines: ["Pfaff"],
    pros: ["Reliable", "Simple structure"],
    cons: ["Small hoop limit"],
    category: "home"
  },
  {
    slug: "xxx",
    name: "Singer XXX",
    description: "XXX is used by Singer machines (Compucon). It serves the mass market of home embroidery.",
    extensions: [".xxx"],
    compatibleMachines: ["Singer", "Compucon"],
    pros: ["Native to Singer", "Simple"],
    cons: ["Basic metadata"],
    category: "home"
  },
  {
    slug: "csd",
    name: "Singer/Poem CSD",
    description: "CSD (Compact Stitch Data) is a legacy format for Singer and Poem machines.",
    extensions: [".csd"],
    compatibleMachines: ["Singer", "Poem"],
    pros: ["Compact"],
    cons: ["Obsolete", "Low resolution"],
    category: "home"
  },
  {
    slug: "emd",
    name: "Elna EMD",
    description: "EMD is a proprietary format utilized by Elna machines.",
    extensions: [".emd"],
    compatibleMachines: ["Elna"],
    pros: ["Native Elna support"],
    cons: ["Rare format"],
    category: "home"
  },
  {
    slug: "art",
    name: "Bernina ART",
    description: "ART is Bernina's proprietary, high-level design format. It allows for advanced resizing.",
    extensions: [".art"],
    compatibleMachines: ["Bernina"],
    pros: ["Scalable", "High quality"],
    cons: ["Highly proprietary", "Hard to write TO"],
    category: "home"
  },
  {
    slug: "emb",
    name: "Wilcom EMB",
    description: "EMB is the 'Holy Grail' of embroidery files. It is the native object-based file for Wilcom software. It contains the vectors, stitch parameters, and colors. Converting FROM EMB provides the best results, but converting TO EMB essentially just creates a stitch file inside a wrapper.",
    extensions: [".emb"],
    compatibleMachines: ["Wilcom Software"],
    pros: ["Object based", "Fully editable", "Industry Master"],
    cons: ["Software proprietary", "Large files"],
    category: "other"
  },

  // --- Quilting & Niche ---
  {
    slug: "stx",
    name: "DataStitch STX",
    description: "STX is a format used by DataStitch software and controllers.",
    extensions: [".stx"],
    compatibleMachines: ["DataStitch"],
    pros: ["Native support"],
    cons: ["Legacy"],
    category: "industrial"
  },
  {
    slug: "hqf",
    name: "HandiQuilter HQF",
    description: "HQF is the native format for HandiQuilter long-arm quilting machines.",
    extensions: [".hqf"],
    compatibleMachines: ["HandiQuilter"],
    pros: ["Quilting standard", "Continuous line"],
    cons: ["Not for embroidery hoops"],
    category: "quilting"
  },
  {
    slug: "iqp",
    name: "IntelliQuilter IQP",
    description: "IQP is used by the IntelliQuilter system, a computerized addition to long-arm machines.",
    extensions: [".iqp"],
    compatibleMachines: ["IntelliQuilter"],
    pros: ["Precision quilting"],
    cons: ["Proprietary"],
    category: "quilting"
  },
  {
    slug: "qcc",
    name: "QuiltCad QCC",
    description: "QCC is a format generated by QuiltCad software for automated quilting.",
    extensions: [".qcc"],
    compatibleMachines: ["Quilting Robots"],
    pros: ["Pattern design"],
    cons: ["Niche"],
    category: "quilting"
  },
  
  // --- Data & Debug Output (Real Functional Output) ---
  {
    slug: "csv",
    name: "CSV Data",
    description: "Exports the raw stitch coordinates (X, Y) and commands (Jump, Stop) to a Comma Separated Values file. Useful for debugging or custom plotting.",
    extensions: [".csv"],
    compatibleMachines: ["Excel", "Data Analysis"],
    pros: ["Human readable", "Parsable data"],
    cons: ["Not a machine format"],
    category: "other"
  },
  {
    slug: "txt",
    name: "Text Coordinates",
    description: "Exports a simple list of coordinate pairs, useful for CAD plotting or verifying stitch integrity.",
    extensions: [".txt"],
    compatibleMachines: ["Notepad", "Plotters"],
    pros: ["Simple"],
    cons: ["No metadata"],
    category: "other"
  }
];
