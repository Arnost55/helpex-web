import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const MAX_HEADER_LINE_BYTES = 2000;
const root = resolve("out");

function normalizeBasePath(value) {
  const trimmed = (value ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

const basePath = normalizeBasePath(process.env.SITE_BASE_PATH);
const required = [
  "index.html",
  "product/index.html",
  "architecture/index.html",
  "security/index.html",
  "developers/index.html",
  "about/index.html",
  "contact/index.html",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "_headers",
];
const failures = [];

for (const item of required) {
  if (!existsSync(join(root, item))) failures.push(`Missing export file: ${item}`);
}

const htmlFiles = [];
function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (extname(path) === ".html") htmlFiles.push(path);
  }
}
if (existsSync(root)) walk(root);

function sha256Source(content) {
  return `'sha256-${createHash("sha256").update(content, "utf8").digest("base64")}'`;
}

function decodeHtmlAttr(value) {
  return value.replace(/&(quot|apos|amp|lt|gt|#\d+|#x[0-9a-f]+);/gi, (full, entity) => {
    const lower = entity.toLowerCase();
    if (lower.startsWith("#x")) {
      const codePoint = Number.parseInt(lower.slice(2), 16);
      return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : full;
    }
    if (lower.startsWith("#")) {
      const codePoint = Number.parseInt(lower.slice(1), 10);
      return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : full;
    }
    switch (lower) {
      case "quot":
        return '"';
      case "apos":
        return "'";
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      default:
        return full;
    }
  });
}

function parseHeadersFile(contents) {
  const rules = [];
  let current = null;

  for (const rawLine of contents.replace(/\r\n/g, "\n").split("\n")) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const lineBytes = Buffer.byteLength(rawLine, "utf8");
    if (lineBytes > MAX_HEADER_LINE_BYTES) {
      failures.push(`_headers line exceeds ${MAX_HEADER_LINE_BYTES} bytes (${lineBytes}): ${trimmed.slice(0, 80)}...`);
    }

    if (!/^\s/.test(rawLine)) {
      current = { pattern: trimmed, headers: [] };
      rules.push(current);
      continue;
    }

    if (!current) {
      failures.push(`Orphan header line in _headers: ${trimmed}`);
      continue;
    }

    if (trimmed.startsWith("! ")) {
      current.headers.push({ detach: true, name: trimmed.slice(2).trim().toLowerCase() });
      continue;
    }

    const colonIndex = trimmed.indexOf(":");
    if (colonIndex === -1) {
      failures.push(`Malformed header line in _headers: ${trimmed}`);
      continue;
    }
    current.headers.push({
      detach: false,
      name: trimmed.slice(0, colonIndex).trim().toLowerCase(),
      value: trimmed.slice(colonIndex + 1).trim(),
    });
  }

  return rules;
}

function patternMatchesPath(pattern, requestPath) {
  if (pattern === "/*") return true;
  if (pattern.endsWith("/*")) {
    return requestPath.startsWith(pattern.slice(0, -1));
  }
  return pattern === requestPath;
}

function effectiveHeadersForPath(rules, requestPath) {
  const map = new Map();
  for (const rule of rules) {
    if (!patternMatchesPath(rule.pattern, requestPath)) continue;
    for (const entry of rule.headers) {
      if (entry.detach) {
        map.delete(entry.name);
      } else {
        const existing = map.get(entry.name) ?? [];
        existing.push(entry.value);
        map.set(entry.name, existing);
      }
    }
  }
  return map;
}

function parseCspDirectives(cspValue) {
  const directives = new Map();
  for (const part of cspValue.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...tokens] = trimmed.split(/\s+/);
    directives.set(name.toLowerCase(), new Set(tokens));
  }
  return directives;
}

function routePathCandidates(relPosixPath) {
  if (relPosixPath === "index.html") {
    return basePath ? [`${basePath}/`, `${basePath}/index.html`] : ["/", "/index.html"];
  }
  if (relPosixPath.endsWith("/index.html")) {
    const dir = relPosixPath.slice(0, -"/index.html".length);
    return [`${basePath}/${dir}/`, `${basePath}/${relPosixPath}`];
  }
  return [`${basePath}/${relPosixPath}`];
}

const headersPath = join(root, "_headers");
const headerRules = existsSync(headersPath) ? parseHeadersFile(readFileSync(headersPath, "utf8")) : [];
if (existsSync(headersPath)) {
  const fallbackRules = headerRules.filter((rule) => rule.pattern === "/*");
  if (fallbackRules.length !== 1) {
    failures.push(`Expected exactly 1 fallback /* rule in _headers, found ${fallbackRules.length}`);
  } else {
    const fallbackCspValues = effectiveHeadersForPath(fallbackRules, "/__fallback_check__").get("content-security-policy") ?? [];
    if (fallbackCspValues.length !== 1) {
      failures.push(`Expected exactly 1 Content-Security-Policy header in fallback /* rule, found ${fallbackCspValues.length}`);
    } else {
      const directives = parseCspDirectives(fallbackCspValues[0]);
      const scriptSrc = directives.get("script-src") ?? new Set();
      const styleSrc = directives.get("style-src") ?? new Set();
      if (scriptSrc.has("'unsafe-inline'")) {
        failures.push("Fallback /* CSP script-src allows 'unsafe-inline'");
      }
      if (scriptSrc.has("'unsafe-eval'")) {
        failures.push("Fallback /* CSP script-src allows 'unsafe-eval'");
      }
      if (styleSrc.has("'unsafe-inline'")) {
        failures.push("Fallback /* CSP style-src allows 'unsafe-inline'");
      }
    }
  }
}
const cspStats = [];

const manifestPath = join(root, "manifest.webmanifest");
if (existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const manifestUrls = [];
    if (manifest.start_url) manifestUrls.push({ label: "start_url", url: manifest.start_url });
    if (manifest.scope) manifestUrls.push({ label: "scope", url: manifest.scope });
    for (const icon of manifest.icons ?? []) {
      manifestUrls.push({ label: `icon ${icon.src}`, url: icon.src });
    }

    for (const { label, url } of manifestUrls) {
      if (typeof url !== "string" || !url.startsWith("/")) {
        failures.push(`Manifest ${label} must be root-relative: ${String(url)}`);
        continue;
      }
      if (basePath && url !== basePath && !url.startsWith(`${basePath}/`)) {
        failures.push(`Manifest ${label} missing ${basePath} prefix: ${url}`);
      }
      const stripped = basePath && url.startsWith(`${basePath}/`) ? url.slice(basePath.length) : url;
      const target = join(root, decodeURIComponent(stripped).replace(/^\/+/, ""));
      if (!existsSync(target) && !existsSync(join(target, "index.html"))) {
        failures.push(`Manifest ${label} target missing: ${url}`);
      }
    }
  } catch (error) {
    failures.push(`Invalid manifest.webmanifest: ${String(error)}`);
  }
}

const links = new Set();
for (const file of htmlFiles.sort()) {
  const relPosixPath = relative(root, file).replace(/\\/g, "/");
  const html = readFileSync(file, "utf8");

  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`Missing title: ${relPosixPath}`);
  if (!/<meta name="description" content="[^"]+"/i.test(html)) failures.push(`Missing description: ${relPosixPath}`);
  if (/<script[^>]+src="https?:\/\//i.test(html)) failures.push(`External script found: ${relPosixPath}`);

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = match[1];
    if (value.startsWith("/") && !value.startsWith("//")) links.add(value.split(/[?#]/, 1)[0]);
  }

  const scriptHashes = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/(?:^|\s)src\s*=/i.test(match[1]) && match[2].length > 0) {
      scriptHashes.push(sha256Source(match[2]));
    }
  }
  const styleTagHashes = [];
  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    if (match[1].length > 0) styleTagHashes.push(sha256Source(match[1]));
  }
  const styleAttrHashes = [];
  for (const match of html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const rawStyle = match[1] ?? match[2] ?? "";
    if (rawStyle.length > 0) styleAttrHashes.push(sha256Source(decodeHtmlAttr(rawStyle)));
  }

  for (const requestPath of routePathCandidates(relPosixPath)) {
    const headers = effectiveHeadersForPath(headerRules, requestPath);
    const cspValues = headers.get("content-security-policy") ?? [];
    if (cspValues.length !== 1) {
      failures.push(`Expected exactly 1 effective CSP header for ${requestPath}, found ${cspValues.length}`);
      continue;
    }

    const csp = cspValues[0];
    const directives = parseCspDirectives(csp);
    const scriptSrc = directives.get("script-src") ?? new Set();
    const styleSrc = directives.get("style-src") ?? new Set();

    if (scriptSrc.has("'unsafe-inline'")) {
      failures.push(`CSP script-src allows 'unsafe-inline' for ${requestPath}`);
    }
    if (scriptSrc.has("'unsafe-eval'")) {
      failures.push(`CSP script-src allows 'unsafe-eval' for ${requestPath}`);
    }
    if (styleSrc.has("'unsafe-inline'")) {
      failures.push(`CSP style-src allows 'unsafe-inline' for ${requestPath}`);
    }

    for (const hash of new Set(scriptHashes)) {
      if (!scriptSrc.has(hash)) {
        failures.push(`Missing script-src hash ${hash} for ${requestPath} (${relPosixPath})`);
      }
    }
    for (const hash of new Set(styleTagHashes)) {
      if (!styleSrc.has(hash)) {
        failures.push(`Missing style-src hash ${hash} for ${requestPath} (${relPosixPath})`);
      }
    }
    if (styleAttrHashes.length > 0) {
      if (!styleSrc.has("'unsafe-hashes'")) {
        failures.push(`Missing style-src 'unsafe-hashes' for inline style attributes on ${requestPath}`);
      }
      for (const hash of new Set(styleAttrHashes)) {
        if (!styleSrc.has(hash)) {
          failures.push(`Missing style-src attribute hash ${hash} for ${requestPath} (${relPosixPath})`);
        }
      }
    }
  }

  cspStats.push({
    route: relPosixPath,
    inlineScripts: new Set(scriptHashes).size,
    inlineStyleTags: new Set(styleTagHashes).size,
    inlineStyleAttrs: new Set(styleAttrHashes).size,
  });
}

function resolves(path) {
  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) {
    path = path.slice(basePath.length) || "/";
  }
  if (!path || path === "/") return existsSync(join(root, "index.html"));
  const target = join(root, decodeURIComponent(path).replace(/^\//, ""));
  return existsSync(target) || existsSync(join(target, "index.html")) || existsSync(`${target}.html`);
}
for (const link of links) {
  if (basePath && link !== basePath && !link.startsWith(`${basePath}/`)) {
    failures.push(`Root-relative link missing ${basePath} prefix: ${link}`);
  }
  if (!resolves(link)) failures.push(`Broken local export link: ${link}`);
}

console.log(
  JSON.stringify(
    {
      htmlPages: htmlFiles.length,
      internalAssetsAndRoutesChecked: links.size,
      requiredFiles: required.length,
      cspVerifiedRoutes: cspStats,
      failures,
    },
    null,
    2,
  ),
);
if (failures.length) process.exit(1);
