import { defineWranglerConfig } from 'wrangler/experimental-config';

/**
 * The Wrangler bundler publishes the built site. A Preview builds the same
 * assets, so the build settings do not branch on `ctx.isPreview`.
 */
export default defineWranglerConfig({
  assetsDirectory: './dist',
});
