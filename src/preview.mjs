// Local review build: node src/preview.mjs [port]
// Builds with DRAFTS=1 into preview/ (every draft in full, with a "Draft: not yet approved" banner and
// highlighted [VERIFY] / [CLIENT VERIFY] markers), then serves it. Production stays: node src/build.mjs -> site/.
import { execFileSync } from 'child_process';
const port = process.argv[2] || '8095';
execFileSync(process.execPath, [new URL('./build.mjs', import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, DRAFTS: '1' } });
execFileSync(process.execPath, [new URL('./serve.mjs', import.meta.url).pathname, port, 'preview'], { stdio: 'inherit' });
