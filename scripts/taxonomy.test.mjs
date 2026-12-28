#!/usr/bin/env node
/**
 * Checks for the taxonomies, the feeds and the social metadata of the built
 * site.
 *
 * These checks build the site and read the result, so a taxonomy that lists
 * the wrong posts, a feed that points at the wrong URL or a post that no
 * social network can describe fails here.
 *
 * Usage: node --test scripts/taxonomy.test.mjs
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import YAML from 'yaml';

import {
  collectTerms as collectFieldTerms,
  seriesName,
  seriesSlug,
} from '../src/lib/taxonomy.ts';
import { contentManifest, splitFrontMatter } from './content.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST_DIR = path.join(REPO_ROOT, 'dist');
const ASTRO_BIN = path.join(
  REPO_ROOT,
  'node_modules',
  'astro',
  'bin',
  'astro.mjs',
);

/** The canonical URL of the build the checks read. */
const SITE = 'https://blueberrypy.netlify.app';

/** The content the site publishes: every article and page that is no draft. */
const inventory = contentManifest(REPO_ROOT);
const postEntries = inventory.entries.filter(
  (entry) => entry.collection === 'post',
);

/** Build the site once: every check below reads the output of this build. */
function buildSite() {
  try {
    execFileSync(process.execPath, [ASTRO_BIN, 'build'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: {
        ...process.env,
        ASTRO_TELEMETRY_DISABLED: '1',
        SITE_URL: SITE,
        BASE_PATH: '/',
      },
    });
  } catch (error) {
    const output = [error.stdout, error.stderr].filter(Boolean).join('\n');
    throw new Error(`the site did not build:\n${output}`, { cause: error });
  }
}

/** The front matter of a content file, as the site sees it. */
function readSource(entry) {
  const raw = readFileSync(path.join(REPO_ROOT, entry.source), 'utf8');
  const { frontMatter, body } = splitFrontMatter(raw);

  return { fields: YAML.parse(frontMatter) ?? {}, body };
}

/** The posts of the corpus, with the front matter the site reads. */
const posts = postEntries.map((entry) => {
  const { fields } = readSource(entry);

  return { ...entry, ...fields };
});

/**
 * The terms of an article the site relates it to other articles by: its
 * keywords and its tags, as the site compares them, in lower case.
 *
 * @param {object} post An article of the corpus.
 * @returns {Set<string>} The terms of the article, each of them once.
 */
function relatedTerms(post) {
  return new Set(
    [...(post.keywords ?? []), ...(post.tags ?? [])].map((term) =>
      String(term).trim().toLowerCase(),
    ),
  );
}

/**
 * Whether two articles have a term in common.
 *
 * The block of related articles holds the articles about the same subjects, so
 * an article that shares no keyword and no tag with the article belongs to no
 * block of it.
 *
 * @param {object} post An article of the corpus.
 * @param {object} other Another article of the corpus.
 * @returns {boolean} Whether the two share a term.
 */
function sharesTerm(post, other) {
  const theirs = relatedTerms(other);

  for (const term of relatedTerms(post)) {
    if (theirs.has(term)) return true;
  }

  return false;
}

/**
 * The text of the feed, with the entities of XML decoded.
 *
 * @param {string} text The text of an element of the feed.
 * @returns {string} The text, as a reader of the feed reads it.
 */
function decodeXml(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&');
}

/**
 * The body of an article, as the page of the article renders it.
 *
 * The body of a post sits in the region of the content of the post. The region
 * is read by counting the tags that open and the tags that close it, so a body
 * that holds a block of HTML of its own does not end the region too early.
 *
 * @param {string} html The page of the post.
 * @returns {string | null} The body, or nothing when the page has no region.
 */
function articleOf(html) {
  const open = '<div class="post-content">';
  const start = html.indexOf(open);

  if (start < 0) return null;

  let index = start + open.length;
  let depth = 1;

  while (depth > 0) {
    const nextOpen = html.indexOf('<div', index);
    const nextClose = html.indexOf('</div>', index);

    if (nextClose < 0) return null;

    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      index = nextOpen + '<div'.length;
      continue;
    }

    depth -= 1;
    index = nextClose + '</div>'.length;
  }

  return html.slice(start + open.length, index - '</div>'.length);
}

/**
 * The markup of a document, with its whitespace collapsed.
 *
 * Two renderings of the same body differ in the whitespace they carry, so the
 * whitespace is collapsed before two of them are compared.
 *
 * @param {string} markup The markup of a document.
 * @returns {string} The markup, without the whitespace that carries no meaning.
 */
function compact(markup) {
  return markup.replace(/\s+/g, ' ').trim();
}

/** The file Astro writes for a route, e.g. `/tags/rust/` -> `dist/tags/rust/index.html`. */
function pageFile(route) {
  const relative = route.replace(/^\/+/, '').replace(/\/+$/, '');

  return path.join(DIST_DIR, relative, 'index.html');
}

function readPage(route) {
  const file = pageFile(route);
  assert.ok(
    existsSync(file),
    `no page was built for ${route} (expected ${file})`,
  );

  return readFileSync(file, 'utf8');
}

/** The slug of a term: its name in lower case. */
function termSlug(name) {
  return String(name).trim().toLowerCase();
}

/** The number of capital letters a spelling carries. */
function capitals(name) {
  return (name.match(/[A-Z]/g) ?? []).length;
}

/**
 * The name a term is shown with.
 *
 * The posts spell a term as they please, and every spelling reaches the same
 * term. The name carries the capitals the posts gave it, and a term they only
 * ever wrote in lower case is shown with its first letter in upper case. A
 * term spelled more than one way is named with the spelling that carries the
 * most capitals, and with the one used most when the spellings carry as many.
 */
function termName(names) {
  const counts = new Map();

  for (const name of names) {
    const spelling = String(name).trim();

    if (spelling === '') continue;

    counts.set(spelling, (counts.get(spelling) ?? 0) + 1);
  }

  const chosen =
    [...counts.keys()].sort(
      (a, b) =>
        capitals(b) - capitals(a) ||
        counts.get(b) - counts.get(a) ||
        a.localeCompare(b, 'en'),
    )[0] ?? '';

  return capitals(chosen) > 0
    ? chosen
    : chosen.charAt(0).toUpperCase() + chosen.slice(1);
}

/** The terms of the corpus, per taxonomy, with the posts that carry them. */
function collectTerms(field) {
  const spellings = new Map();
  const members = new Map();

  for (const post of posts) {
    for (const value of post[field] ?? []) {
      const slug = termSlug(value);

      if (!spellings.has(slug)) spellings.set(slug, []);
      spellings.get(slug).push(String(value).trim());

      if (!members.has(slug)) members.set(slug, []);
      members.get(slug).push(post);
    }
  }

  return [...spellings.entries()].map(([slug, names]) => ({
    slug,
    name: termName(names),
    posts: members.get(slug),
  }));
}

const tagTerms = collectTerms('tags');
const categoryTerms = collectTerms('categories');

/** The slug of a series, as the URL of the series spells it. */
function routeSlug(name) {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** The name a series page shows: the spelling the posts use most. */
function spellingOf(names) {
  const counts = new Map();

  for (const name of names) {
    const spelling = String(name).trim();

    if (spelling === '') continue;

    counts.set(spelling, (counts.get(spelling) ?? 0) + 1);
  }

  return (
    [...counts.keys()].sort(
      (a, b) =>
        counts.get(b) - counts.get(a) ||
        capitals(b) - capitals(a) ||
        a.localeCompare(b, 'en'),
    )[0] ?? ''
  );
}

/** The series of the corpus, with the posts that carry them. */
function collectSeries() {
  const spellings = new Map();
  const members = new Map();

  for (const post of posts) {
    for (const value of post.series ?? []) {
      const slug = routeSlug(value);

      if (slug === '') continue;

      if (!spellings.has(slug)) spellings.set(slug, []);
      spellings.get(slug).push(String(value).trim());

      if (!members.has(slug)) members.set(slug, []);
      members.get(slug).push(post);
    }
  }

  return [...spellings.entries()].map(([slug, names]) => ({
    slug,
    name: spellingOf(names),
    posts: members.get(slug),
  }));
}

const seriesTerms = collectSeries();

/** The visible text of an HTML document, without tags and without repeated spaces. */
function textContent(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The heading texts of a page. */
function headingTexts(html) {
  return [...html.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)].map(
    (match) => textContent(match[1]),
  );
}

/** The links of a page, in the order they appear. */
function links(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(
    (match) => match[1],
  );
}

/** The slugs of the posts a page links to, in the order they appear. */
function linkedPosts(html) {
  return links(html)
    .map((href) => /^\/post\/([^/]+)\/$/.exec(href)?.[1])
    .filter((slug) => slug !== undefined);
}

/**
 * The articles the page of an article shows as belonging to it.
 *
 * The block is an `aside` that holds the articles, so the articles are read
 * from it.
 *
 * @param {string} html The page of an article.
 * @returns {string[]} The slugs of the articles, in the order they appear.
 */
function relatedOf(html) {
  const block =
    html.match(
      /<aside\b[^>]*class="[^"]*\brelated-content\b[^"]*"[\s\S]*?<\/aside>/,
    )?.[0] ?? '';

  return linkedPosts(block);
}

/** The escaping a text gets when it is written into a page. */
function unescapeHtml(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

/** The content of a meta tag of a page. */
function metaContent(html, attribute, value) {
  const pattern = new RegExp(
    `<meta\\s+${attribute}="${value}"\\s+content="([^"]*)"`,
  );

  return unescapeHtml(pattern.exec(html)?.[1] ?? '');
}

describe('the terms of a series', () => {
  it('builds the slug of a series without spaces', () => {
    assert.equal(
      seriesSlug('this month for pythonistas'),
      'this-month-for-pythonistas',
    );
    assert.equal(seriesSlug('  One  Liner  '), 'one-liner');
    assert.equal(seriesSlug('ASTRO & Hugo'), 'astro-hugo');
    assert.equal(seriesSlug('月报 2026'), '月报-2026');
    assert.equal(seriesSlug('   ---  '), '');
  });

  it('shows a series in the spelling its posts use', () => {
    assert.equal(
      seriesName(['one liner', 'one liner', 'One Liner']),
      'one liner',
    );
    assert.equal(seriesName(['mojo', 'Mojo']), 'Mojo');
    assert.equal(seriesName(['uv']), 'uv');
  });

  it('collects the posts of a series by slug and skips blank names', () => {
    const first = {
      id: 'a',
      data: {
        date: new Date('2026-01-01T00:00:00Z'),
        series: ['Mojo', 'one liner', '  '],
      },
    };
    const second = {
      id: 'b',
      data: {
        date: new Date('2026-02-01T00:00:00Z'),
        series: ['mojo', 'one liner', ''],
      },
    };
    const terms = collectFieldTerms(
      [first, second],
      'series',
      seriesSlug,
      seriesName,
    );

    assert.deepEqual(
      terms.map((term) => ({
        slug: term.slug,
        name: term.name,
        ids: term.posts.map((post) => post.id),
      })),
      [
        { slug: 'mojo', name: 'Mojo', ids: ['b', 'a'] },
        { slug: 'one-liner', name: 'one liner', ids: ['b', 'a'] },
      ],
    );
  });
});

describe('the taxonomies of the built site', () => {
  before(() => {
    buildSite();
  });

  it('serves a page for every tag and every category', () => {
    assert.ok(existsSync(pageFile('/tags/')), 'no index of the tags was built');
    assert.ok(
      existsSync(pageFile('/categories/')),
      'no index of the categories was built',
    );

    for (const term of tagTerms) {
      assert.ok(
        existsSync(pageFile(`/tags/${term.slug}/`)),
        `no page was built for the tag ${term.name}`,
      );
    }

    for (const term of categoryTerms) {
      assert.ok(
        existsSync(pageFile(`/categories/${term.slug}/`)),
        `no page was built for the category ${term.name}`,
      );
    }
  });

  it('shows every term with its own name', () => {
    for (const term of [...tagTerms, ...categoryTerms]) {
      const route = term.slug;
      const html = readPage(
        tagTerms.includes(term) ? `/tags/${route}/` : `/categories/${route}/`,
      );

      assert.ok(
        headingTexts(html).includes(term.name),
        `the term ${term.name} is not shown with its own name`,
      );
    }
  });

  it('lists only the posts of a term on its page', () => {
    for (const term of tagTerms) {
      const html = readPage(`/tags/${term.slug}/`);
      const expected = term.posts.map((post) => post.slug).sort();
      const listed = linkedPosts(html).sort();

      assert.deepEqual(
        listed,
        expected,
        `the page of the tag ${term.name} lists the wrong posts`,
      );
    }

    for (const term of categoryTerms) {
      const html = readPage(`/categories/${term.slug}/`);
      const expected = term.posts.map((post) => post.slug).sort();
      const listed = linkedPosts(html).sort();

      assert.deepEqual(
        listed,
        expected,
        `the page of the category ${term.name} lists the wrong posts`,
      );
    }
  });

  it('serves a page for every series, at a URL without spaces', () => {
    assert.ok(
      existsSync(pageFile('/series/')),
      'no index of the series was built',
    );

    for (const term of seriesTerms) {
      assert.ok(
        existsSync(pageFile(`/series/${term.slug}/`)),
        `no page was built for the series ${term.name}`,
      );
    }

    assert.ok(
      readdirSync(path.join(DIST_DIR, 'series')).every(
        (name) => !name.includes(' '),
      ),
      'a series was served at a URL with a space',
    );
  });

  it('shows every series with the spelling its posts use', () => {
    for (const term of seriesTerms) {
      const html = readPage(`/series/${term.slug}/`);

      assert.ok(
        headingTexts(html).includes(term.name),
        `the series ${term.name} is not shown with its own name`,
      );
    }
  });

  it('gives every series page its canonical URL', () => {
    assert.ok(
      readPage('/series/').includes(
        `<link rel="canonical" href="${SITE}/series/">`,
      ),
      'the index of the series has no canonical URL',
    );

    for (const term of seriesTerms) {
      assert.ok(
        readPage(`/series/${term.slug}/`).includes(
          `<link rel="canonical" href="${SITE}/series/${term.slug}/">`,
        ),
        `the page of the series ${term.name} has no canonical URL`,
      );
    }
  });

  it('lists only the posts of a series, from the newest to the oldest', () => {
    for (const term of seriesTerms) {
      const html = readPage(`/series/${term.slug}/`);
      const expected = [...term.posts]
        .sort(
          (a, b) =>
            new Date(b.date) - new Date(a.date) ||
            a.slug.localeCompare(b.slug, 'en'),
        )
        .map((post) => post.slug);

      assert.deepEqual(
        linkedPosts(html),
        expected,
        `the page of the series ${term.name} lists the wrong posts`,
      );
    }
  });

  it('lists every series on the index of the series, most posts first', () => {
    const html = readPage('/series/');
    const expected = [...seriesTerms]
      .sort(
        (a, b) =>
          b.posts.length - a.posts.length || a.name.localeCompare(b.name, 'en'),
      )
      .map((term) => `/series/${term.slug}/`);

    assert.ok(headingTexts(html).includes('Series'));
    assert.ok(
      textContent(html).includes(
        `${seriesTerms.length} series, most posts first`,
      ),
      'the index of the series does not count the series',
    );
    assert.match(
      html,
      /<ul\b[^>]*class="[^"]*\bterm-list--single\b[^"]*"/,
      'the index of the series is not a single column',
    );
    assert.deepEqual(
      links(html).filter(
        (href) => href.startsWith('/series/') && href !== '/series/',
      ),
      expected,
      'the index of the series does not link every series, most posts first',
    );
  });

  it('links the series from the homepage', () => {
    assert.ok(
      links(readPage('/')).includes('/series/'),
      'the homepage does not link the series',
    );
  });

  it('links the series of a post from the post', () => {
    let withSeries = 0;

    for (const post of posts) {
      const html = readPage(`/post/${post.slug}/`);
      const expected = [
        ...new Set(
          (post.series ?? []).map(routeSlug).filter((slug) => slug !== ''),
        ),
      ].map((slug) => `/series/${slug}/`);
      const listed = links(html).filter((href) => href.startsWith('/series/'));

      assert.deepEqual(
        listed,
        expected,
        `the page of ${post.slug} links the wrong series`,
      );

      if (expected.length === 0) {
        assert.doesNotMatch(
          html,
          /class="taxonomy-label">Series</,
          `the page of ${post.slug} shows a series it does not have`,
        );
      } else {
        withSeries += 1;
      }
    }

    assert.ok(withSeries > 0, 'no post page links a series');
  });

  it('puts the series of a post between its categories and its tags', () => {
    const post = posts.find(
      (post) =>
        (post.series ?? []).length > 0 &&
        (post.categories ?? []).length > 0 &&
        (post.tags ?? []).length > 0,
    );

    assert.ok(
      post,
      'the corpus has no post with categories, a series and tags',
    );

    const html = readPage(`/post/${post.slug}/`);
    const categories = html.indexOf('taxonomy-label">Categories');
    const series = html.indexOf('taxonomy-label">Series');
    const tags = html.indexOf('taxonomy-label">Tags');

    assert.ok(
      categories >= 0 && series > categories && tags > series,
      `the page of ${post.slug} does not order Categories, Series, Tags`,
    );
  });

  it('links every taxonomy page from the homepage', () => {
    const html = readPage('/');
    const linked = links(html);

    assert.ok(linked.includes('/tags/'), 'the homepage does not link the tags');
    assert.ok(
      linked.includes('/categories/'),
      'the homepage does not link the categories',
    );

    const tagIndex = links(readPage('/tags/'));

    for (const term of tagTerms) {
      assert.ok(
        tagIndex.includes(`/tags/${term.slug}/`),
        `the index of the tags does not link the tag ${term.name}`,
      );
    }

    const categoryIndex = links(readPage('/categories/'));

    for (const term of categoryTerms) {
      assert.ok(
        categoryIndex.includes(`/categories/${term.slug}/`),
        `the index of the categories does not link the category ${term.name}`,
      );
    }
  });

  it('orders the archive from the newest post to the oldest', () => {
    const html = readPage('/archives/');
    const expected = [...posts]
      .sort(
        (a, b) =>
          new Date(b.date) - new Date(a.date) ||
          a.slug.localeCompare(b.slug, 'en'),
      )
      .map((post) => post.slug);

    assert.deepEqual(
      linkedPosts(html),
      expected,
      'the archive does not list the posts from the newest to the oldest',
    );
  });

  it('shows the articles that belong to an article', () => {
    const bySlug = new Map(posts.map((post) => [post.slug, post]));
    let withRelated = 0;

    for (const post of posts) {
      const html = readPage(`/post/${post.slug}/`);
      const related = relatedOf(html);

      assert.ok(
        related.length <= 5,
        `the page of ${post.slug} shows ${related.length} related articles`,
      );
      assert.equal(
        new Set(related).size,
        related.length,
        `the page of ${post.slug} shows the same article twice`,
      );

      for (const slug of related) {
        assert.notEqual(
          slug,
          post.slug,
          `the page of ${post.slug} relates the article to itself`,
        );

        const other = bySlug.get(slug);

        assert.ok(
          other,
          `the page of ${post.slug} relates it to ${slug}, which is no article of the site`,
        );
        assert.ok(
          new Date(other.date) <= new Date(post.date),
          `the page of ${post.slug} relates it to the later article ${slug}`,
        );
        assert.ok(
          sharesTerm(post, other),
          `the page of ${post.slug} relates it to ${slug}, which shares no term`,
        );
      }

      if (related.length === 0) continue;

      withRelated += 1;
      assert.ok(
        headingTexts(html).includes('Related content'),
        `the page of ${post.slug} has no block of related articles`,
      );
    }

    assert.ok(withRelated > 0, 'no page shows related articles');
  });

  it('publishes the posts in the feed', () => {
    const feed = path.join(DIST_DIR, 'rss.xml');
    assert.ok(existsSync(feed), 'no feed was built at /rss.xml');

    const xml = readFileSync(feed, 'utf8');
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(
      (match) => match[1],
    );

    assert.equal(
      items.length,
      posts.length,
      'the feed does not hold every post',
    );

    for (const post of posts) {
      const item = items.find((entry) =>
        entry.includes(`<link>${SITE}/post/${post.slug}/</link>`),
      );

      assert.ok(item, `the feed has no item for ${post.slug}`);

      const pubDate = /<pubDate>([^<]*)<\/pubDate>/.exec(item)?.[1];
      assert.ok(
        pubDate &&
          new Date(pubDate).getTime() === new Date(post.date).getTime(),
        `the item of ${post.slug} carries the wrong date`,
      );
    }
  });

  it('publishes the whole of every post in the feed', () => {
    const xml = readFileSync(path.join(DIST_DIR, 'rss.xml'), 'utf8');
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(
      (match) => match[1],
    );

    for (const post of posts) {
      const item = items.find((entry) =>
        entry.includes(`<link>${SITE}/post/${post.slug}/</link>`),
      );

      assert.ok(item, `the feed has no item for ${post.slug}`);

      const description = decodeXml(
        /<description>([\s\S]*?)<\/description>/.exec(item)?.[1] ?? '',
      );
      const article = articleOf(readPage(`/post/${post.slug}/`));

      assert.ok(article, `the page of ${post.slug} has no body`);

      assert.ok(
        description.length > String(post.description ?? '').length,
        `the item of ${post.slug} holds no more than its summary`,
      );

      assert.equal(
        compact(description),
        compact(article),
        `the item of ${post.slug} holds no more than its summary`,
      );
    }
  });

  it('lists the routes of the site in the sitemap', () => {
    const index = path.join(DIST_DIR, 'sitemap-index.xml');
    assert.ok(existsSync(index), 'no sitemap index was built');

    const indexXml = readFileSync(index, 'utf8');
    const sitemap = /<loc>([^<]*sitemap-[^<]*)<\/loc>/.exec(indexXml)?.[1];
    assert.ok(sitemap, 'the sitemap index names no sitemap');

    const file = path.join(
      DIST_DIR,
      sitemap.replace(/^https?:\/\/[^/]+\//, '').replace(/^.*\//, ''),
    );
    const xml = readFileSync(file, 'utf8');

    for (const post of posts) {
      assert.ok(
        xml.includes(`<loc>${SITE}/post/${post.slug}/</loc>`),
        `the sitemap does not list ${post.slug}`,
      );
    }

    assert.ok(
      xml.includes(`<loc>${SITE}/tags/</loc>`),
      'the sitemap does not list the tags',
    );
    assert.ok(
      xml.includes(`<loc>${SITE}/categories/</loc>`),
      'the sitemap does not list the categories',
    );
    assert.ok(
      xml.includes(`<loc>${SITE}/series/</loc>`),
      'the sitemap does not list the series',
    );

    for (const term of seriesTerms) {
      assert.ok(
        xml.includes(`<loc>${SITE}/series/${term.slug}/</loc>`),
        `the sitemap does not list the series ${term.name}`,
      );
    }
  });

  it('describes every post for social networks', () => {
    for (const post of posts) {
      const html = readPage(`/post/${post.slug}/`);

      assert.equal(
        metaContent(html, 'property', 'og:title'),
        post.title,
        `the post ${post.slug} has no og:title`,
      );
      assert.equal(
        metaContent(html, 'property', 'og:description'),
        post.description,
        `the post ${post.slug} has no og:description`,
      );
      assert.equal(
        metaContent(html, 'property', 'og:url'),
        `${SITE}/post/${post.slug}/`,
        `the post ${post.slug} has no og:url`,
      );
      assert.equal(
        metaContent(html, 'property', 'og:site_name'),
        'BlueberryPy',
        `the post ${post.slug} has no og:site_name`,
      );
      assert.equal(
        metaContent(html, 'property', 'og:type'),
        'article',
        `the post ${post.slug} is not described as an article`,
      );
      assert.equal(
        metaContent(html, 'property', 'article:published_time'),
        post.date,
        `the post ${post.slug} has no publication date`,
      );
      assert.equal(
        metaContent(html, 'property', 'article:modified_time'),
        post.date,
        `the post ${post.slug} has no modification date`,
      );
      assert.equal(
        metaContent(html, 'name', 'twitter:site'),
        '@linzeyang',
        `the post ${post.slug} has no twitter:site`,
      );
      assert.equal(
        metaContent(html, 'name', 'twitter:creator'),
        '@linzeyang',
        `the post ${post.slug} has no twitter:creator`,
      );

      for (const tag of post.tags ?? []) {
        assert.ok(
          html.includes(`<meta property="article:tag" content="${tag}">`),
          `the post ${post.slug} does not carry the tag ${tag}`,
        );
      }

      const cover = post.image;
      const ogImage = metaContent(html, 'property', 'og:image');

      if (cover) {
        assert.ok(ogImage, `the post ${post.slug} has a cover but no og:image`);
        assert.ok(
          ogImage.startsWith(SITE),
          `the og:image of ${post.slug} is not an absolute URL`,
        );
        assert.equal(
          metaContent(html, 'name', 'twitter:card'),
          'summary',
          `the post ${post.slug} has a cover but no twitter:card`,
        );
        assert.ok(
          metaContent(html, 'name', 'twitter:image'),
          `the post ${post.slug} has a cover but no twitter:image`,
        );
      } else {
        assert.equal(
          ogImage,
          '',
          `the post ${post.slug} has no cover but an og:image`,
        );
        assert.equal(
          metaContent(html, 'name', 'twitter:image'),
          '',
          `the post ${post.slug} has no cover but a twitter:image`,
        );
      }
    }
  });

  it('shows the license of an article and the footer of the site', () => {
    for (const post of posts) {
      const html = readPage(`/post/${post.slug}/`);

      assert.ok(
        textContent(html).includes('Licensed under CC BY-NC-SA 4.0'),
        `the post ${post.slug} does not name its license`,
      );
    }

    const footer = textContent(readPage('/'));
    assert.ok(
      footer.includes(`© 2024 - ${new Date().getFullYear()} BlueberryPy`),
      'the footer does not show the years the site has been running',
    );
  });
});
