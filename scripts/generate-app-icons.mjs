import sharp from "sharp"

const source = "public/assets/images/meta/icon.png"
const out = "public/assets/images/meta"

// The logo sits inside the maskable safe zone (the middle 80%), so the same
// opaque files serve as both the "any" and the "maskable" manifest icons.
const sizes = {
  "icon-192.png": 192,
  "icon-512.png": 512,
  "apple-touch-icon.png": 180,
}
for (const [name, size] of Object.entries(sizes)) {
  await sharp(source)
    .flatten({ background: "#ffffff" })
    .resize(size, size)
    .png()
    .toFile(`${out}/${name}`)
}
