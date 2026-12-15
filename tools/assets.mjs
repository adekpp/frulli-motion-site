// Package the Nano Banana originals as WebP textures with independent alpha.
import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

await mkdir('src/art', { recursive: true })
async function output(file, source, width, rect) {
  const image = sharp('art/' + source + '.png')
  if (rect) {
    const [left, top, size] = rect
    image.extract({ left, top, width: size, height: size })
  }
  const path = 'src/art/' + file + '.webp'
  await image.resize(width).webp({quality: 91, alphaQuality: 95, effort: 5}).toFile(path)
  const prompt = await readFile('art/' + source + '.txt', 'utf8')
  await writeFile(path + '.json', JSON.stringify({source, prompt: prompt.trim()}) + '\n')
}

for (const [i, file] of ['ruby', 'berry', 'rasp', 'slice', 'coin', 'banana', 'leaf', 'flakes', 'oat'].entries()) {
  const x = [56, 739, 1422][i % 3]
  const y = [56, 739, 1422][Math.floor(i / 3)]
  await output(file, 'harvest', [560, 500, 500, 560, 560, 440, 384, 480, 170][i], [x, y, 570])
}
await output('machine', 'machine', 1000)
await output('smoothie', 'smoothie', 1000)
await output('breakfast', 'breakfast', 1280)
