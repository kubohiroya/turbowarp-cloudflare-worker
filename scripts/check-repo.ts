// What only this extension needs. `turbowarp-extension-tools repo check` runs first and checks
// what the whole family shares.
import {access, readFile} from 'node:fs/promises';

interface PackageMetadata {
  name: string;
  bin?: Record<string, string>;
}

const errors: string[] = [];

const packageMetadata = JSON.parse(await readFile('package.json', 'utf8')) as PackageMetadata;
const readme = await readFile('README.md', 'utf8');
const readmeJa = await readFile('README.ja.md', 'utf8');
const config = await readFile('src/config.ts', 'utf8');

checkPackageMetadata();
checkReadmes();
checkGeneratedArtifacts();
for (const file of ['docs/architecture.ja.md', 'src/ir.ts', 'src/generator.ts', 'src/cli.ts']) await access(file);

if (errors.length > 0) {
  throw new Error(`Repository policy check failed:\n- ${errors.join('\n- ')}`);
}

process.stdout.write('Repository policy is aligned.\n');

function checkPackageMetadata() {
  if (packageMetadata.name !== '@kubohiroya/turbowarp-cloudflare-worker') {
    errors.push('package.json name must be @kubohiroya/turbowarp-cloudflare-worker');
  }
}

function checkReadmes() {
  if (!readme.includes('Cloudflare Workers + TypeScript + Hono')) {
    errors.push('README.md must document the Cloudflare Workers + TypeScript + Hono target');
  }
  if (!readmeJa.includes('OAuth/OIDC')) errors.push('README.ja.md must mention OAuth/OIDC');
  if (!readmeJa.includes('D1/KV/R2/Durable Objects')) {
    errors.push('README.ja.md must mention Cloudflare storage choices');
  }
}

function checkGeneratedArtifacts() {
  const expectedBundle = `dist/${extractConfigValue('slug')}.js`;
  if (packageMetadata.bin?.['turbowarp-cloudflare-worker'] !== './dist/cli.js') {
    errors.push('package.json bin must point to ./dist/cli.js');
  }
  if (!expectedBundle.includes('turbowarp-cloudflare-worker')) {
    errors.push('src/config.ts slug must produce the Cloudflare extension bundle name');
  }
}

function extractConfigValue(key: string): string {
  const match = config.match(new RegExp(`${key}: '([^']+)'`));
  if (!match?.[1]) throw new Error(`src/config.ts must define ${key}`);
  return match[1];
}
