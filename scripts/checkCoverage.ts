import fs from 'fs';
import path from 'path';

const COVERAGE_THRESHOLD = 80;
const coverageSummaryPath = path.resolve(
  process.cwd(),
  'coverage',
  'coverage-summary.json'
);

if (!fs.existsSync(coverageSummaryPath)) {
  console.error(
    `Coverage summary not found at ${coverageSummaryPath}. Did you run \`pnpm run test:coverage\`?`
  );
  process.exit(1);
}

const coverageSummaryRaw = fs.readFileSync(coverageSummaryPath, 'utf-8');
const coverageSummary = JSON.parse(coverageSummaryRaw) as {
  total: Record<string, { pct: number }>;
};

const totals = coverageSummary.total;
const metrics: Array<keyof typeof totals> = [
  'statements',
  'branches',
  'functions',
  'lines',
];

const failingMetrics = metrics.filter((metric) => {
  const pct = totals[metric]?.pct ?? 0;
  return pct < COVERAGE_THRESHOLD;
});

if (failingMetrics.length > 0) {
  console.error('Coverage check failed. Metrics below threshold:');
  failingMetrics.forEach((metric) => {
    const pct = totals[metric]?.pct ?? 0;
    console.error(
      `- ${metric}: ${pct.toFixed(2)}% (required: ${COVERAGE_THRESHOLD}%)`
    );
  });
  process.exit(1);
}

console.log('✅ Coverage check passed. All metrics meet the threshold of 80%.');
