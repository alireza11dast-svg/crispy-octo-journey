import { readFile, writeFile } from 'node:fs/promises';

const modes = ['mobile', 'desktop'];
const summary = { generatedAt: new Date().toISOString(), reports: {} };

for (const mode of modes) {
  const path = 'artifacts/lighthouse-' + mode + '.json';
  const report = JSON.parse(await readFile(path, 'utf8'));
  const metric = id => report.audits?.[id]?.numericValue ?? null;
  const score = category => {
    const value = report.categories?.[category]?.score;
    return typeof value === 'number' ? Math.round(value * 100) : null;
  };

  summary.reports[mode] = {
    url: report.finalDisplayedUrl || report.requestedUrl || null,
    scores: {
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo')
    },
    metrics: {
      lcpMs: metric('largest-contentful-paint'),
      cls: metric('cumulative-layout-shift'),
      totalBlockingTimeMs: metric('total-blocking-time'),
      firstContentfulPaintMs: metric('first-contentful-paint'),
      speedIndexMs: metric('speed-index')
    },
    failingAudits: Object.values(report.audits || {})
      .filter(audit => audit.scoreDisplayMode === 'numeric' && audit.score !== null && audit.score < 0.9)
      .map(audit => ({ id: audit.id, title: audit.title, score: audit.score, displayValue: audit.displayValue || null }))
  };
}

await writeFile('artifacts/lighthouse-summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
