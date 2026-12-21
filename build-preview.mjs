import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const root = process.cwd();
const bio = resolve(root, "bio");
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

// The biography references generated responsive WebP files. Build them before
// copying the route so a clean Cloudflare checkout never deploys broken images.
const pythonEnv = mkdtempSync(resolve(tmpdir(), "horus-bio-python-"));
try {
  execFileSync("python3", ["-m", "venv", pythonEnv], { stdio: "inherit" });
  const python = resolve(pythonEnv, "bin", "python");
  execFileSync(
    python,
    ["-m", "pip", "install", "--disable-pip-version-check", "--no-cache-dir", "Pillow==11.3.0"],
    { stdio: "inherit" },
  );
  execFileSync(python, ["scripts/optimize-portraits.py"], {
    cwd: bio,
    stdio: "inherit",
  });
} finally {
  rmSync(pythonEnv, { recursive: true, force: true });
}

const optimizedDir = resolve(bio, "assets", "optimized");
const webpFiles = existsSync(optimizedDir)
  ? (await import("node:fs")).readdirSync(optimizedDir).filter((file) => file.endsWith(".webp"))
  : [];
if (webpFiles.length !== 12 || !existsSync(resolve(optimizedDir, "horus-founder-card.png"))) {
  throw new Error(
    `Preview build stopped; expected 12 responsive WebP files and horus-founder-card.png, found ${webpFiles.length} WebP files.`,
  );
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of ["index.html", "style.css", "_headers", "_redirects", "robots.txt", "sitemap.xml"]) {
  cpSync(resolve(root, file), resolve(output, file));
}
cpSync(bio, resolve(output, "bio"), { recursive: true });

if (!existsSync(resolve(output, "bio/index.html"))) {
  throw new Error("Preview build did not produce dist/bio/index.html");
}
for (const file of webpFiles) {
  if (!existsSync(resolve(output, "bio", "assets", "optimized", file))) {
    throw new Error(`Preview build omitted generated portrait asset: ${file}`);
  }
}

console.log("HORUS preview static assets prepared.");
console.log("Included: homepage, /bio/, generated portraits, styles, headers, redirects, robots.txt and sitemap.xml.");
