const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readdirSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const { PackageDirectoryLoader } = require('n8n-core');

const { name, n8n } = require('../package.json');
const {
  version: workflowVersion,
} = require('../node_modules/n8n-workflow/package.json');

function npm(args, cwd) {
  execFileSync('npm', args, { cwd, stdio: 'inherit' });
}

function installPackedPackage() {
  const installDir = mkdtempSync(path.join(tmpdir(), `${name}-`));
  npm(['pack', '--pack-destination', installDir], path.join(__dirname, '..'));
  const tarball = readdirSync(installDir).find(file => file.endsWith('.tgz'));
  writeFileSync(path.join(installDir, 'package.json'), '{ "private": true }');
  npm(
    [
      'install',
      '--no-audit',
      '--no-fund',
      '--ignore-scripts',
      `./${tarball}`,
      `n8n-workflow@${workflowVersion}`,
    ],
    installDir
  );
  return path.join(installDir, 'node_modules', name);
}

async function main() {
  const loader = new PackageDirectoryLoader(installPackedPackage());
  await loader.loadAll();

  const nodes = Object.keys(loader.nodeTypes);
  const credentials = Object.keys(loader.credentialTypes);
  assert.ok(
    nodes.length > 0 && credentials.length > 0,
    'n8n loaded no node or no credential'
  );
  assert.equal(
    nodes.length,
    n8n.nodes.length,
    `n8n loaded only these nodes: ${nodes}`
  );
  assert.equal(
    credentials.length,
    n8n.credentials.length,
    `n8n loaded only these credentials: ${credentials}`
  );
  console.log(
    `n8n loaded nodes ${nodes} and credentials ${credentials} on Node ${process.version}`
  );
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
