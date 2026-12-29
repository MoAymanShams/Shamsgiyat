import fs from "node:fs";
import path from "node:path";

const CHUNKS_DIR = path.resolve(".next/static/chunks");
const MAX_SINGLE_CHUNK_KB = 600;
const MAX_TOTAL_JS_KB = 2200;

if (!fs.existsSync(CHUNKS_DIR)) {
  console.error("Bundle budget check failed: .next/static/chunks not found. Run `npm run build` first.");
  process.exit(1);
}

const allJsFiles = fs
  .readdirSync(CHUNKS_DIR)
  .filter((f) => f.endsWith(".js"))
  .map((f) => {
    const fullPath = path.join(CHUNKS_DIR, f);
    const content = fs.readFileSync(fullPath, "utf8");
    const kb = Math.round((fs.statSync(fullPath).size / 1024) * 10) / 10;
    const isAdminOnly = content.includes("keystatic");
    const isLazySecret =
      content.includes("SLEEP-EARLY-100") ||
      content.includes("shams-client-luxury");
    return { file: f, kb, isAdminOnly, isLazySecret };
  })
  .sort((a, b) => b.kb - a.kb);

const jsFiles = allJsFiles.filter(
  (item) => !item.isAdminOnly && !item.isLazySecret
);
const adminFiles = allJsFiles.filter((item) => item.isAdminOnly);
const lazySecretFiles = allJsFiles.filter(
  (item) => !item.isAdminOnly && item.isLazySecret
);
const totalKb = Math.round(jsFiles.reduce((sum, item) => sum + item.kb, 0) * 10) / 10;
const adminKb = Math.round(adminFiles.reduce((sum, item) => sum + item.kb, 0) * 10) / 10;
const lazySecretKb =
  Math.round(lazySecretFiles.reduce((sum, item) => sum + item.kb, 0) * 10) / 10;
const largest = jsFiles[0];

console.log(
  `Bundle report: ${jsFiles.length} visitor JS chunks | total ${totalKb} KB (budget ${MAX_TOTAL_JS_KB} KB) | largest ${largest?.file ?? "none"} (${largest?.kb ?? 0} KB, budget ${MAX_SINGLE_CHUNK_KB} KB)`
);
if (adminFiles.length > 0) {
  console.log(
    `Isolated admin chunks (Keystatic, not loaded by visitors): ${adminFiles.length} chunk(s), ${adminKb} KB`
  );
}
if (lazySecretFiles.length > 0) {
  console.log(
    `Isolated lazy chunks (SecretPlayground, loaded only on trigger): ${lazySecretFiles.length} chunk(s), ${lazySecretKb} KB`
  );
}

let failed = false;
if (largest && largest.kb > MAX_SINGLE_CHUNK_KB) {
  console.error(
    `BUDGET EXCEEDED: largest chunk ${largest.file} is ${largest.kb} KB > ${MAX_SINGLE_CHUNK_KB} KB`
  );
  failed = true;
}
if (totalKb > MAX_TOTAL_JS_KB) {
  console.error(`BUDGET EXCEEDED: total JS is ${totalKb} KB > ${MAX_TOTAL_JS_KB} KB`);
  failed = true;
}

if (failed) process.exit(1);
console.log("Bundle budget check passed.");
