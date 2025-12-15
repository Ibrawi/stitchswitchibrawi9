
// --- Types & Interfaces ---

export interface Stitch {
  x: number;
  y: number;
  flags: number; // 0=Normal, 1=Jump, 2=Trim, 3=Stop/Color, 99=End
  color?: number;
}

export interface EmbroideryMetadata {
  format: string;
  stitchCount: number;
  colors?: number;
  label?: string;
  width?: number;
  height?: number;
  isValid: boolean;
  stitches: Stitch[];
}

// --- Helper Functions ---

const signed8 = (b: number) => (b & 0x80 ? b - 0x100 : b);
const signed16 = (b: number) => (b & 0x8000 ? b - 0x10000 : b);

// Standard Brother Thread Palette (Basic 64 colors approximation for header injection)
const BROTHER_COLORS = [
  0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0A, 
  0x0B, 0x0C, 0x0D, 0x0E, 0x0F, 0x10, 0x11, 0x12, 0x13, 0x14
];

/**
 * Centering Utility
 */
const centerStitches = (stitches: Stitch[]): Stitch[] => {
  if (stitches.length === 0) return stitches;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  
  stitches.forEach(s => {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.y < minY) minY = s.y;
    if (s.y > maxY) maxY = s.y;
  });

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  return stitches.map(s => ({
    ...s,
    x: Math.round(s.x - centerX),
    y: Math.round(s.y - centerY)
  }));
};

/**
 * Stitch Cleaner
 */
const cleanStitches = (stitches: Stitch[]): Stitch[] => {
    if (stitches.length < 2) return stitches;
    
    const cleaned: Stitch[] = [stitches[0]];
    for (let i = 1; i < stitches.length; i++) {
        const prev = cleaned[cleaned.length - 1];
        const curr = stitches[i];
        
        if (curr.flags !== 0) {
            cleaned.push(curr);
            continue;
        }

        const dx = Math.abs(curr.x - prev.x);
        const dy = Math.abs(curr.y - prev.y);

        if (dx > 0 || dy > 0 || i === stitches.length - 1) {
            cleaned.push(curr);
        }
    }
    return cleaned;
};

// --- 1. Universal Stitch Readers (Input) ---

export const readDst = (buffer: ArrayBuffer): EmbroideryMetadata => {
  const view = new Uint8Array(buffer);
  const stitches: Stitch[] = [];
  
  const isDst = view.length > 512 && view[0] === 0x4C && view[1] === 0x41;
  const startIndex = isDst ? 512 : 0; 

  for (let i = startIndex; i < view.length - 2; i += 3) {
    const b0 = view[i];
    const b1 = view[i+1];
    const b2 = view[i+2];
    if (i >= view.length) break;

    let dx = 0;
    let dy = 0;

    if (b0 & 0x01) dx += 1;
    if (b0 & 0x02) dx -= 1;
    if (b0 & 0x04) dx += 9;
    if (b0 & 0x08) dx -= 9;
    if (b0 & 0x80) dy += 1;
    if (b0 & 0x40) dy -= 1;
    if (b0 & 0x20) dy += 9;
    if (b0 & 0x10) dy -= 9;

    if (b1 & 0x01) dx += 3;
    if (b1 & 0x02) dx -= 3;
    if (b1 & 0x04) dx += 27;
    if (b1 & 0x08) dx -= 27;
    if (b1 & 0x80) dy += 3;
    if (b1 & 0x40) dy -= 3;
    if (b1 & 0x20) dy += 27;
    if (b1 & 0x10) dy -= 27;

    if (b2 & 0x04) dx += 81;
    if (b2 & 0x08) dx -= 81;
    if (b2 & 0x20) dy += 81;
    if (b2 & 0x10) dy -= 81;

    const jump = (b2 & 0x83) === 0x83; 
    const stop = (b2 & 0xC3) === 0xC3; 
    const end = (b2 & 0xF3) === 0xF3;

    const lastX = stitches.length > 0 ? stitches[stitches.length - 1].x : 0;
    const lastY = stitches.length > 0 ? stitches[stitches.length - 1].y : 0;

    stitches.push({ 
      x: lastX + dx, 
      y: lastY + dy, 
      flags: end ? 99 : stop ? 3 : jump ? 1 : 0 
    });
    
    if (end) break;
  }

  return { format: 'DST', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

export const readTape = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    const stitches: Stitch[] = [];
    
    for (let i = 0; i < view.length - 2; i += 3) {
      const b0 = view[i];
      const b1 = view[i+1];
      const b2 = view[i+2];
  
      let dx = 0, dy = 0;
  
      if (b0 & 0x01) dx += 1;
      if (b0 & 0x02) dx -= 1;
      if (b0 & 0x04) dx += 9;
      if (b0 & 0x08) dx -= 9;
      if (b0 & 0x80) dy += 1;
      if (b0 & 0x40) dy -= 1;
      if (b0 & 0x20) dy += 9;
      if (b0 & 0x10) dy -= 9;
  
      if (b1 & 0x01) dx += 3;
      if (b1 & 0x02) dx -= 3;
      if (b1 & 0x04) dx += 27;
      if (b1 & 0x08) dx -= 27;
      if (b1 & 0x80) dy += 3;
      if (b1 & 0x40) dy -= 3;
      if (b1 & 0x20) dy += 27;
      if (b1 & 0x10) dy -= 27;
  
      if (b2 & 0x04) dx += 81;
      if (b2 & 0x08) dx -= 81;
      if (b2 & 0x20) dy += 81;
      if (b2 & 0x10) dy -= 81;
  
      const jump = (b2 & 0x83) === 0x83; 
      const stop = (b2 & 0xC3) === 0xC3; 
      const end = (b2 & 0xF3) === 0xF3;
  
      const lastX = stitches.length > 0 ? stitches[stitches.length - 1].x : 0;
      const lastY = stitches.length > 0 ? stitches[stitches.length - 1].y : 0;
  
      stitches.push({ x: lastX + dx, y: lastY + dy, flags: end ? 99 : stop ? 3 : jump ? 1 : 0 });
      if (end) break;
    }
    return { format: 'TAPE', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

export const readExp = (buffer: ArrayBuffer): EmbroideryMetadata => {
  const view = new Uint8Array(buffer);
  const stitches: Stitch[] = [];
  let x = 0;
  let y = 0;
  
  for (let i = 0; i < view.length - 1; i += 2) {
    const b1 = view[i];
    const b2 = view[i+1];

    if (b1 === 0x80) { 
      if (b2 === 0x01) { stitches.push({x, y, flags: 2}); continue; }
      if (b2 === 0x80) { stitches.push({x, y, flags: 3}); continue; }
      if (b2 === 0x04) { stitches.push({x, y, flags: 1}); continue; }
      if (b2 === 0x02) { /* Stitch */ }
    } else {
      const dx = signed8(b1);
      const dy = signed8(b2);
      x += dx;
      y += dy;
      stitches.push({ x, y, flags: 0 });
    }
  }

  return { format: 'EXP', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

export const readPcs = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    const stitches: Stitch[] = [];
    let x = 0, y = 0;
    // Attempt to read from 128 byte offset
    let start = 128;
    if (view.length < 128) start = 0; // Fallback

    for (let i = start; i < view.length - 1; i += 2) {
        const b1 = view[i];
        const b2 = view[i+1];
        if (b1 === 0x00 && b2 === 0x00) break;
        
        const dx = signed8(b1);
        const dy = signed8(b2);
        x += dx;
        y += dy;
        stitches.push({ x, y, flags: 0 });
    }
    return { format: 'PCS', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

// Dedicated SEW Reader (Janome Legacy)
export const readSew = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    const stitches: Stitch[] = [];
    let x = 0, y = 0;
    // SEW headers vary but typically data starts after 0x600 (1536) bytes 
    // or varies by file version. Using scanning heuristic.
    let start = 0x600; 
    if (buffer.byteLength < 0x600) start = 0;

    for (let i = start; i < view.length - 1; i += 2) {
        const b1 = view[i];
        const b2 = view[i+1];
        
        if (b1 === 0x80) {
             if (b2 === 0x01) { stitches.push({ x, y, flags: 3 }); } // Color
             else if (b2 === 0x02) { stitches.push({ x, y, flags: 1 }); } // Jump
             continue;
        }

        const dx = signed8(b1);
        const dy = signed8(b2);
        x += dx;
        y += dy;
        stitches.push({ x, y, flags: 0 });
    }
    return { format: 'SEW', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

export const readJef = (buffer: ArrayBuffer): EmbroideryMetadata => {
  const view = new DataView(buffer);
  const stitches: Stitch[] = [];
  const stitchOffset = view.getInt32(24, true);
  let i = stitchOffset;
  let x = 0, y = 0;

  while(i < buffer.byteLength - 1) {
    const b1 = view.getUint8(i++);
    const b2 = view.getUint8(i++);
    if (b1 === 0x80) {
      if (b2 === 0x01) { stitches.push({x, y, flags: 3}); continue; }
      if (b2 === 0x02) { stitches.push({x, y, flags: 1}); continue; }
      if (b2 === 0x10) { break; }
      continue;
    }
    x += signed8(b1);
    y -= signed8(b2);
    stitches.push({ x, y, flags: 0 });
  }
  return { format: 'JEF', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

const decodePecStitches = (view: Uint8Array, startOffset: number): Stitch[] => {
    const stitches: Stitch[] = [];
    let x = 0, y = 0;
    let i = startOffset;
    
    while (i < view.length - 1) {
        let b1 = view[i++];
        let b2 = view[i++];

        if (b1 === 0xFF && b2 === 0x00) break;

        if (b1 === 0xFE && b2 === 0xB0) {
            stitches.push({ x, y, flags: 3 });
            if (i < view.length) i++; 
            continue;
        }

        let dx = 0, dy = 0;
        let jump = false;

        if ((b1 & 0x80) === 0) {
            dx = signed8(b1);
            dy = signed8(b2);
        } else {
            const b3 = view[i++];
            const b4 = view[i++]; 
            jump = true;
            let val1 = ((b1 & 0x0F) << 8) | b2;
            if (b1 & 0x40) val1 = -(val1 & 0x7FF);
            let val2 = ((b3 & 0x0F) << 8) | b4;
            if (b3 & 0x40) val2 = -(val2 & 0x7FF);
            dx = val1;
            dy = val2;
        }
        
        x += dx;
        y += dy;
        stitches.push({ x, y, flags: jump ? 1 : 0 });
    }
    return stitches;
};

export const readPes = (buffer: ArrayBuffer): EmbroideryMetadata => {
  const view = new Uint8Array(buffer);
  let pecStart = -1;
  for(let i=0; i<view.length-4; i++) {
    if(view[i]===0x23 && view[i+1]===0x50 && view[i+2]===0x45 && view[i+3]===0x43) { 
      pecStart = i;
      break;
    }
  }
  
  if (pecStart === -1) return { format: 'PES', stitchCount: 0, isValid: false, stitches: [] };
  
  const stitchDataStart = pecStart + 512 + 20; 
  const stitches = decodePecStitches(view, stitchDataStart);
  
  return { format: 'PES', stitchCount: stitches.length, isValid: stitches.length > 0, stitches, label: "PES Design" }; 
};

export const readPec = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    const stitches = decodePecStitches(view, 512);
    return { format: 'PEC', stitchCount: stitches.length, isValid: stitches.length > 0, stitches, label: "PEC Design" };
};

export const readPhc = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    let pecStart = -1;
    for(let i=0; i<view.length-4; i++) {
      if(view[i]===0x23 && view[i+1]===0x50 && view[i+2]===0x45 && view[i+3]===0x43) { 
        pecStart = i;
        break;
      }
    }
    const start = pecStart !== -1 ? pecStart + 512 + 20 : 0x200;
    const stitches = decodePecStitches(view, start);
    return { format: 'PHC', stitchCount: stitches.length, isValid: stitches.length > 0, stitches, label: "PHC Design" };
};

export const readHus = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    const stitches: Stitch[] = [];
    let x = 0, y = 0;
    
    let i = 0x2A;
    while(i < view.length - 1) {
        const b1 = view[i++];
        const b2 = view[i++];
        
        let dx = signed8(b1);
        let dy = signed8(b2);
        x += dx;
        y += dy;
        
        stitches.push({x, y, flags: 0});
    }
    return { format: 'HUS', stitchCount: stitches.length, isValid: true, stitches };
};

export const readVip = (buffer: ArrayBuffer): EmbroideryMetadata => {
    const view = new Uint8Array(buffer);
    const stitches: Stitch[] = [];
    let x = 0, y = 0;
    let i = 0x200; 
    while(i < view.length - 2) {
        const b1 = view[i++];
        const b2 = view[i++];
        
        if (b1 === 0x80) { continue; }

        x += signed8(b1);
        y -= signed8(b2);
        stitches.push({x, y, flags: 0});
    }
    return { format: 'VIP', stitchCount: stitches.length, isValid: true, stitches };
};

export const readXxx = (buffer: ArrayBuffer): EmbroideryMetadata => {
  const view = new Uint8Array(buffer);
  const stitches: Stitch[] = [];
  let x = 0, y = 0;
  let i = 0x100;
  while(i < view.length - 1) {
    const b1 = view[i++];
    const b2 = view[i++];
    if (b1 === 0x7E || b1 === 0x7F) continue;
    x += signed8(b1);
    y += signed8(b2);
    stitches.push({ x, y, flags: 0 });
  }
  return { format: 'XXX', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

// --- Vector/Text Readers ---

export const readSvg = (text: string): EmbroideryMetadata => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "image/svg+xml");
  const stitches: Stitch[] = [];
  const scale = 5; 

  const add = (x: number, y: number, jump = false) => {
    stitches.push({ x: x * scale, y: y * scale, flags: jump ? 1 : 0 });
  };

  doc.querySelectorAll('path').forEach(p => {
    const d = p.getAttribute('d');
    if(d) {
       const commands = d.match(/([a-zA-Z])|([-+]?[0-9]*\.?[0-9]+)/g);
       let currentCmd = 'M';
       if(commands) {
         for(let i=0; i<commands.length; i++) {
           const token = commands[i];
           if (/[a-zA-Z]/.test(token)) {
             currentCmd = token.toUpperCase();
           } else {
             const x = parseFloat(token);
             const y = parseFloat(commands[++i]);
             if(!isNaN(x) && !isNaN(y)) {
               add(x, y, currentCmd === 'M');
               currentCmd = 'L'; 
             }
           }
         }
       }
    }
  });
  return { format: 'SVG', stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

export const readVectorText = (text: string, format: string): EmbroideryMetadata => {
  const stitches: Stitch[] = [];
  const scale = 10; 

  if (format === 'DXF') {
    const lines = text.split('\n');
    let readingPolyline = false;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line === 'LWPOLYLINE' || line === 'LINE') readingPolyline = true;
      if (readingPolyline && line === '10') {
        const x = parseFloat(lines[i+1]) * scale;
        let y = 0;
        for(let j=i+1; j<i+10; j++) {
           if(lines[j]?.trim() === '20') {
             y = parseFloat(lines[j+1]) * scale;
             break;
           }
        }
        stitches.push({ x, y, flags: 0 });
      }
    }
  } else if (['PLT', 'HQF', 'IQP', 'QCC'].includes(format)) {
    const commands = text.split(';');
    commands.forEach(cmd => {
      const type = cmd.substring(0, 2);
      const coords = cmd.substring(2).split(',');
      if (coords.length >= 2) {
        const x = parseFloat(coords[0]);
        const y = parseFloat(coords[1]);
        if (!isNaN(x) && !isNaN(y)) {
          stitches.push({ x, y, flags: type === 'PU' ? 1 : 0 });
        }
      }
    });
  } else if (format === 'CSV' || format === 'TXT') {
     if (text.includes('G00') || text.includes('G01')) {
         const lines = text.split('\n');
         lines.forEach(line => {
             const xMatch = line.match(/X([0-9.]+)/);
             const yMatch = line.match(/Y([0-9.]+)/);
             if (xMatch && yMatch) {
                 const isJump = line.includes('G00');
                 stitches.push({ x: parseFloat(xMatch[1]) * scale, y: parseFloat(yMatch[1]) * scale, flags: isJump ? 1 : 0 });
             }
         });
     } else {
         const lines = text.split('\n');
         lines.forEach(line => {
            const parts = line.split(/[ ,]+/); 
            if(parts.length >= 2) {
                const x = parseFloat(parts[0]);
                const y = parseFloat(parts[1]);
                if (!isNaN(x) && !isNaN(y)) stitches.push({ x, y, flags: 0 });
            }
         });
     }
  }
  return { format, stitchCount: stitches.length, isValid: stitches.length > 0, stitches };
};

export const readPdfAi = async (file: File): Promise<EmbroideryMetadata> => {
    try {
        const text = await file.text();
        const stitches: Stitch[] = [];
        const matches = text.match(/([0-9.]+)\s+([0-9.]+)\s+(m|l|c|M|L)/g);
        if (matches) {
            matches.slice(0, 5000).forEach(m => {
                const parts = m.split(' ');
                if (parts.length >= 3) {
                const x = parseFloat(parts[0]);
                const y = parseFloat(parts[1]);
                if (!isNaN(x) && !isNaN(y)) {
                    stitches.push({ x: x * 2, y: y * 2, flags: parts[2].toLowerCase() === 'm' ? 1 : 0 });
                }
                }
            });
        }
        return { format: 'DOC', stitchCount: stitches.length, isValid: stitches.length > 0, stitches, label: "Vector Extract" };
    } catch(e) {
        console.warn("Simple PDF/AI parse failed", e);
        return { format: 'UNKNOWN', stitchCount: 0, isValid: false, stitches: [] };
    }
};

export const readImageToStitches = async (file: File): Promise<EmbroideryMetadata> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const scale = Math.min(500 / img.width, 500 / img.height);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const stitches: Stitch[] = [];
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let x = 0;
      let y = 0;
      const step = 4;
      for (let py = 0; py < canvas.height; py += step) {
        for (let px = 0; px < canvas.width; px += step) {
          const i = (py * canvas.width + px) * 4;
          if (data[i + 3] > 128) {
             const sx = (px - canvas.width/2) * 2;
             const sy = (py - canvas.height/2) * 2;
             const dist = Math.sqrt(Math.pow(sx - x, 2) + Math.pow(sy - y, 2));
             if (dist > 50) { 
                 stitches.push({ x: sx, y: sy, flags: 1 }); // Jump
             } else if (dist > 2) {
                 stitches.push({ x: sx, y: sy, flags: 0 }); // Normal Stitch
             }
             x = sx; y = sy;
          }
        }
      }
      resolve({ format: 'IMAGE', stitchCount: stitches.length, colors: 1, label: file.name, isValid: true, stitches });
    };
    img.src = URL.createObjectURL(file);
  });
};

// --- 2. Universal Writers (Output) ---

export const writeDst = (stitches: Stitch[], label = "StitchSwitch"): Blob => {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  stitches.forEach(s => {
    minX = Math.min(minX, s.x);
    maxX = Math.max(maxX, s.x);
    minY = Math.min(minY, s.y);
    maxY = Math.max(maxY, s.y);
  });

  if (minX === Infinity) { minX = 0; maxX = 0; minY = 0; maxY = 0; }

  const extXp = Math.round(Math.max(0, maxX)).toString().padEnd(5);
  const extXn = Math.round(Math.abs(Math.min(0, minX))).toString().padEnd(5);
  const extYp = Math.round(Math.max(0, maxY)).toString().padEnd(5);
  const extYn = Math.round(Math.abs(Math.min(0, minY))).toString().padEnd(5);

  const header = new Uint8Array(512);
  const safeLabel = label.slice(0, 16).padEnd(16);
  const count = stitches.length.toString().padEnd(7);
  
  // FIX: Use Unicode \u001A instead of \x1A to prevent bundling errors
  const headerStr = `LA:${safeLabel}\rST:${count}\rCO:  1\r+X:${extXp}\r-X:${extXn}\r+Y:${extYp}\r-Y:${extYn}\rAX:+   0\rAY:+   0\rMX:+   0\rMY:+   0\rPD:******\r\u001A`;
  const headerBytes = new TextEncoder().encode(headerStr);
  header.set(headerBytes);

  const dataBytes: number[] = [];
  let prevX = 0;
  let prevY = 0;

  stitches.forEach(s => {
    let dx = Math.round(s.x - prevX);
    let dy = Math.round(s.y - prevY);
    prevX = Math.round(s.x);
    prevY = Math.round(s.y);

    let b0 = 0, b1 = 0, b2 = 0;
    if (dx >= 41) { b2 |= 0x04; dx -= 81; }
    if (dx <= -41) { b2 |= 0x08; dx += 81; }
    if (dx >= 14) { b1 |= 0x04; dx -= 27; }
    if (dx <= -14) { b1 |= 0x08; dx += 27; }
    if (dx >= 5) { b0 |= 0x04; dx -= 9; }
    if (dx <= -5) { b0 |= 0x08; dx += 9; }
    if (dx >= 2) { b1 |= 0x01; dx -= 3; }
    if (dx <= -2) { b1 |= 0x02; dx += 3; }
    if (dx >= 1) { b0 |= 0x01; dx -= 1; }
    if (dx <= -1) { b0 |= 0x02; dx += 1; }

    if (dy >= 41) { b2 |= 0x20; dy -= 81; }
    if (dy <= -41) { b2 |= 0x10; dy += 81; }
    if (dy >= 14) { b1 |= 0x20; dy -= 27; }
    if (dy <= -14) { b1 |= 0x10; dy += 27; }
    if (dy >= 5) { b0 |= 0x20; dy -= 9; }
    if (dy <= -5) { b0 |= 0x10; dy += 9; }
    if (dy >= 2) { b1 |= 0x80; dy -= 3; }
    if (dy <= -2) { b1 |= 0x40; dy += 3; }
    if (dy >= 1) { b0 |= 0x80; dy -= 1; }
    if (dy <= -1) { b0 |= 0x40; dy += 1; }

    b2 |= 0xF3;
    if (s.flags === 1) b2 = (b2 & ~0x83) | 0x83; // Jump
    if (s.flags === 3) b2 = (b2 & ~0xC3) | 0xC3; // Stop
    if (s.flags === 99) b2 = (b2 & ~0xF3) | 0xF3; // End

    dataBytes.push(b0, b1, b2);
  });

  const fileData = new Uint8Array(header.length + dataBytes.length);
  fileData.set(header);
  fileData.set(dataBytes, 512);
  return new Blob([fileData], { type: 'application/octet-stream' });
};

export const writeRawTernary = (stitches: Stitch[]): Blob => {
    const dataBytes: number[] = [];
    let prevX = 0;
    let prevY = 0;
  
    stitches.forEach(s => {
      let dx = Math.round(s.x - prevX);
      let dy = Math.round(s.y - prevY);
      prevX = Math.round(s.x);
      prevY = Math.round(s.y);
  
      let b0 = 0, b1 = 0, b2 = 0;
      if (dx >= 41) { b2 |= 0x04; dx -= 81; }
      if (dx <= -41) { b2 |= 0x08; dx += 81; }
      if (dx >= 14) { b1 |= 0x04; dx -= 27; }
      if (dx <= -14) { b1 |= 0x08; dx += 27; }
      if (dx >= 5) { b0 |= 0x04; dx -= 9; }
      if (dx <= -5) { b0 |= 0x08; dx += 9; }
      if (dx >= 2) { b1 |= 0x01; dx -= 3; }
      if (dx <= -2) { b1 |= 0x02; dx += 3; }
      if (dx >= 1) { b0 |= 0x01; dx -= 1; }
      if (dx <= -1) { b0 |= 0x02; dx += 1; }
  
      if (dy >= 41) { b2 |= 0x20; dy -= 81; }
      if (dy <= -41) { b2 |= 0x10; dy += 81; }
      if (dy >= 14) { b1 |= 0x20; dy -= 27; }
      if (dy <= -14) { b1 |= 0x10; dy += 27; }
      if (dy >= 5) { b0 |= 0x20; dy -= 9; }
      if (dy <= -5) { b0 |= 0x10; dy += 9; }
      if (dy >= 2) { b1 |= 0x80; dy -= 3; }
      if (dy <= -2) { b1 |= 0x40; dy += 3; }
      if (dy >= 1) { b0 |= 0x80; dy -= 1; }
      if (dy <= -1) { b0 |= 0x40; dy += 1; }
  
      b2 |= 0xF3;
      if (s.flags === 1) b2 = (b2 & ~0x83) | 0x83;
      if (s.flags === 3) b2 = (b2 & ~0xC3) | 0xC3;
      if (s.flags === 99) b2 = (b2 & ~0xF3) | 0xF3;
  
      dataBytes.push(b0, b1, b2);
    });
  
    return new Blob([new Uint8Array(dataBytes)], { type: 'application/octet-stream' });
};

export const writeTernaryWithHeader = (stitches: Stitch[], format: string): Blob => {
    return writeDst(stitches, format.toUpperCase());
}

export const writeExp = (stitches: Stitch[]): Blob => {
  const data: number[] = [];
  let prevX = 0;
  let prevY = 0;

  stitches.forEach(s => {
    if (s.flags === 1) { data.push(0x80, 0x04); }
    else if (s.flags === 3) { data.push(0x80, 0x80); }
    else if (s.flags === 2) { data.push(0x80, 0x01); }
    else {
      let dx = Math.round(s.x - prevX);
      let dy = Math.round(s.y - prevY);
      dx = Math.max(-127, Math.min(127, dx));
      dy = Math.max(-127, Math.min(127, dy));
      data.push(dx & 0xFF, dy & 0xFF);
    }
    prevX = s.x;
    prevY = s.y;
  });
  return new Blob([new Uint8Array(data)], { type: 'application/octet-stream' });
};

export const writeJef = (stitches: Stitch[]): Blob => {
  // JEF Header requires precise extents to avoid machine rejection
  let minX = 100000, maxX = -100000, minY = 100000, maxY = -100000;
  stitches.forEach(s => {
    if(s.x < minX) minX = s.x;
    if(s.x > maxX) maxX = s.x;
    if(s.y < minY) minY = s.y;
    if(s.y > maxY) maxY = s.y;
  });

  const offset = 116; 
  const header = new Uint8Array(offset);
  const view = new DataView(header.buffer);
  
  // Standard JEF Header layout
  view.setInt32(0, 116, true); // Offset to Stitch Data
  
  // Date/Time (Dummy values for now)
  const now = new Date();
  const dateStr = `${now.getFullYear()}${('0'+(now.getMonth()+1)).slice(-2)}${('0'+now.getDate()).slice(-2)}${('0'+now.getHours()).slice(-2)}${('0'+now.getMinutes()).slice(-2)}${('0'+now.getSeconds()).slice(-2)}`;
  for(let i=0; i<14; i++) header[4+i] = dateStr.charCodeAt(i);

  view.setInt32(24, 1, true); // Thread Colors (Default 1 to prevent empty error)
  view.setInt32(28, stitches.length, true); 
  view.setInt32(32, 13, true); // Hoop Size (Default standard)

  // Extents (Crucial for Janome)
  view.setInt32(36, Math.abs(Math.round(maxX)), true); 
  view.setInt32(40, Math.abs(Math.round(minY)), true); 
  view.setInt32(44, Math.abs(Math.round(minX)), true); 
  view.setInt32(48, Math.abs(Math.round(maxY)), true);
  
  // Distance from center
  view.setInt32(52, Math.abs(Math.round(maxX)), true); 
  view.setInt32(56, Math.abs(Math.round(minY)), true); 
  view.setInt32(60, Math.abs(Math.round(minX)), true); 
  view.setInt32(64, Math.abs(Math.round(maxY)), true);

  const data: number[] = [];
  let prevX = 0;
  let prevY = 0;
  
  stitches.forEach(s => {
    let dx = Math.round(s.x - prevX);
    let dy = Math.round(s.y - prevY);
    if (s.flags === 3) { data.push(0x80, 0x01); }
    else if (s.flags === 1) { data.push(0x80, 0x02); }
    else {
      data.push(dx & 0xFF, (-dy) & 0xFF); 
    }
    prevX = s.x;
    prevY = s.y;
  });
  data.push(0x80, 0x10);

  return new Blob([header, new Uint8Array(data)], { type: 'application/octet-stream' });
};

const encodePecData = (stitches: Stitch[]): number[] => {
  const stitchData: number[] = [];
  let prevX = 0;
  let prevY = 0;
  
  stitches.forEach(s => {
    let dx = Math.round(s.x - prevX);
    let dy = Math.round(s.y - prevY);
    
    if (s.flags === 1) { stitchData.push(0x90, 0x20); }
    else if (s.flags === 3) { stitchData.push(0x90, 0x30); }
    else {
      if (dx > 63 || dx < -64 || dy > 63 || dy < -64) {
         stitchData.push(0x90, 0x20); 
      } else {
         stitchData.push(dx & 0xFF, dy & 0xFF);
      }
    }
    prevX = s.x;
    prevY = s.y;
  });
  stitchData.push(0xFF);
  return stitchData;
};

const generatePecHeader = (stitches: Stitch[], label: string): Uint8Array => {
  const header = new Uint8Array(512); 
  const safeLabel = label.slice(0, 16).padEnd(16);
  const labelBytes = new TextEncoder().encode(`LA:${safeLabel}`);
  header.set(labelBytes);

  let colorChanges = 0;
  stitches.forEach(s => { if (s.flags === 3) colorChanges++; });
  
  const count = Math.min(colorChanges + 1, 255);
  header[48] = count; 

  for (let i = 0; i < count; i++) {
    header[49 + i] = BROTHER_COLORS[i % BROTHER_COLORS.length];
  }
  
  // Calculate Graphics Extents for Brother Preview
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  stitches.forEach(s => {
      if (s.x < minX) minX = s.x;
      if (s.x > maxX) maxX = s.x;
      if (s.y < minY) minY = s.y;
      if (s.y > maxY) maxY = s.y;
  });
  
  // Set Graphics Extents (Byte 532 approx in full file, but here relative to PEC block start)
  // Simplified for robustness: standard PEC headers are mostly ignored by machines except for color/stitch count
  // but sophisticated machines read the preview block. We leave the preview block blank (0x00) which is valid standard.

  return header;
};

export const writePec = (stitches: Stitch[], label="StitchSwitch"): Blob => {
  const header = generatePecHeader(stitches, label);
  const stitchData = encodePecData(stitches);
  const final = new Uint8Array(header.length + stitchData.length);
  final.set(header);
  final.set(new Uint8Array(stitchData), 512);
  return new Blob([final], { type: 'application/octet-stream' });
}

export const writePes = (stitches: Stitch[]): Blob => {
  const pesHeaderStr = "#PES0001";
  const pesHeader = new TextEncoder().encode(pesHeaderStr);
  const pecHeader = generatePecHeader(stitches, "PES-Convert");
  const stitchData = encodePecData(stitches);
  
  const final = new Uint8Array(512 + 512 + stitchData.length);
  final.set(pesHeader, 0);
  final.set([0x23, 0x50, 0x45, 0x43], 512);
  final.set(pecHeader.slice(4), 516); 
  
  final.set(new Uint8Array(stitchData), 512 + 512);
  return new Blob([final], { type: 'application/octet-stream' });
};

export const writeXxx = (stitches: Stitch[]): Blob => {
  const header = new Uint8Array(0x100); 
  const view = new DataView(header.buffer);
  
  // CRITICAL UPDATE: Calculate and set metadata for Singer compatibility
  const stitchCount = stitches.length;
  let colorCount = 1;
  stitches.forEach(s => { if (s.flags === 3) colorCount++; });

  // Standard Singer Offsets
  view.setUint32(39, stitchCount, true); // Offset 0x27
  view.setUint16(45, colorCount, true);  // Offset 0x2D

  // Extents calculation for header
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  stitches.forEach(s => {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.y < minY) minY = s.y;
    if (s.y > maxY) maxY = s.y;
  });
  
  // Approximate Width/Height at 0x19 and 0x1B
  view.setUint16(25, Math.round((maxX - minX)), true);
  view.setUint16(27, Math.round((maxY - minY)), true);

  const data: number[] = [];
  let prevX = 0;
  let prevY = 0;
  stitches.forEach(s => {
    let dx = Math.round(s.x - prevX);
    let dy = Math.round(s.y - prevY);
    if (s.flags === 1 || s.flags === 3) {
       data.push(0x7E, 0x01); 
    } else {
       data.push(dx & 0xFF, dy & 0xFF);
    }
    prevX = s.x;
    prevY = s.y;
  });
  return new Blob([header, new Uint8Array(data)], { type: 'application/octet-stream' });
};

export const writePcs = (stitches: Stitch[]): Blob => {
  const header = new Uint8Array(128); 
  const view = new DataView(header.buffer);
  
  // PCS requires strict hoop size definitions
  // 0 = 80x80 (PCM)
  // 1 = 115x120 (PCS)
  view.setUint16(0, 1, true); // Version
  view.setUint16(2, stitches.length, true); 
  
  const data: number[] = [];
  let prevX = 0;
  let prevY = 0;
  stitches.forEach(s => {
    let dx = Math.round(s.x - prevX);
    let dy = Math.round(s.y - prevY);
    if (s.flags === 3) { 
        // Color - PCS handles colors via header usually, this is simplified
    } else {
        dx = Math.max(-127, Math.min(127, dx));
        dy = Math.max(-127, Math.min(127, dy));
        data.push(dx & 0xFF, dy & 0xFF);
    }
    prevX = s.x;
    prevY = s.y;
  });
  return new Blob([header, new Uint8Array(data)], { type: 'application/octet-stream' });
};

// CSD Writer: Uses signed 8-bit coords, similar to PCS/EXP but with specific header
export const writeCsd = (stitches: Stitch[]): Blob => {
    const header = new Uint8Array(16); // Basic 16 byte header
    const data: number[] = [];
    let prevX = 0;
    let prevY = 0;
    
    // CSD Signature
    header.set([0x7C, 0x00, 0x00, 0x00]); 

    stitches.forEach(s => {
        let dx = Math.round(s.x - prevX);
        let dy = Math.round(s.y - prevY);
        
        if (s.flags === 3) {
            // Color Change
            data.push(0x80, 0x01);
        } else if (s.flags === 1) {
            // Jump
            data.push(0x80, 0x02); // Generic jump code often used in simple CSD parsers
        } else {
            dx = Math.max(-127, Math.min(127, dx));
            dy = Math.max(-127, Math.min(127, dy));
            data.push(dx & 0xFF, dy & 0xFF);
        }
        prevX = s.x;
        prevY = s.y;
    });
    
    return new Blob([header, new Uint8Array(data)], { type: 'application/octet-stream' });
};

export const writeSew = (stitches: Stitch[]): Blob => {
  const header = new Uint8Array(0x600); 
  const data: number[] = [];
  let prevX = 0;
  let prevY = 0;
  stitches.forEach(s => {
    let dx = Math.round(s.x - prevX);
    let dy = Math.round(s.y - prevY);
    dx = Math.max(-127, Math.min(127, dx));
    dy = Math.max(-127, Math.min(127, dy));
    data.push(dx & 0xFF, dy & 0xFF);
    prevX = s.x;
    prevY = s.y;
  });
  return new Blob([header, new Uint8Array(data)], { type: 'application/octet-stream' });
};

export const writeHus = (stitches: Stitch[]): Blob => {
    // HUS Requires Extents calculation in Header
    const header = new Uint8Array(42); // Standard HUS Header size
    const view = new DataView(header.buffer);
    
    view.setInt32(0, 0x00C8AF5B, true); // Magic Number
    view.setInt16(4, stitches.length, true);

    let minX = 0, maxX = 0, minY = 0, maxY = 0;
    stitches.forEach(s => {
        if (s.x < minX) minX = s.x;
        if (s.x > maxX) maxX = s.x;
        if (s.y < minY) minY = s.y;
        if (s.y > maxY) maxY = s.y;
    });

    view.setInt16(6, Math.round(maxX), true);
    view.setInt16(8, Math.round(minY), true); // HUS Y is inverted in some viewers
    view.setInt16(10, Math.round(minX), true);
    view.setInt16(12, Math.round(maxY), true);

    const expBlob = writeExp(stitches);
    return new Blob([header, expBlob], { type: 'application/octet-stream' });
}

export const writeVip = (stitches: Stitch[]): Blob => {
    const header = new Uint8Array(512); 
    const stitchData = writeExp(stitches);
    return new Blob([header, stitchData], { type: 'application/octet-stream' });
}

export const writeDxf = (stitches: Stitch[]): Blob => {
  let content = "0\nSECTION\n2\nENTITIES\n";
  if (stitches.length > 0) {
      content += "0\nLWPOLYLINE\n100\nAcDbEntity\n100\nAcDbPolyline\n";
      content += `90\n${stitches.length}\n`; 
      content += "70\n0\n"; 
      stitches.forEach(s => {
          content += `10\n${s.x / 10}\n20\n${s.y / 10}\n`; 
      });
  }
  content += "0\nENDSEC\n0\nEOF";
  return new Blob([content], { type: 'application/dxf' });
};

export const writePlt = (stitches: Stitch[]): Blob => {
  let content = "IN;SP1;";
  stitches.forEach(s => {
    content += `${s.flags > 0 ? 'PU' : 'PD'}${Math.round(s.x)},${Math.round(s.y)};`;
  });
  return new Blob([content], { type: 'text/plain' });
};

export const writeSvg = (stitches: Stitch[]): Blob => {
  if (stitches.length === 0) return new Blob(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], { type: 'image/svg+xml' });
  const minX = Math.min(...stitches.map(s => s.x));
  const minY = Math.min(...stitches.map(s => s.y));
  const maxX = Math.max(...stitches.map(s => s.x));
  const maxY = Math.max(...stitches.map(s => s.y));
  let path = `M ${stitches[0].x} ${stitches[0].y} `;
  stitches.forEach(s => {
    path += `${s.flags > 0 ? 'M' : 'L'} ${s.x} ${s.y} `;
  });
  const svg = `<svg viewBox="${minX-10} ${minY-10} ${maxX-minX+20} ${maxY-minY+20}" xmlns="http://www.w3.org/2000/svg">
    <path d="${path}" stroke="#0ea5e9" stroke-width="2" fill="none" />
  </svg>`;
  return new Blob([svg], { type: 'image/svg+xml' });
};

export const writeImage = async (stitches: Stitch[], type: 'image/png' | 'image/jpeg'): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  if (stitches.length === 0) return new Blob([''], {type});
  const minX = Math.min(...stitches.map(s => s.x));
  const minY = Math.min(...stitches.map(s => s.y));
  const maxX = Math.max(...stitches.map(s => s.x));
  const maxY = Math.max(...stitches.map(s => s.y));
  canvas.width = Math.max(100, (maxX - minX) * 0.5 + 40);
  canvas.height = Math.max(100, (maxY - minY) * 0.5 + 40);
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Blob([''], {type});
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(-minX*0.5 + 20, -minY*0.5 + 20);
  ctx.scale(0.5, 0.5);
  ctx.beginPath();
  ctx.moveTo(stitches[0].x, stitches[0].y);
  stitches.forEach(s => {
    if (s.flags === 0) ctx.lineTo(s.x, s.y);
    else ctx.moveTo(s.x, s.y);
  });
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.stroke();
  return new Promise(resolve => canvas.toBlob(blob => resolve(blob!), type));
};

export const generatePreviewImage = async (stitches: Stitch[]): Promise<string> => {
  if (stitches.length === 0) return "";
  
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  stitches.forEach(s => {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.y < minY) minY = s.y;
    if (s.y > maxY) maxY = s.y;
  });

  const width = Math.max(10, maxX - minX);
  const height = Math.max(10, maxY - minY);
  
  const canvas = document.createElement('canvas');
  const SIZE = 500;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return "";

  const scale = Math.min((SIZE - 40) / width, (SIZE - 40) / height);
  
  ctx.fillStyle = '#f8fafc'; 
  ctx.fillRect(0, 0, SIZE, SIZE);
  
  ctx.translate(SIZE / 2, SIZE / 2);
  ctx.scale(scale, scale);
  ctx.translate(-(minX + width/2), -(minY + height/2)); 

  ctx.beginPath();
  ctx.moveTo(stitches[0].x, stitches[0].y);
  
  stitches.forEach(s => {
    if (s.flags === 0) {
        // Normal Stitch
        ctx.lineTo(s.x, s.y);
    } else {
        // Jump/Trim/Stop - Move without drawing to simulate "Trimmed" view
        ctx.moveTo(s.x, s.y);
    }
  });
  
  ctx.strokeStyle = '#0284c7'; 
  ctx.lineWidth = 1.5 / scale; 
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  return new Promise(resolve => canvas.toBlob(blob => resolve(URL.createObjectURL(blob!)), 'image/png'));
};

export const writeCsv = (stitches: Stitch[]): Blob => {
  let csv = "X,Y,Command\n";
  stitches.forEach(s => {
    let cmd = "Stitch";
    if (s.flags === 1) cmd = "Jump";
    if (s.flags === 2) cmd = "Trim";
    if (s.flags === 3) cmd = "Stop";
    csv += `${s.x},${s.y},${cmd}\n`;
  });
  return new Blob([csv], { type: 'text/csv' });
};

export const writeTxt = (stitches: Stitch[]): Blob => {
  let txt = "";
  stitches.forEach(s => {
    txt += `${s.x} ${s.y}\n`;
  });
  return new Blob([txt], { type: 'text/plain' });
};

// --- 3. Main Processor ---

export const analyzeEmbroideryFile = async (file: File): Promise<EmbroideryMetadata> => {
  const name = file.name.toLowerCase();
  
  if (name.match(/\.(jpg|jpeg|png|bmp)$/)) return readImageToStitches(file);
  if (name.endsWith('.svg')) return readSvg(await file.text());
  if (name.match(/\.(dxf|plt|hqf|iqp|qcc|csv|txt)$/)) return readVectorText(await file.text(), name.split('.').pop()!.toUpperCase());
  if (name.match(/\.(pdf|ai|eps|cdr)$/)) return readPdfAi(file);

  const buffer = await file.arrayBuffer();
  
  if (name.match(/\.(dst|dsb|tap|inb|10o|ksm)$/)) return readDst(buffer);
  if (name.match(/\.(t01|u01|z00|dat|stx)$/)) return readTape(buffer);
  if (name.match(/\.(exp|cnd)$/)) return readExp(buffer);
  if (name.match(/\.(pes)$/)) return readPes(buffer);
  if (name.match(/\.(pec)$/)) return readPec(buffer);
  if (name.match(/\.(phc)$/)) return readPhc(buffer);
  if (name.match(/\.(sew)$/)) return readSew(buffer); // Explicit SEW reader
  if (name.match(/\.(jef|jef-plus)$/)) return readJef(buffer); 
  if (name.match(/\.(pcs|pcd|pcm)$/)) return readPcs(buffer);
  if (name.match(/\.(vp3|vip|shv)$/)) return readVip(buffer); 
  if (name.match(/\.(hus)$/)) return readHus(buffer);
  if (name.match(/\.(xxx|csd)$/)) return readXxx(buffer);
  if (name.match(/\.(emb|art|emd)$/)) return readDst(buffer); 

  return { format: 'UNKNOWN', stitchCount: 0, isValid: true, stitches: [], label: file.name };
};

export const performRealConversion = async (file: File, targetFormat: string): Promise<{ url: string; filename: string; stitches: Stitch[] }> => {
  const metadata = await analyzeEmbroideryFile(file);
  if (!metadata.isValid || metadata.stitches.length === 0) {
      throw new Error(`Could not parse source file: ${file.name}. Format might be unsupported or file is empty.`);
  }

  let blob: Blob;
  const tf = targetFormat.toLowerCase();

  const cleanData = cleanStitches(metadata.stitches);

  const homeFormats = ['jef', 'pes', 'pec', 'phc', 'sew', 'pcs', 'vp3', 'vip', 'hus', 'xxx', 'jef-plus', 'csd', 'emd'];
  let finalStitches = cleanData;
  
  if (homeFormats.includes(tf)) {
      finalStitches = centerStitches(cleanData);
  }

  // --- OUTPUT WRITER ROUTING (COMPLETE MAP) ---

  // 1. Vector / Image / Data / Quilting (Vector Path)
  if (['dxf', 'hqf', 'iqp', 'qcc'].includes(tf)) blob = writeDxf(finalStitches);
  else if (tf === 'plt') blob = writePlt(finalStitches);
  else if (['svg', 'ai', 'pdf', 'eps', 'cdr'].includes(tf)) blob = writeSvg(finalStitches);
  else if (tf === 'png') blob = await writeImage(finalStitches, 'image/png');
  else if (['jpg', 'jpeg', 'bmp'].includes(tf)) blob = await writeImage(finalStitches, 'image/jpeg');
  else if (tf === 'csv') blob = writeCsv(finalStitches);
  else if (tf === 'txt') blob = writeTxt(finalStitches);

  // 2. Home Stitch
  else if (tf === 'pes') blob = writePes(finalStitches);
  else if (tf === 'phc') blob = writePes(finalStitches); // Map PHC to PES structure
  else if (tf === 'pec') blob = writePec(finalStitches);
  else if (['jef', 'jef-plus', 'emd'].includes(tf)) blob = writeJef(finalStitches);
  else if (tf === 'sew') blob = writeSew(finalStitches);
  else if (['xxx'].includes(tf)) blob = writeXxx(finalStitches);
  else if (['pcs', 'pcm', 'pcd'].includes(tf)) blob = writePcs(finalStitches); 
  else if (tf === 'csd') blob = writeCsd(finalStitches);
  
  // 3. Legacy / Wrappers
  else if (tf === 'hus') blob = writeHus(finalStitches);
  else if (['vip', 'vp3', 'shv'].includes(tf)) blob = writeVip(finalStitches); // Map modern Viking to VIP

  // 4. Industrial / Universal
  else if (['exp', 'cnd', 'art', 'stx'].includes(tf)) blob = writeExp(finalStitches); // Exp is robust fallback for object formats
  // T01 is a tape dump, usually raw commands, no header.
  else if (['t01'].includes(tf)) blob = writeRawTernary(finalStitches); 
  // Z00, U01, DAT usually work best as DST-flavored files (Ternary + Header) on modern machines if native encoding isn't available.
  else if (['dsb', 'tap', 'inb', '10o', 'emb', 'u01', 'dat', 'z00'].includes(tf)) blob = writeTernaryWithHeader(finalStitches, tf); 
  
  else blob = writeDst(finalStitches, metadata.label); // Default Industrial (DST)

  const url = URL.createObjectURL(blob);
  const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
  return { url, filename: `${nameWithoutExt}-converted.${targetFormat}`, stitches: finalStitches };
};
