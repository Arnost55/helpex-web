import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const MAX_HEADER_LINE_BYTES = 2000;
const MAX_HEADER_RULE_BLOCKS = 100;
const root = resolve("out");
const templatePath = resolve("public/_headers");
const outputPath = join(root, "_headers");

function normalizeBasePath(value) {
  const trimmed = (value ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

const basePath = normalizeBasePath(process.env.SITE_BASE_PATH);

if (!existsSync(templatePath)) {
  throw new Error(`Missing base headers template: ${templatePath}`);
}
if (!existsSync(root)) {
  throw new Error(`Missing build output directory: ${root}`);
}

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

function walkHtml(directory, results = []) {
  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry);
    if (statSync(fullPath).isDirectory()) walkHtml(fullPath, results);
    else if (extname(fullPath) === ".html") results.push(fullPath);
  }
  return results;
}

function collectInlineHashes(html) {
  const scriptHashes = new Set();
  const styleTagHashes = new Set();
  const styleAttrHashes = new Set();

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/(?:^|\s)src\s*=/i.test(match[1]) && match[2].length > 0) {
      scriptHashes.add(sha256Source(match[2]));
    }
  }
  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    if (match[1].length > 0) {
      styleTagHashes.add(sha256Source(match[1]));
    }
  }
  for (const match of html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const rawStyle = match[1] ?? match[2] ?? "";
    if (rawStyle.length > 0) {
      styleAttrHashes.add(sha256Source(decodeHtmlAttr(rawStyle)));
    }
  }

  return {
    scriptHashes: [...scriptHashes],
    styleTagHashes: [...styleTagHashes],
    styleAttrHashes: [...styleAttrHashes],
  };
}

function routePatternsForFile(relPosixPath) {
  if (relPosixPath === "index.html") {
    return basePath ? [`${basePath}/`, `${basePath}/index.html`] : ["/", "/index.html"];
  }
  if (relPosixPath.endsWith("/index.html")) {
    const dir = relPosixPath.slice(0, -"/index.html".length);
    return [`${basePath}/${dir}/`, `${basePath}/${relPosixPath}`];
  }
  return [`${basePath}/${relPosixPath}`];
}

function parseTemplate(template) {
  const lines = template.replace(/\r\n/g, "\n").split("\n").map((line) => line.trimEnd());
  let cspLine = null;
  const baseLines = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const cspMatch = line.match(/^\s*Content-Security-Policy:\s*(.+)$/i);
    if (cspMatch) {
      cspLine = cspMatch[1].trim();
    } else {
      baseLines.push(line);
    }
  }
  if (!cspLine) {
    throw new Error("Base template public/_headers must contain a Content-Security-Policy directive.");
  }
  return { baseLines, cspLine };
}

function buildRouteCsp(baseCsp, { scriptHashes, styleTagHashes, styleAttrHashes }) {
  const directives = baseCsp
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  let hasScriptSrc = false;
  let hasStyleSrc = false;
  const updated = directives.map((directive) => {
    const [name, ...values] = directive.split(/\s+/);
    const lower = name.toLowerCase();
    if (lower === "script-src") {
      hasScriptSrc = true;
      const filtered = values.filter((token) => token !== "'unsafe-inline'");
      return [name, ...filtered, ...scriptHashes].join(" ");
    }
    if (lower === "style-src") {
      hasStyleSrc = true;
      const filtered = values.filter((token) => token !== "'unsafe-inline'");
      const extra = [...styleTagHashes];
      if (styleAttrHashes.length > 0) {
        extra.push("'unsafe-hashes'", ...styleAttrHashes);
      }
      return [name, ...filtered, ...extra].join(" ");
    }
    return directive;
  });

  if (!hasScriptSrc) throw new Error("Base CSP is missing script-src.");
  if (!hasStyleSrc) throw new Error("Base CSP is missing style-src.");
  return updated.join("; ");
}

const { baseLines, cspLine } = parseTemplate(readFileSync(templatePath, "utf8"));
const htmlFiles = walkHtml(root).sort();

const sections = [
  [
    ...baseLines,
    `  Content-Security-Policy: ${cspLine}`,
  ].join("\n"),
];

const summary = [];
let maxLineBytes = 0;

for (const file of htmlFiles) {
  const relPosixPath = relative(root, file).replace(/\\/g, "/");
  const html = readFileSync(file, "utf8");
  const hashes = collectInlineHashes(html);
  const routeCsp = buildRouteCsp(cspLine, hashes);
  const headerLine = `  Content-Security-Policy: ${routeCsp}`;
  const lineBytes = Buffer.byteLength(headerLine, "utf8");
  if (lineBytes > maxLineBytes) maxLineBytes = lineBytes;
  if (lineBytes > MAX_HEADER_LINE_BYTES) {
    throw new Error(
      `Generated CSP header for ${relPosixPath} is ${lineBytes} bytes (exceeds ${MAX_HEADER_LINE_BYTES}-byte limit).`,
    );
  }

  const patterns = routePatternsForFile(relPosixPath);
  for (const pattern of patterns) {
    sections.push(`${pattern}\n  ! Content-Security-Policy\n${headerLine}`);
  }

  summary.push({
    route: relPosixPath,
    scriptHashes: hashes.scriptHashes.length,
    styleTagHashes: hashes.styleTagHashes.length,
    styleAttrHashes: hashes.styleAttrHashes.length,
    cspLineBytes: lineBytes,
  });
}

if (sections.length > MAX_HEADER_RULE_BLOCKS) {
  throw new Error(
    `Generated _headers contains ${sections.length} rule blocks (exceeds Cloudflare Pages limit of ${MAX_HEADER_RULE_BLOCKS}).`,
  );
}

const output = `${sections.join("\n\n")}\n`;
for (const line of output.split("\n")) {
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > MAX_HEADER_LINE_BYTES) {
    throw new Error(`Header line exceeds ${MAX_HEADER_LINE_BYTES} bytes (${bytes}): ${line.slice(0, 80)}...`);
  }
}

writeFileSync(outputPath, output, "utf8");
console.log(
  JSON.stringify(
    {
      generated: outputPath,
      htmlPages: htmlFiles.length,
      ruleBlocks: sections.length,
      maxLineBytes,
      totalFileBytes: Buffer.byteLength(output, "utf8"),
      routes: summary,
    },
    null,
    2,
  ),
);
