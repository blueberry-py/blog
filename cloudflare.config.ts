import { defineConfig } from 'cf/config';

/**
 * The Worker serves the static output of the site, and the 404 page of the
 * site is the page of the unknown URLs. The Wrangler bundler takes that output
 * from `./dist`, as `wrangler.config.ts` tells it.
 *
 * A Preview of a branch needs no settings of its own: it serves the same
 * assets with the same settings, so this configuration does not branch on
 * `ctx.isPreview`. `cf previews deploy` builds it with that flag set.
 */
export default defineConfig({
  worker: {
    name: 'blog',
    compatibilityDate: '2026-12-03',
    assets: {
      notFoundHandling: '404-page',
    },
  },
});
