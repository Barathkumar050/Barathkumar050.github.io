// Chroma-keys generated art (rendered on pure green) to transparent WebP.
// Usage:
//   node scripts/key-assets.mjs key   <inputDir> <outputDir> [maxWidth]
//   node scripts/key-assets.mjs split <sheet.png> <outputDir> <name1,name2,...> [size]
// "split" cuts a sheet of separated objects into individual files (reading order).
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import { join, parse } from 'node:path'

const [, , mode, a, b, c, d] = process.argv

function keyPixels(data, w, h) {
  const out = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], bl = data[i * 4 + 2]
    const other = Math.max(r, bl)
    const dom = g - other
    let alpha = 255
    if (dom > 80) alpha = 0
    else if (dom > 24) alpha = Math.round(255 * (1 - (dom - 24) / 56))
    // Despill: nothing we render is legitimately green-dominant, so clamp green.
    const gg = g > other + 6 ? other + 6 : g
    out[i * 4] = r
    out[i * 4 + 1] = gg
    out[i * 4 + 2] = bl
    out[i * 4 + 3] = alpha
  }
  return out
}

async function keyFile(path) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { buf: keyPixels(data, info.width, info.height), w: info.width, h: info.height }
}

async function keyDir(inDir, outDir, maxW = 1400) {
  await mkdir(outDir, { recursive: true })
  const files = (await readdir(inDir)).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f))
  for (const f of files) {
    const { buf, w, h } = await keyFile(join(inDir, f))
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .trim({ threshold: 10, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .resize({ width: Number(maxW), withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 90 })
      .toFile(join(outDir, `${parse(f).name}.webp`))
    console.log('keyed', f)
  }
}

// Find runs of "occupied" indices in a 1D projection, ignoring tiny specks.
function runs(proj, minGap, minLen) {
  const out = []
  let start = -1
  let gap = 0
  for (let i = 0; i < proj.length; i++) {
    if (proj[i] > 0) {
      if (start < 0) start = i
      gap = 0
    } else if (start >= 0) {
      gap++
      if (gap >= minGap) {
        if (i - gap - start >= minLen) out.push([start, i - gap])
        start = -1
        gap = 0
      }
    }
  }
  if (start >= 0 && proj.length - start >= minLen) out.push([start, proj.length])
  return out
}

async function splitSheet(sheet, outDir, names, size = 512, cols = 0) {
  await mkdir(outDir, { recursive: true })
  const { buf, w, h } = await keyFile(sheet)
  const alphaAt = (x, y) => buf[(y * w + x) * 4 + 3]
  const rowProj = new Array(h).fill(0)
  const solid = (x, y) => alphaAt(x, y) > 160
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) rowProj[y]++
  const rows = runs(rowProj, Math.round(h * 0.015), Math.round(h * 0.06))
  let boxes = []
  for (const [y0, y1] of rows) {
    const colProj = new Array(w).fill(0)
    for (let x = 0; x < w; x++) for (let y = y0; y < y1; y++) if (solid(x, y)) colProj[x]++
    for (const [x0, x1] of runs(colProj, Math.max(4, Math.round(w * 0.005)), Math.round(w * 0.04))) boxes.push({ x0, x1, y0, y1 })
  }
  if (cols) {
    // Equal-width cells for sheets where objects touch; keep the detected row bounds.
    const [y0, y1] = rows.length ? [rows[0][0], rows[rows.length - 1][1]] : [0, h]
    const cw = Math.floor(w / cols)
    boxes = Array.from({ length: cols }, (_, i) => {
      // Inside each cell keep only the widest object so neighbours' slivers are dropped.
      const colProj = new Array(cw).fill(0)
      for (let x = 0; x < cw; x++) for (let y = y0; y < y1; y++) if (solid(i * cw + x, y)) colProj[x]++
      const r = runs(colProj, 2, 4).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] ?? [0, cw]
      return { x0: i * cw + r[0], x1: i * cw + r[1], y0, y1 }
    })
  }
  if (boxes.length > names.length) {
    console.warn(`found ${boxes.length} objects, using first ${names.length}`)
    boxes = boxes.slice(0, names.length)
  }
  if (boxes.length !== names.length) {
    console.error(`expected ${names.length} objects, found ${boxes.length}:`, boxes)
    process.exit(2)
  }
  const img = sharp(buf, { raw: { width: w, height: h, channels: 4 } })
  for (let i = 0; i < boxes.length; i++) {
    const { x0, y0 } = boxes[i]
    const x1 = Math.min(boxes[i].x1, w)
    const y1 = Math.min(boxes[i].y1, h)
    await img
      .clone()
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .resize({ width: size, height: size, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 86, alphaQuality: 90 })
      .toFile(join(outDir, `${names[i]}.webp`))
    console.log("cut", names[i], x0, x1, y0, y1)
  }
}

if (mode === 'key') await keyDir(a, b, c)
else if (mode === "split") await splitSheet(a, b, c.split(","), d ? Number(d) : undefined, process.argv[7] ? Number(process.argv[7]) : 0)
else {
  console.error('usage: key-assets key <in> <out> [maxW] | split <sheet> <out> <names,...> [size]')
  process.exit(1)
}
