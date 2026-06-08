const input = process.argv[2];

if (!input || input === '--check') {
  console.log('Usage: npm start company.com');
  process.exit(input === '--check' ? 0 : 1);
}

const { runPipeline } = await import('./pipeline.js');

await runPipeline(input);