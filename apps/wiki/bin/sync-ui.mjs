#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const monorepoUiSrc = path.resolve(appRoot, '../../libs/ui/src');
const vendorUiDir = path.join(appRoot, 'vendor', 'ui');

if (existsSync(monorepoUiSrc)) {
  await rm(vendorUiDir, { recursive: true, force: true });
  await mkdir(path.dirname(vendorUiDir), { recursive: true });
  await cp(monorepoUiSrc, vendorUiDir, { recursive: true });
}
