// What only this extension needs. `turbowarp-extension-tools repo check` runs first and checks
// what the whole family shares.
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

interface RepoPolicy {
  extensionId: string;
}

interface PackageMetadata {
  name: string;
  version: string;
  dependencies?: Record<string, string>;
}

interface ExtensionManifest {
  formatVersion: number;
  id: string;
  blocks: ({
    opcode: string;
    blockType: string;
    arguments: ({
      id: string;
      type: string;
    })[];
  })[];
  menus: unknown[][];
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function readText(path: string): Promise<string> {
  return readFile(resolve(projectRoot, path), "utf8");
}

async function readJson<T = unknown>(path: string): Promise<T> {
  return JSON.parse(await readText(path)) as T;
}

function requireText(source: string, expected: string, label: string) {
  if (!source.includes(expected)) {
    throw new Error(`${label} does not contain ${expected}.`);
  }
}

function forbidText(source: string, forbidden: string, label: string) {
  if (source.includes(forbidden)) {
    throw new Error(`${label} must not contain ${forbidden}.`);
  }
}

async function collectTextFiles(directory: string, files: string[] = []): Promise<string[]> {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await collectTextFiles(path, files);
      continue;
    }
    if (
      /\.(?:css|d\.ts|html|json|js|md|mjs|ts|tsx|txt|yaml|yml)$/u.test(
        entry.name,
      )
    ) {
      files.push(path);
    }
  }
  return files;
}

const [
  manifest,
  policy,
  extensionManifest,
  readme,
  japaneseReadme,
  englishPage,
  japanesePage,
  license,
] = await Promise.all([
  readJson<PackageMetadata>("package.json"),
  readJson<RepoPolicy>("repo-policy.json"),
  readJson<ExtensionManifest>("dist/extension-manifest.json"),
  readText("README.md"),
  readText("README.ja.md"),
  readText("docs/index.html"),
  readText("docs/ja/index.html"),
  readText("LICENSE"),
]);

if (manifest.name !== "@kubohiroya/turbowarp-qr-display") {
  throw new Error("package.json has an unexpected name.");
}
if (extensionManifest.id !== policy.extensionId) {
  throw new Error("dist/extension-manifest.json has an unexpected extension ID.");
}
if (manifest.dependencies?.qrcode !== "1.5.4") {
  throw new Error("qrcode must stay pinned to 1.5.4, the version the SVG output was verified with.");
}

requireText(license, "9. Miscellaneous", "LICENSE");
requireText(englishPage, "TurboWarp QR Display", "docs/index.html");
requireText(japanesePage, "TurboWarp QR Display", "docs/ja/index.html");
requireText(readme, "English | [日本語](README.ja.md)", "README.md");
requireText(japaneseReadme, "[English](README.md) | 日本語", "README.ja.md");
requireText(readme, "SPDX-License-Identifier: MPL-2.0", "README.md");
requireText(
  japaneseReadme,
  "SPDX-License-Identifier: MPL-2.0",
  "README.ja.md",
);
requireText(readme, "TurboWarp TM", "README.md");
requireText(japaneseReadme, "TurboWarp TM", "README.ja.md");
requireText(englishPage, "TurboWarp TM", "docs/index.html");
requireText(japanesePage, "TurboWarp TM", "docs/ja/index.html");

const cdnUrl = `https://cdn.jsdelivr.net/npm/${manifest.name}@${manifest.version}/dist/qr-display.js`;
requireText(readme, cdnUrl, "README.md");
requireText(japaneseReadme, cdnUrl, "README.ja.md");

const bundle = await readText("dist/qr-display.js");
for (const expected of [
  "Name: QR Display",
  "ID: kubohiroyaqrdisplay",
  "License: MPL-2.0",
  "showQrCode",
  "createQrSvg",
]) {
  requireText(bundle, expected, "dist/qr-display.js");
}

for (const file of await collectTextFiles(projectRoot)) {
  const relativePath = relative(projectRoot, file);
  if (relativePath === "scripts/check-repo.ts") continue;
  const source = await readFile(file, "utf8");
  forbidText(source, ["tm", "pose"].join(""), relativePath);
  forbidText(source, ["TM", "Pose"].join(""), relativePath);
  forbidText(source, ["TM", "POSE"].join(""), relativePath);
  forbidText(source, ["turbowarp", "tm", "pose"].join("-"), relativePath);
}

process.stdout.write("Repository policy is aligned.\n");
