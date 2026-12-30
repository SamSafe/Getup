// Lets Node run lib/ as Metro does: finds './name' as './name.ts' and swaps native modules for small stand-ins.
import { registerHooks } from 'node:module';

const native = ['expo-sqlite', 'expo-file-system', 'expo-image-manipulator'];
registerHooks({
  resolve(specifier, context, next) {
    if (native.includes(specifier)) return next(new URL('./native.mjs', import.meta.url).href, context);
    const local = /^\.\.?\/[^.]+$/.test(specifier) && context.parentURL?.includes('/lib/');
    return next(local ? specifier + '.ts' : specifier, context);
  },
});
