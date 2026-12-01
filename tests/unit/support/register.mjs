// Resolves application modules for the unit suite exactly as they are written: the "@/" alias from
// tsconfig and extensionless relative imports. Node's own type stripping handles the TypeScript.
// Loaded once with `node --import`; it adds no dependency.
import { existsSync } from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

function withExtension(filePath) {
  if (path.extname(filePath) && existsSync(filePath)) return filePath;
  const candidates = [`${filePath}.ts`, `${filePath}.tsx`, path.join(filePath, 'index.ts'), path.join(filePath, 'index.tsx')];
  return candidates.find((candidate) => existsSync(candidate)) ?? filePath;
}

module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const target = withExtension(path.join(repoRoot, 'src', specifier.slice('@/'.length)));
      return nextResolve(pathToFileURL(target).href, context);
    }
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:') && !path.extname(specifier)) {
      const target = withExtension(fileURLToPath(new URL(specifier, context.parentURL)));
      return nextResolve(pathToFileURL(target).href, context);
    }
    return nextResolve(specifier, context);
  },
});
