import { createRequire } from 'node:module';
import { run } from 'vue-tsc';

// vue-tsc still needs the TypeScript 6 JavaScript compiler API.
const require = createRequire(import.meta.url);
run(require.resolve('typescript6/lib/tsc'));
