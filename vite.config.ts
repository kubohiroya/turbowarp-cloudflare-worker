import {defineConfig} from 'vite';
import {extensionDistributionPlugin} from '@kubohiroya/turbowarp-extension-manifest/distribution-plugin';
import {turboWarpExtension} from '@kubohiroya/vite-plugin-turbowarp-extension';
import packageJson from './package.json' with { type: 'json' };
import definitions from './src/block-definitions.json' with { type: 'json' };
import {extensionConfig} from './src/config.js';
import {extensionManifestPlugin} from './src/extension-manifest.js';

export default defineConfig({
  plugins: [
    turboWarpExtension({
      id: extensionConfig.id,
      name: extensionConfig.name,
      description: extensionConfig.description,
      author: extensionConfig.author,
      license: extensionConfig.license,
      unsandboxed: extensionConfig.unsandboxed,
      package: packageJson,
      fileName: `${extensionConfig.slug}.js`
    }),
    extensionManifestPlugin({
      id: extensionConfig.id,
      definitions
    }),
    {
      name: 'stable-generated-region-comments',
      renderChunk(code) {
        // Generated module paths depend on the package store and checkout location.
        // Preserve license comments and executable code while omitting region markers.
        return {code: code.replace(/^[\t ]*\/\/#(?:end)?region[^\r\n]*(?:\r?\n|$)/gm, ''), map: null};
      }
    },
    // An editor checks this file before it moves a project to another version.
    extensionDistributionPlugin({packageMetadata: packageJson, settings: extensionConfig})
  ]
});
