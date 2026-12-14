// Use Astro's normal build and integrations, including the configured profile,
// so the checked output is exactly the one to deploy. Never upload it here.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2);
if (args.length > 1 || (args[0] && args[0] !== '--production')) {
  console.error('用法 npm run doctor [-- --production]');
  process.exitCode = 1;
} else {
  const cli = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [cli, 'build', '--force'], {
    stdio: 'inherit',
    env: args[0] ? { ...process.env, AWAI_PRODUCTION: '1' } : process.env,
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
