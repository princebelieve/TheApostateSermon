const fs = require("node:fs");
const path = require("node:path");

const file = path.resolve(__dirname, "..", "index.html");
let html = fs.readFileSync(file, "utf8");

const isSubheading = (value) => {
  const plain = value.replace(/<[^>]+>/g, "").replace(/&[^;]+;/g, "x").trim();
  return plain.length > 3 && plain.length < 70 && plain === plain.toUpperCase() && /[A-Z]/.test(plain);
};

const prose = (items) => {
  const output = [];
  let buffer = [];
  let words = 0;
  const flush = () => {
    if (!buffer.length) return;
    output.push(`      <p>${buffer.join(" ")}</p>`);
    buffer = [];
    words = 0;
  };

  for (const item of items) {
    const value = item.content.trim();
    const plain = value.replace(/<[^>]+>/g, "").trim();
    if (isSubheading(value)) {
      flush();
      output.push(`      <h3 class="sermon-subheading">${value}</h3>`);
      continue;
    }
    if (/\bborder-l-2\b/.test(item.attributes)) {
      flush();
      output.push(`      <blockquote>${value}</blockquote>`);
      continue;
    }
    buffer.push(value);
    words += plain.split(/\s+/).length;
    if (words >= 80 || /[?!.][”"]?$/.test(plain) && words >= 55) flush();
  }
  flush();
  return output.join("\n");
};

html = html.replace(
  /(<section id="part\d+"[\s\S]*?<div class="mt-4 space-y-4 leading-relaxed text-\[#e1d0d0\]">)([\s\S]*?)(\n    <\/div>\n  <\/section>)/g,
  (_, start, content, end) => {
    const items = [...content.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)].map((match) => ({
      attributes: match[1],
      content: match[2],
    }));
    return `${start}\n${prose(items)}${end}`;
  },
);

fs.writeFileSync(file, html);
console.log("Reflowed sermon sections into prose paragraphs.");
