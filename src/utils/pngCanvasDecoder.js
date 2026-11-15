const decodedPngCache = new Map();

export function parseDataUri(dataUri) {
  const commaIdx = dataUri.indexOf(',');
  if (!dataUri.startsWith('data:') || commaIdx === -1) return null;
  const header = dataUri.slice(5, commaIdx);
  if (!header.includes(';base64')) return null;
  const mime = header.split(';')[0] || 'application/octet-stream';
  const bin = atob(dataUri.slice(commaIdx + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { mime, bytes };
}

function readU32BE(bytes, offset) {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

const LEN_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131,
  163, 195, 227, 258
];
const LEN_EXTRA = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0
];
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537,
  2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577
];
const DIST_EXTRA = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13
];
const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

function buildHuffman(lengths) {
  let maxBits = 0;
  const count = new Int32Array(16);
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i];
    if (len > 0) {
      count[len]++;
      if (len > maxBits) maxBits = len;
    }
  }
  const firstCode = new Int32Array(16);
  const offsets = new Int32Array(16);
  let code = 0;
  let total = 0;
  for (let bits = 1; bits <= maxBits; bits++) {
    code = (code + count[bits - 1]) << 1;
    firstCode[bits] = code;
    offsets[bits] = total;
    total += count[bits];
  }
  const nextOffset = offsets.slice();
  const syms = new Int32Array(total);
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i];
    if (len > 0) {
      syms[nextOffset[len]++] = i;
    }
  }
  return { maxBits, firstCode, count, offsets, syms };
}

const FIXED_LIT_TREE = (() => {
  const lens = new Uint8Array(288);
  lens.fill(8, 0, 144);
  lens.fill(9, 144, 256);
  lens.fill(7, 256, 280);
  lens.fill(8, 280, 288);
  return buildHuffman(lens);
})();

const FIXED_DIST_TREE = (() => {
  const lens = new Uint8Array(32);
  lens.fill(5);
  return buildHuffman(lens);
})();

export function inflateZlibPure(compressedBytes, expectedHint = 32768) {
  if (compressedBytes.length < 6) {
    throw new Error('Truncated zlib stream');
  }
  const cmf = compressedBytes[0];
  const flg = compressedBytes[1];
  if ((cmf & 0x0f) !== 8 || ((cmf << 8) | flg) % 31 !== 0) {
    throw new Error('Invalid zlib header');
  }

  let bytePos = (flg & 0x20) !== 0 ? 6 : 2;
  let bitBuf = 0;
  let bitCount = 0;

  const ensure = (n) => {
    while (bitCount < n) {
      if (bytePos >= compressedBytes.length) {
        throw new Error('Unexpected end of deflate stream');
      }
      bitBuf |= compressedBytes[bytePos++] << bitCount;
      bitCount += 8;
    }
  };

  const readBits = (n) => {
    if (n === 0) return 0;
    ensure(n);
    const val = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n;
    bitCount -= n;
    return val;
  };

  const readBit = () => {
    ensure(1);
    const b = bitBuf & 1;
    bitBuf >>>= 1;
    bitCount -= 1;
    return b;
  };

  const decodeSym = (tree) => {
    let code = 0;
    for (let len = 1; len <= tree.maxBits; len++) {
      code = (code << 1) | readBit();
      const idx = code - tree.firstCode[len];
      if (idx >= 0 && idx < tree.count[len]) {
        return tree.syms[tree.offsets[len] + idx];
      }
    }
    throw new Error('Invalid Huffman symbol');
  };

  let out = new Uint8Array(Math.max(1024, expectedHint));
  let outPos = 0;

  const ensureOut = (extra) => {
    if (outPos + extra <= out.length) return;
    let nextCap = out.length * 2;
    while (nextCap < outPos + extra) nextCap *= 2;
    const grown = new Uint8Array(nextCap);
    grown.set(out.subarray(0, outPos));
    out = grown;
  };

  let bfinal = 0;
  do {
    bfinal = readBits(1);
    const btype = readBits(2);
    if (btype === 0) {
      bitBuf = 0;
      bitCount = 0;
      if (bytePos + 4 > compressedBytes.length) throw new Error('Truncated stored block');
      const len = compressedBytes[bytePos] | (compressedBytes[bytePos + 1] << 8);
      const nlen = compressedBytes[bytePos + 2] | (compressedBytes[bytePos + 3] << 8);
      bytePos += 4;
      if ((len ^ 0xffff) !== nlen) throw new Error('Corrupt stored block length');
      if (bytePos + len > compressedBytes.length) throw new Error('Truncated stored block data');
      ensureOut(len);
      out.set(compressedBytes.subarray(bytePos, bytePos + len), outPos);
      bytePos += len;
      outPos += len;
    } else if (btype === 1 || btype === 2) {
      let litTree = FIXED_LIT_TREE;
      let distTree = FIXED_DIST_TREE;
      if (btype === 2) {
        const hlit = readBits(5) + 257;
        const hdist = readBits(5) + 1;
        const hclen = readBits(4) + 4;
        const clLens = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) {
          clLens[CL_ORDER[i]] = readBits(3);
        }
        const clTree = buildHuffman(clLens);
        const totalLens = hlit + hdist;
        const allLens = new Uint8Array(totalLens);
        let idx = 0;
        while (idx < totalLens) {
          const sym = decodeSym(clTree);
          if (sym < 16) {
            allLens[idx++] = sym;
          } else if (sym === 16) {
            if (idx === 0) throw new Error('Invalid repeat in code lengths');
            const rep = 3 + readBits(2);
            const prev = allLens[idx - 1];
            for (let r = 0; r < rep && idx < totalLens; r++) allLens[idx++] = prev;
          } else {
            const rep = (sym === 17 ? 3 : 11) + readBits(sym === 17 ? 3 : 7);
            for (let r = 0; r < rep && idx < totalLens; r++) allLens[idx++] = 0;
          }
        }
        litTree = buildHuffman(allLens.subarray(0, hlit));
        distTree = buildHuffman(allLens.subarray(hlit));
      }

      for (;;) {
        const sym = decodeSym(litTree);
        if (sym < 256) {
          ensureOut(1);
          out[outPos++] = sym;
        } else if (sym === 256) {
          break;
        } else {
          const lenIdx = sym - 257;
          if (lenIdx >= LEN_BASE.length) throw new Error('Invalid length symbol');
          const length = LEN_BASE[lenIdx] + readBits(LEN_EXTRA[lenIdx]);
          const dsym = decodeSym(distTree);
          if (dsym >= DIST_BASE.length) throw new Error('Invalid distance symbol');
          const dist = DIST_BASE[dsym] + readBits(DIST_EXTRA[dsym]);
          if (dist > outPos) throw new Error('Invalid distance backreference');
          ensureOut(length);
          for (let k = 0; k < length; k++) {
            out[outPos] = out[outPos - dist];
            outPos++;
          }
        }
      }
    } else {
      throw new Error('Reserved deflate block type');
    }
  } while (!bfinal);

  return out.subarray(0, outPos);
}

async function inflateZlib(compressedBytes, expectedHint = 32768) {
  if (typeof DecompressionStream !== 'undefined' && typeof Response !== 'undefined') {
    try {
      const stream = new Blob([compressedBytes])
        .stream()
        .pipeThrough(new DecompressionStream('deflate'));
      const buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    } catch {
      // Fallback to pure-JS RFC1951 inflater when DecompressionStream/Blob stream is blocked
    }
  }
  return inflateZlibPure(compressedBytes, expectedHint);
}

export async function decodePngBytes(bytes) {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== sig[i]) throw new Error('Invalid PNG signature');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  let interlace = 0;
  let plte = null;
  let trns = null;
  const idatChunks = [];
  let totalIdatLen = 0;

  while (offset + 8 <= bytes.length) {
    const len = readU32BE(bytes, offset);
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7]
    );
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > bytes.length) break;

    if (type === 'IHDR') {
      width = readU32BE(bytes, dataStart);
      height = readU32BE(bytes, dataStart + 4);
      bitDepth = bytes[dataStart + 8];
      colorType = bytes[dataStart + 9];
      interlace = bytes[dataStart + 12];
    } else if (type === 'PLTE') {
      plte = bytes.slice(dataStart, dataEnd);
    } else if (type === 'tRNS') {
      trns = bytes.slice(dataStart, dataEnd);
    } else if (type === 'IDAT') {
      const chunk = bytes.subarray(dataStart, dataEnd);
      idatChunks.push(chunk);
      totalIdatLen += chunk.length;
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (!width || !height || idatChunks.length === 0 || interlace !== 0) {
    throw new Error(`Unsupported PNG format (${width}x${height}, interlace=${interlace})`);
  }

  const combined = new Uint8Array(totalIdatLen);
  let pos = 0;
  for (const ch of idatChunks) {
    combined.set(ch, pos);
    pos += ch.length;
  }

  const raw = await inflateZlib(combined);
  const channelMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
  const channels = channelMap[colorType];
  if (!channels) throw new Error(`Unsupported PNG colorType=${colorType}`);

  const bpp = Math.max(1, Math.ceil((bitDepth * channels) / 8));
  const stride = Math.ceil((width * bitDepth * channels) / 8);
  const scanlineSize = 1 + stride;
  if (raw.length < height * scanlineSize) {
    throw new Error('Truncated IDAT scanlines');
  }

  const unfiltered = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const srcRow = y * scanlineSize;
    const filter = raw[srcRow];
    const dstRow = y * stride;
    const prevRow = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const val = raw[srcRow + 1 + x];
      const a = x >= bpp ? unfiltered[dstRow + x - bpp] : 0;
      const b = y > 0 ? unfiltered[prevRow + x] : 0;
      const c = x >= bpp && y > 0 ? unfiltered[prevRow + x - bpp] : 0;

      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paethPredictor(a, b, c)) & 0xff;
      unfiltered[dstRow + x] = recon;
    }
  }

  const rgba = new Uint8ClampedArray(width * height * 4);
  if (colorType === 3) {
    if (!plte) throw new Error('Missing PLTE in indexed PNG');
    const mask = (1 << bitDepth) - 1;
    for (let y = 0; y < height; y++) {
      const rowOffset = y * stride;
      for (let x = 0; x < width; x++) {
        let idx;
        if (bitDepth === 8) {
          idx = unfiltered[rowOffset + x];
        } else {
          const byteVal = unfiltered[rowOffset + ((x * bitDepth) >> 3)];
          const shift = 8 - bitDepth - ((x * bitDepth) & 7);
          idx = (byteVal >> shift) & mask;
        }
        const pIdx = idx * 3;
        const out = (y * width + x) * 4;
        rgba[out] = plte[pIdx] ?? 0;
        rgba[out + 1] = plte[pIdx + 1] ?? 0;
        rgba[out + 2] = plte[pIdx + 2] ?? 0;
        rgba[out + 3] = trns && idx < trns.length ? trns[idx] : 255;
      }
    }
  } else if (colorType === 6 && bitDepth === 8) {
    rgba.set(unfiltered.subarray(0, width * height * 4));
  } else if (colorType === 2 && bitDepth === 8) {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * stride;
      for (let x = 0; x < width; x++) {
        const s = rowOffset + x * 3;
        const out = (y * width + x) * 4;
        rgba[out] = unfiltered[s];
        rgba[out + 1] = unfiltered[s + 1];
        rgba[out + 2] = unfiltered[s + 2];
        rgba[out + 3] = 255;
      }
    }
  } else if (colorType === 4 && bitDepth === 8) {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * stride;
      for (let x = 0; x < width; x++) {
        const s = rowOffset + x * 2;
        const out = (y * width + x) * 4;
        rgba[out] = unfiltered[s];
        rgba[out + 1] = unfiltered[s];
        rgba[out + 2] = unfiltered[s];
        rgba[out + 3] = unfiltered[s + 1];
      }
    }
  } else if (colorType === 0 && bitDepth === 8) {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * stride;
      for (let x = 0; x < width; x++) {
        const g = unfiltered[rowOffset + x];
        const out = (y * width + x) * 4;
        rgba[out] = g;
        rgba[out + 1] = g;
        rgba[out + 2] = g;
        rgba[out + 3] = 255;
      }
    }
  } else {
    throw new Error(`Unsupported PNG bitDepth=${bitDepth} colorType=${colorType}`);
  }

  return { width, height, rgba };
}

export function decodePngDataUri(dataUri) {
  if (decodedPngCache.has(dataUri)) {
    return decodedPngCache.get(dataUri);
  }
  const promise = (async () => {
    const parsed = parseDataUri(dataUri);
    if (!parsed || parsed.mime !== 'image/png') {
      throw new Error('Not a PNG data URI');
    }
    return decodePngBytes(parsed.bytes);
  })().catch((err) => {
    decodedPngCache.delete(dataUri);
    throw err;
  });
  decodedPngCache.set(dataUri, promise);
  return promise;
}
