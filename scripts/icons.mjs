import sharp from "sharp";

for (const [name, size] of [["apple", 180], ["192", 192], ["512", 512], ["maskable", 512]]) {
  await sharp("public/icons/icon.svg").resize(size, size).removeAlpha().png().toFile("public/icons/" + name + ".png");
}
