import { checkWiki } from '../src/registry/lookup';

const problems = checkWiki();
if (problems.length) {
  console.error('Missing wiki text:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log('Wiki OK: every setting and option is documented.');
