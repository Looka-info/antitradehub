async function run() {
  try {
    console.log('Attempting import...');
    const mod = await import('@tailwindcss/postcss');
    console.log('Import successful:', mod);
  } catch (err) {
    console.error('Import failed with error:', err);
    if (err.stack) {
      console.error('Stack trace:', err.stack);
    }
  }
}

run();
