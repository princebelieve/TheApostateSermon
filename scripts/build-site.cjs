const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const outputDirectory = path.join(root, "dist");
const assetsDirectory = path.join(root, "public");

fs.mkdirSync(outputDirectory, { recursive: true });
fs.copyFileSync(path.join(root, "index.html"), path.join(outputDirectory, "index.html"));

if (fs.existsSync(assetsDirectory)) {
  fs.cpSync(assetsDirectory, outputDirectory, {
    recursive: true,
    filter: (source) => path.basename(source) !== "README.md",
  });
}

console.log("Copied index.html and public assets to dist/");
