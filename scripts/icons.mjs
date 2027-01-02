import sharp from "sharp";

for (const [name, size] of [["apple", 180], ["192", 192], ["512", 512], ["maskable", 512]]) {
  const maskable = name === "maskable";
  const artwork = maskable ? 416 : size;
  const icon = sharp("public/icons/icon.svg").resize(artwork, artwork);
  if (maskable) {
    const pad = (size - artwork) / 2;
    icon.extend({ top: pad, bottom: pad, left: pad, right: pad, extendWith: "copy" });
  }
  await icon.removeAlpha().png().toFile("public/icons/" + name + ".png");
}
