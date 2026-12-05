import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Fresh deterministic seed so journeys see EMP-00001 and headcount 10,000. */
export default function globalSetup() {
  const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../backend');
  execSync('npm run seed', { cwd: backendDir, stdio: 'inherit' });
}
