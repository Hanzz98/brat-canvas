import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import { builtinModules } from 'module';

const external = [
  ...builtinModules,
  ...builtinModules.map(m => `node:${m}`),
  '@napi-rs/canvas',
  'emoji-db',
];

const plugins = [
  resolve({ preferBuiltins: true }),
  commonjs(),
  json(),
];

const createConfig = (input, outputName) => ([
  {
    input: `src/${input}.js`,
    external,
    plugins,
    output: {
      file: `dist/esm/${outputName}.js`,
      format: 'es',
      sourcemap: true,
      inlineDynamicImports: true,
    },
  },
  {
    input: `src/${input}.js`,
    external,
    plugins,
    output: {
      file: `dist/cjs/${outputName}.cjs`,
      format: 'cjs',
      sourcemap: true,
      exports: 'named',
      interop: 'auto',
      inlineDynamicImports: true,
    },
  },
]);

export default [
  ...createConfig('image', 'image'),
  ...createConfig('video', 'video'),
];
