import { readFile, stat } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const projectDirectory = path.dirname(fileURLToPath(import.meta.url))
const outputDirectory = path.resolve(projectDirectory, "../dist")
const [html, robots, sitemapIndex, llms, rss] = await Promise.all([
  readFile(path.join(outputDirectory, "index.html"), "utf-8"),
  readFile(path.join(outputDirectory, "robots.txt"), "utf-8"),
  readFile(path.join(outputDirectory, "sitemap-index.xml"), "utf-8"),
  readFile(path.join(outputDirectory, "llms.txt"), "utf-8"),
  readFile(path.join(outputDirectory, "rss.xml"), "utf-8"),
])
const origin = (process.env.VITE_SITE_URL || "https://cost.hagicode.com").replace(/\/+$/u, "")
const configuredBasePath = process.env.VITE_BASE_PATH || "/"
const trimmedBasePath = configuredBasePath.replace(/^\/+|\/+$/gu, "")
const basePath = trimmedBasePath ? `/${trimmedBasePath}/` : "/"
const expectedCanonical = new URL(basePath, `${origin}/`).toString()
const expectedSitemapIndex = new URL("sitemap-index.xml", expectedCanonical).toString()
const expectedOgImage = new URL("og-image.svg", expectedCanonical).toString()
const localAssetPrefix = basePath === "/" ? "/" : basePath

const requiredHtml = [
  "<title>Agent 时代，你会不会被淘汰？ | HagiCode</title>",
  'name="description"',
  'property="og:title"',
  'name="twitter:title"',
  'id="json-ld-webpage"',
  'id="main-content"',
  "你的年薪是",
]

for (const value of requiredHtml) {
  if (!html.includes(value)) {
    throw new Error(`Built homepage is missing expected server-rendered content: ${value}`)
  }
}

if (html.includes('<div id="root"></div>')) {
  throw new Error("Built homepage still contains an empty client-only root")
}

if (!html.includes(`href="${expectedCanonical}"`)) {
  throw new Error(`Built canonical URL does not match the configured site path: ${expectedCanonical}`)
}

// The footer links to the sitemap with a root-relative path; accept the absolute form too.
const sitemapHrefs = [`href="${expectedSitemapIndex}"`, `href="${basePath}sitemap-index.xml"`]
if (!sitemapHrefs.some((href) => html.includes(href))) {
  throw new Error(`Built page does not link to the generated sitemap index: ${expectedSitemapIndex}`)
}

if (!html.includes(`content="${expectedOgImage}"`) || !html.includes(`href="${expectedCanonical}?lang=en-US"`)) {
  throw new Error("Built Open Graph image and locale alternates do not match the configured site path")
}

if (!robots.includes(`Sitemap: ${expectedSitemapIndex}`)) {
  throw new Error("Built robots.txt does not reference the generated sitemap-index.xml for the configured site URL and base path")
}

const childSitemapLocations = [...sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(([, location]) => location)
if (childSitemapLocations.length === 0) {
  throw new Error("Built sitemap-index.xml lists no child sitemaps")
}

const childSitemapFiles = await Promise.all(
  childSitemapLocations.map((location) => {
    const fileName = new URL(location).pathname.split("/").filter(Boolean).pop()
    return readFile(path.join(outputDirectory, fileName ?? ""), "utf-8")
  }),
)
if (!childSitemapFiles.some((content) => content.includes(`<loc>${expectedCanonical}</loc>`))) {
  throw new Error("Built child sitemaps do not list the configured canonical URL")
}

if (!rss.includes("<rss") || !rss.includes(`<link>${expectedCanonical}</link>`)) {
  throw new Error("Built rss.xml is not a valid feed for the configured site URL")
}

if (!llms.trim().startsWith("#")) {
  throw new Error("Built llms.txt is empty or does not start with a Markdown heading")
}

const countOccurrences = (source, pattern) => source.split(pattern).length - 1
const countMatches = (source, regex) => [...source.matchAll(regex)].length

// Locale footers are pre-rendered inside <template data-locale>; they are not visible on the page.
const localeTemplatePattern = /<template\s+data-locale="([^"]+)"[^>]*>([\s\S]*?)<\/template>/gu
const localeTemplates = [...html.matchAll(localeTemplatePattern)]
const visibleHtml = html.replace(localeTemplatePattern, "")

const expectOne = (count, label) => {
  if (count !== 1) {
    throw new Error(`Built homepage must contain exactly one ${label}, found ${count}`)
  }
}

// Consent gate: before a grant the page carries inert descriptors and no analytics loader.
expectOne(countOccurrences(html, 'data-hagilight-analytics="googleAnalytics"'), "Google Analytics consent descriptor")
if (html.includes("googletagmanager.com/gtag/js") || html.includes("sdk.51.la/js-sdk-pro.min.js")) {
  throw new Error("Analytics must not load before consent")
}
expectOne(countMatches(html, /<script[^>]*GoogleAnalytics\.astro_astro_type_script[^>]*>/gu), "click-listener script")
expectOne(countOccurrences(html, 'data-hagilight-analytics="fiftyOneLa"'), "51LA consent descriptor")
expectOne(countOccurrences(visibleHtml, "<hagilight-promoto-banner"), "promotion banner")
expectOne(countOccurrences(visibleHtml, "<footer"), "visible footer outside <template>")

const footerSegment = visibleHtml.match(/<footer[\s\S]*?<\/footer>/u)?.[0] ?? ""
const footerLabels = ["Powered By hagilight@", "Branch:", "Commit:", "Built:"]
for (const label of footerLabels) {
  if (!footerSegment.includes(label)) {
    throw new Error(`Visible footer is missing the build or attribution label: ${label}`)
  }
}
if (localeTemplates.length === 0) {
  throw new Error("Built homepage has no locale footer templates to check")
}
for (const [, locale, template] of localeTemplates) {
  for (const label of footerLabels) {
    if (!template.includes(label)) {
      throw new Error(`Locale footer template ${locale} is missing the build or attribution label: ${label}`)
    }
  }
}

// Every RSS link in every footer (visible and locale templates) must resolve to a published feed file.
const footerSegments = [...html.matchAll(/<footer[\s\S]*?<\/footer>/gu)].map(([segment]) => segment)
const rssHrefs = new Set(footerSegments.flatMap((segment) => [...segment.matchAll(/href="([^"]*rss[^"]*\.xml)"/gu)].map(([, href]) => href)))
if (rssHrefs.size === 0) {
  throw new Error("Built footers link to no RSS feed")
}
for (const href of rssHrefs) {
  const pathname = decodeURIComponent(new URL(href, expectedCanonical).pathname)
  const relativePath = basePath !== "/" && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname.replace(/^\//u, "")
  try {
    await stat(path.join(outputDirectory, relativePath))
  } catch {
    throw new Error(`Footer RSS link does not resolve to a published file: ${href}`)
  }
}

const localAssetUrls = html.matchAll(/(?:src|href)="(\/[^"#?]*)"/gu)
for (const [, assetUrl] of localAssetUrls) {
  if (assetUrl.startsWith("//") || assetUrl.startsWith(localAssetPrefix)) {
    continue
  }

  throw new Error(`Built page contains an asset outside the configured base path: ${assetUrl}`)
}

console.log("Built Cost homepage contains server-rendered content, configured metadata and generated discovery files.")
