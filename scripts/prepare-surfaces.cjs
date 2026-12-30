// Offline web asset build. Uses the same optional sharp installation as prepare-media.cjs.
const sharp = require('sharp')
const { mkdirSync } = require('node:fs')
const { join } = require('node:path')
const { categoryAccentFill } = require('../src/config/folderFrontCap.ts')
const root = join(__dirname, '../src/web-assets')
const out = join(root, 'surfaces')
mkdirSync(out, { recursive: true })

async function buildPaper(side, file) {
  const { data, info } = await sharp(join(root, 'folder type', file))
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  // The former sRGB feFlood + source-atop tint leaves alpha unchanged.
  for (const category of ['brand', 'packaging', 'ip']) {
    const color = Buffer.from(categoryAccentFill(category).slice(1), 'hex')
    const pixels = Buffer.from(data)
    for (let i = 0; i < pixels.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        pixels[i+c] = Math.round(data[i+c] * 0.94 + color[c] * 0.06)
      }
    }
    await sharp(pixels, { raw: info }).webp({ quality: 91, alphaQuality: 100 })
      .toFile(join(out, `${side}-${category}.webp`))
  }

  // Rasterize the CSS drop shadows at the 3x design scale, with room for the blur.
  const pad = 90
  const width = info.width + pad * 2
  const height = info.height + pad * 2
  const shadows = side === 'front' ? [[0, 3, 3, 0.10], [9, 18, 24, 0.14]] : [[3, 9, 9, 0.13]]
  const layers = []
  for (const [x, y, blur, opacity] of shadows) {
    const mask = Buffer.alloc(width * height)
    for (let row = 0; row < info.height; row++) {
      for (let col = 0; col < info.width; col++) {
        mask[(row + pad + y) * width + col + pad + x] = data[(row * info.width + col) * 4 + 3]
      }
    }
    const alpha = await sharp(mask, { raw: { width, height, channels: 1 } })
      .blur(blur).linear(opacity, 0).greyscale().raw().toBuffer()
    const input = await sharp({ create: { width, height, channels: 3, background: '#3e2b1a' } })
      .joinChannel(alpha, { raw: { width, height, channels: 1 } }).png().toBuffer()
    layers.push({ input })
  }
  await sharp({ create: { width, height, channels: 4, background: 'transparent' } })
    .composite(layers).webp({ lossless: true }).toFile(join(out, `${side}-shadow.webp`))
}

async function build() {
  await sharp(join(root, 'cabinet/cabinet-background.webp')).resize(1260)
    .webp({ quality: 92 }).toFile(join(out, 'mobile-background.webp'))
  await buildPaper('back', 'folder-panel-back.webp')
  await buildPaper('front', 'jiuzhou-folder-cap-raster.webp')
}
build().catch(error => { console.error(error); process.exitCode = 1 })
