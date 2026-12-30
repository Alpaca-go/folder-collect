// Optional regeneration only. Run from the project root with sharp and FFmpeg installed.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const inputDir = process.argv[2]
if (!inputDir || inputDir.startsWith('--')) {
  console.error('Usage: node scripts/prepare-media.cjs <original-assets-directory> [--images-only | --videos-only]')
  process.exit(1)
}
const source = fs.realpathSync(inputDir)
const output = fs.realpathSync(path.join(__dirname, '../src/web-assets'))
if (source === output || source.startsWith(output + path.sep) || output.startsWith(source + path.sep)) {
  throw new Error('Originals and web assets must be in separate directories.')
}
const sharp = require('sharp')
const ffmpeg = process.env.FFMPEG || 'ffmpeg'
const files = fs.readdirSync(source, { recursive: true })

function destination(file, suffix) {
  const target = path.join(output, file.replace(/\.[^.]+$/, suffix))
  fs.mkdirSync(path.dirname(target), { recursive: true })
  return target
}

async function images() {
  const queue = files.filter(file => /\.png$/i.test(file))
  async function worker() {
    while (queue.length) {
      const file = queue.shift()
      const artwork = /^(brand|IP|package)[/\\]/.test(file)
      const shadow = file.includes('shadow')
      await sharp(path.join(source, file))
        .webp({ quality: artwork ? 92 : 90, alphaQuality: 100, smartSubsample: true, lossless: shadow })
        .toFile(destination(file, '.webp'))
    }
  }
  await Promise.all([worker(), worker(), worker()])
}

async function videos() {
  for (const file of files.filter(file => /\.mp4$/i.test(file))) {
    const input = path.join(source, file)
    const args = ['-nostdin', '-loglevel', 'error', '-y']
    const poster = execFileSync(ffmpeg, [...args, '-ss', '3', '-i', input, '-frames:v', '1',
      '-vf', 'scale=960:-2', '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 8 * 1024 * 1024 })
    await sharp(poster).webp({ quality: 89 }).toFile(destination(file, '-poster.webp'))
    // The Dragon Boat Festival master explicitly tags its BT.709 color space.
    const color = file.endsWith('duanwu 2026-video.mp4')
      ? ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709']
      : []
    execFileSync(ffmpeg, [...args, '-i', input, '-c:v', 'libx264', '-preset', 'medium',
      '-crf', '21', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-threads', '4',
      ...color, '-c:a', 'copy', '-movflags', '+faststart', destination(file, '.mp4')], { stdio: 'inherit' })
  }
}

async function main() {
  if (!process.argv.includes('--videos-only')) await images()
  if (!process.argv.includes('--images-only')) await videos()
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
