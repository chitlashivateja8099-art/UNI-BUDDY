import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

/**
 * Ensures executable permissions (0755) on Node/Vite/TypeScript CLI binaries
 * on POSIX systems (such as Render Linux). No-op on Windows.
 */
function ensureExecutable(filePath) {
  try {
    const stat = fs.lstatSync(filePath);
    if (stat.isSymbolicLink()) {
      const target = fs.realpathSync(filePath);
      fs.chmodSync(target, 0o755);
    } else if (stat.isFile()) {
      fs.chmodSync(filePath, 0o755);
    }
  } catch {
    // Ignore missing or read-only targets that are not regular executables
  }
}

function fixBinDirectory(binDir) {
  if (!fs.existsSync(binDir)) return;
  for (const entry of fs.readdirSync(binDir)) {
    ensureExecutable(path.join(binDir, entry));
  }
}

function fixEsbuildBinaries(nodeModulesDir) {
  const esbuildScope = path.join(nodeModulesDir, '@esbuild');
  if (!fs.existsSync(esbuildScope)) return;

  for (const pkg of fs.readdirSync(esbuildScope)) {
    const binPath = path.join(esbuildScope, pkg, 'bin', 'esbuild');
    if (fs.existsSync(binPath)) {
      ensureExecutable(binPath);
    }
  }
}

if (process.platform !== 'win32') {
  const targets = process.argv.slice(2);
  const dirs = targets.length > 0 ? targets : ['client', 'server'];

  for (const rel of dirs) {
    const nodeModulesDir = path.resolve(rootDir, rel, 'node_modules');
    fixBinDirectory(path.join(nodeModulesDir, '.bin'));
    fixEsbuildBinaries(nodeModulesDir);
  }
}
