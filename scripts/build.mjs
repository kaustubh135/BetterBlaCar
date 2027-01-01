import esbuild from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

const rootDir = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
const extOutDir = path.join(rootDir, "dist", "extension");
const firefoxOutDir = path.join(rootDir, "dist", "firefox");
const userscriptOutDir = path.join(rootDir, "dist", "userscript");
const androidOutDir = path.join(rootDir, "dist", "android");
const androidAssetsDir = path.join(rootDir, "apps", "android", "app", "src", "main", "assets");
const docsDir = path.join(rootDir, "docs");
const watchMode = process.argv.includes("--watch");

const userscriptBanner = `// ==UserScript==
// @name         BetterBlaCar — Filter & Route Map
// @namespace    https://github.com/betterblacar
// @version      ${pkg.version}
// @description  Filter BlaBlaCar rides by exact pickup & dropoff distance, area, and driver route on an interactive map.
// @match        https://www.blablacar.in/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==
`;

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildFirefoxManifest(baseManifest) {
  return {
    ...baseManifest,
    background: {
      scripts: ["background.js"],
    },
    browser_specific_settings: {
      gecko: {
        id: "betterblacar@betterblacar.app",
        strict_min_version: "128.0",
        data_collection_permissions: {
          required: ["none"],
        },
      },
      gecko_android: {
        strict_min_version: "128.0",
      },
    },
  };
}

function prepareAssets() {
  const publicDir = path.join(rootDir, "public");
  const popupHtmlSrc = path.join(rootDir, "src", "platforms", "extension", "popup.html");
  const baseManifest = JSON.parse(
    fs.readFileSync(path.join(publicDir, "manifest.json"), "utf8")
  );

  for (const dir of [extOutDir, firefoxOutDir]) {
    fs.mkdirSync(dir, { recursive: true });
    copyDirRecursive(publicDir, dir);
    if (fs.existsSync(popupHtmlSrc)) {
      fs.copyFileSync(popupHtmlSrc, path.join(dir, "popup.html"));
    }
  }

  fs.writeFileSync(
    path.join(firefoxOutDir, "manifest.json"),
    `${JSON.stringify(buildFirefoxManifest(baseManifest), null, 2)}\n`,
    "utf8"
  );
  fs.mkdirSync(userscriptOutDir, { recursive: true });
  fs.mkdirSync(androidOutDir, { recursive: true });
  fs.mkdirSync(androidAssetsDir, { recursive: true });
  fs.mkdirSync(docsDir, { recursive: true });
}

/**
 * Inlines CSS imports as raw strings so Shadow DOM can inject Leaflet + UI styles cleanly
 * without polluting BlaBlaCar's own DOM stylesheets.
 */
const cssTextPlugin = {
  name: "css-text",
  setup(build) {
    build.onResolve({ filter: /\.css\?raw$/ }, (args) => {
      const cleanSpec = args.path.replace(/\?raw$/, "");
      const resolved = cleanSpec.startsWith(".")
        ? path.resolve(args.resolveDir, cleanSpec)
        : require.resolve(cleanSpec, { paths: [args.resolveDir, rootDir] });
      return { path: resolved, namespace: "css-raw" };
    });
    build.onLoad({ filter: /.*/, namespace: "css-raw" }, async (args) => {
      const css = await fs.promises.readFile(args.path, "utf8");
      return { contents: `export default ${JSON.stringify(css)};`, loader: "js" };
    });
  },
};

const commonOptions = {
  bundle: true,
  sourcemap: false,
  minify: false,
  target: ["chrome111", "edge111", "firefox128", "safari16"],
  jsx: "automatic",
  jsxImportSource: "preact",
  plugins: [cssTextPlugin],
  logLevel: "info",
};

function createExtensionConfigs(outDir, bgFormat) {
  return [
    {
      ...commonOptions,
      entryPoints: [path.join(rootDir, "src", "platforms", "extension", "page-hook.ts")],
      outfile: path.join(outDir, "page-hook.js"),
      format: "iife",
    },
    {
      ...commonOptions,
      entryPoints: [path.join(rootDir, "src", "platforms", "extension", "content.ts")],
      outfile: path.join(outDir, "content.js"),
      format: "iife",
    },
    {
      ...commonOptions,
      entryPoints: [path.join(rootDir, "src", "platforms", "extension", "background.ts")],
      outfile: path.join(outDir, "background.js"),
      format: bgFormat,
    },
    {
      ...commonOptions,
      entryPoints: [path.join(rootDir, "src", "platforms", "extension", "popup.ts")],
      outfile: path.join(outDir, "popup.js"),
      format: "iife",
    },
  ];
}

async function buildAll() {
  prepareAssets();

  const configs = [
    ...createExtensionConfigs(extOutDir, "esm"),
    ...createExtensionConfigs(firefoxOutDir, "iife"),
    {
      ...commonOptions,
      entryPoints: [path.join(rootDir, "src", "platforms", "userscript", "index.ts")],
      outfile: path.join(userscriptOutDir, "betterblacar.user.js"),
      format: "iife",
      banner: { js: userscriptBanner },
    },
    {
      ...commonOptions,
      entryPoints: [path.join(rootDir, "src", "platforms", "android", "index.ts")],
      outfile: path.join(androidOutDir, "bundle.js"),
      format: "iife",
      minify: true,
    },
  ];

  if (watchMode) {
    const contexts = await Promise.all(configs.map((cfg) => esbuild.context(cfg)));
    await Promise.all(contexts.map((ctx) => ctx.watch()));
    console.log("[BetterBlaCar] Watching Android, Chrome/Edge, Firefox, and Userscript sources...");
  } else {
    await Promise.all(configs.map((cfg) => esbuild.build(cfg)));
    const userscriptBuilt = path.join(userscriptOutDir, "betterblacar.user.js");
    const docsUserscript = path.join(docsDir, "betterblacar.user.js");
    const androidBuilt = path.join(androidOutDir, "bundle.js");
    const androidAsset = path.join(androidAssetsDir, "bundle.js");
    fs.copyFileSync(userscriptBuilt, docsUserscript);
    fs.copyFileSync(androidBuilt, androidAsset);
    console.log(`[BetterBlaCar] Built Android bundle -> ${androidBuilt}`);
    console.log(`[BetterBlaCar] Synced Android asset -> ${androidAsset}`);
    console.log(`[BetterBlaCar] Built Chrome/Edge MV3 -> ${extOutDir}`);
    console.log(`[BetterBlaCar] Built Firefox (Desktop & Android) -> ${firefoxOutDir}`);
    console.log(`[BetterBlaCar] Built Userscript -> ${userscriptBuilt}`);
    console.log(`[BetterBlaCar] Synced CDN/Pages script -> ${docsUserscript}`);
  }
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
