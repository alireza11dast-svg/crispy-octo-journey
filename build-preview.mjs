import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { relative, resolve } from "node:path";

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

// Run the route's dependency-free regression and JavaScript syntax checks first.
execFileSync("node", ["tests/founder-experience.test.mjs"], {
  cwd: bio,
  stdio: "inherit",
});
for (const file of ["script.js", "scroll-experience.js", "portrait-presence.js", "scene.js"]) {
  execFileSync("node", ["--check", file], { cwd: bio, stdio: "inherit" });
}

// Generate responsive portrait assets before copying the route. A clean checkout
// does not contain these build outputs, so skipping this step would break images.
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
  ? readdirSync(optimizedDir).filter((file) => file.endsWith(".webp"))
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
const runtimeIncomingAssets = new Set([
  "assets/incoming/Bearded Man Portrait Cutout.png",
  "assets/incoming/Blue Japan Football Jersey Portrait.png",
  "assets/incoming/Slicked-Back Bearded Man in Green Polo.png",
]);
const runtimeFounderAssets = new Set([
  "assets/founder/portrait-mirror.png",
]);

// Keep the public bundle limited to runtime files. Build inputs, raw alternates,
// tests, documentation, and scripts stay in the repository, not in the website.
cpSync(bio, resolve(output, "bio"), {
  recursive: true,
  filter(source) {
    const relativePath = relative(bio, source).replace(/\\/g, "/");
    if (!relativePath) return true;

    if (["docs", "tests", "scripts"].some((directory) =>
      relativePath === directory || relativePath.startsWith(`${directory}/`)
    )) {
      return false;
    }

    if (relativePath.endsWith(".md")) return false;

    if (relativePath === "assets/incoming") return true;
    if (relativePath.startsWith("assets/incoming/")) {
      return runtimeIncomingAssets.has(relativePath);
    }

    if (relativePath === "assets/founder") return true;
    if (relativePath.startsWith("assets/founder/")) {
      return runtimeFounderAssets.has(relativePath);
    }

    return true;
  },
});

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
