/* ==========================================================================
   qr.js — 純原生離線 SVG QR Code 產生器 (Byte Mode, Error Correction M)
   支援 Version 1–10（最多約 213 bytes UTF-8），完全不依賴外部網路 API。
   提供全域函式：window.renderQrSvg(text, size)
   ========================================================================== */
(function (global) {
  'use strict';

  // GF(256) exp / log tables (primitive poly 0x11d)
  const EXP = new Array(512);
  const LOG = new Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function polyMul(p, q) {
    const res = new Array(p.length + q.length - 1).fill(0);
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < q.length; j++) {
        res[i + j] ^= gfMul(p[i], q[j]);
      }
    }
    return res;
  }

  function rsGeneratorPoly(degree) {
    let g = [1];
    for (let i = 0; i < degree; i++) {
      g = polyMul(g, [1, EXP[i]]);
    }
    return g;
  }

  function rsComputeEC(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const msg = data.concat(new Array(ecCount).fill(0));
    for (let i = 0; i < data.length; i++) {
      const factor = msg[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          msg[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return msg.slice(data.length);
  }

  // Version 1–10 Error Correction Level M specs:
  // [ecPerBlock, g1Blocks, g1DataCW, g2Blocks, g2DataCW, alignmentCenters]
  const SPECS_M = {
    1:  [10, 1, 16, 0, 0,  []],
    2:  [16, 1, 28, 0, 0,  [6, 18]],
    3:  [26, 1, 44, 0, 0,  [6, 22]],
    4:  [18, 2, 32, 0, 0,  [6, 26]],
    5:  [24, 2, 43, 0, 0,  [6, 30]],
    6:  [16, 4, 27, 0, 0,  [6, 34]],
    7:  [18, 4, 31, 0, 0,  [6, 22, 38]],
    8:  [22, 2, 38, 2, 39, [6, 24, 42]],
    9:  [22, 3, 36, 2, 37, [6, 26, 46]],
    10: [26, 4, 43, 1, 44, [6, 28, 50]],
  };

  // Format information strings for EC Level M (00) + masks 0..7 (already XORed with 0x5412)
  const FORMAT_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b,
    0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // Version info (18-bit BCH) for versions 7..10
  const VERSION_INFO = {
    7:  0x07c94,
    8:  0x085bc,
    9:  0x09a99,
    10: 0x0a4d3,
  };

  function toUtf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c < 0xdc00 && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        out.push(
          0xe0 | (c >> 12),
          0x80 | ((c >> 6) & 0x3f),
          0x80 | (c & 0x3f)
        );
      }
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const s = SPECS_M[v];
      const totalDataCW = s[1] * s[2] + s[3] * s[4];
      const countBits = v <= 9 ? 8 : 16;
      const capBytes = Math.floor((totalDataCW * 8 - 4 - countBits) / 8);
      if (byteLen <= capBytes) return v;
    }
    throw new Error('QR data too long (max ~213 bytes)');
  }

  function buildCodewords(bytes, version) {
    const [ecPerBlock, g1B, g1D, g2B, g2D] = SPECS_M[version];
    const totalDataCW = g1B * g1D + g2B * g2D;
    const countBits = version <= 9 ? 8 : 16;

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, countBits);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = totalDataCW * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCW = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dataCW.push(byte);
    }

    const pads = [0xec, 0x11];
    let p = 0;
    while (dataCW.length < totalDataCW) {
      dataCW.push(pads[p++ % 2]);
    }

    // Split into blocks and generate RS EC
    const blocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1B; i++) {
      const b = dataCW.slice(offset, offset + g1D);
      blocks.push(b);
      ecBlocks.push(rsComputeEC(b, ecPerBlock));
      offset += g1D;
    }
    for (let i = 0; i < g2B; i++) {
      const b = dataCW.slice(offset, offset + g2D);
      blocks.push(b);
      ecBlocks.push(rsComputeEC(b, ecPerBlock));
      offset += g2D;
    }

    // Interleave data codewords
    const out = [];
    const maxDataLen = Math.max(g1D, g2D);
    for (let i = 0; i < maxDataLen; i++) {
      for (const b of blocks) {
        if (i < b.length) out.push(b[i]);
      }
    }
    // Interleave EC codewords
    for (let i = 0; i < ecPerBlock; i++) {
      for (const e of ecBlocks) {
        out.push(e[i]);
      }
    }
    return out;
  }

  function makeMatrix(version) {
    const size = version * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(0));
    const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

    const setMod = (r, c, val, isRes = true) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      mod[r][c] = val ? 1 : 0;
      if (isRes) reserved[r][c] = true;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const val = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setMod(r, c, val, true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const centers = SPECS_M[version][5];
    for (const r of centers) {
      for (const c of centers) {
        if (reserved[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const val = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(r + dr, c + dc, val, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!reserved[6][i]) setMod(6, i, i % 2 === 0, true);
      if (!reserved[i][6]) setMod(i, 6, i % 2 === 0, true);
    }

    // Dark module
    setMod(4 * version + 9, 8, 1, true);

    // Reserve format info
    for (let i = 0; i < 9; i++) {
      if (!reserved[8][i]) reserved[8][i] = true;
      if (!reserved[i][8]) reserved[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = true;
      reserved[size - 1 - i][8] = true;
    }

    // Version info for >= 7
    if (version >= 7) {
      const vi = VERSION_INFO[version];
      for (let i = 0; i < 18; i++) {
        const bit = (vi >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setMod(r, c, bit, true);
        setMod(c, r, bit, true);
      }
    }

    return { mod, reserved, size };
  }

  function applyMaskCond(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function writeFormatBits(mod, size, mask) {
    const bits = FORMAT_M[mask];
    const getBit = (i) => (bits >> i) & 1;
    // Around top-left
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      const [r, c] = coords1[i];
      mod[r][c] = getBit(14 - i);
    }
    // Bottom-left and top-right
    for (let i = 0; i < 7; i++) {
      mod[size - 1 - i][8] = getBit(14 - i);
    }
    for (let i = 0; i < 8; i++) {
      mod[8][size - 8 + i] = getBit(7 - i);
    }
  }

  function placeData(matrix, codewords, mask) {
    const { size, reserved } = matrix;
    const mod = matrix.mod.map((row) => row.slice());
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    const nextBit = () => {
      if (bitIdx >= totalBits) return 0;
      const b = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
      bitIdx++;
      return b;
    };

    let up = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = up ? size - 1 - i : i;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!reserved[r][c]) {
            const bit = nextBit();
            mod[r][c] = applyMaskCond(mask, r, c) ? bit ^ 1 : bit;
          }
        }
      }
      up = !up;
    }

    writeFormatBits(mod, size, mask);
    return mod;
  }

  function penaltyScore(mod, size) {
    let score = 0;
    // Rule 1: runs of 5+
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mod[r][c] === mod[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mod[r][c] === mod[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mod[r][c];
        if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) score += 3;
      }
    }
    // Rule 3: finder-like patterns
    const pat1 = '10111010000';
    const pat2 = '00001011101';
    for (let r = 0; r < size; r++) {
      const rowStr = mod[r].join('');
      let idx = -1;
      while ((idx = rowStr.indexOf(pat1, idx + 1)) !== -1) score += 40;
      idx = -1;
      while ((idx = rowStr.indexOf(pat2, idx + 1)) !== -1) score += 40;
    }
    for (let c = 0; c < size; c++) {
      let colStr = '';
      for (let r = 0; r < size; r++) colStr += mod[r][c];
      let idx = -1;
      while ((idx = colStr.indexOf(pat1, idx + 1)) !== -1) score += 40;
      idx = -1;
      while ((idx = colStr.indexOf(pat2, idx + 1)) !== -1) score += 40;
    }
    // Rule 4: balance
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) dark += mod[r][c];
    }
    const pct = (dark * 100) / (size * size);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    score += k * 10;
    return score;
  }

  function generateMatrix(text) {
    const bytes = toUtf8Bytes(String(text || ''));
    const version = pickVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    const base = makeMatrix(version);
    let bestMod = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const cand = placeData(base, codewords, m);
      const sc = penaltyScore(cand, base.size);
      if (sc < bestScore) {
        bestScore = sc;
        bestMod = cand;
      }
    }
    return { mod: bestMod, size: base.size };
  }

  function renderQrSvg(text, pixelSize) {
    const px = pixelSize || 240;
    const margin = 3;
    const { mod, size } = generateMatrix(text);
    const vb = size + margin * 2;
    let paths = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mod[r][c]) {
          paths += `M${c + margin},${r + margin}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${vb}" height="${vb}" fill="#ffffff"/><path d="${paths}" fill="#1a1714"/></svg>`;
  }

  global.renderQrSvg = renderQrSvg;
})(window);
