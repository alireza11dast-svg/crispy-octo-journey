import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const output = resolve(root, "dist");
const required = [
  "index.html",
  "style.css",
  "bio/index.html",
  "_headers",
  "_redirects",
  "robots.txt",
  "sitemap.xml",
];

const missing = required.filter((path) => !existsSync(resolve(root, path)));
if (missing.length) {
  throw new Error(`Preview build stopped; missing required files: ${missing.join(", ")}`);
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of ["index.html", "style.css", "_headers", "_redirects", "robots.txt", "sitemap.xml"]) {
  cpSync(resolve(root, file), resolve(output, file));
}
cpSync(resolve(root, "bio"), resolve(output, "bio"), { recursive: true });

if (!existsSync(resolve(output, "bio/index.html"))) {
  throw new Error("Preview build did not produce dist/bio/index.html");
}

console.log("HORUS preview static assets prepared.");
console.log("Included: homepage, /bio/, shared styles, headers, redirects, robots.txt and sitemap.xml.");
