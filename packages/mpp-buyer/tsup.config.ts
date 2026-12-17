import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts', 'mcp/index': 'src/mcp/index.ts' },
  format: ['esm', 'cjs'],
  // Preserve upstream namespace types such as McpClient.wrap.Config in published declarations.
  dts: { entry: { index: 'src/index.ts', 'mcp/index': 'mcp.d.ts' } },
  sourcemap: true,
  clean: true,
  target: 'node22',
  treeshake: true,
  splitting: false,
});
