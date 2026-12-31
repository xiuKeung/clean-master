import { copyFile, mkdir, readFile, readdir, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const files = await readdir("dist/web");
const html = await readFile("dist/index.html", "utf8");
if (!html.includes("./web/") || html.includes("main.ts"))
  throw Error("Invalid Pages entry");
for (const file of await readdir("dist/src/assets")) {
  const original = await readFile(resolve("src/assets", file));
  if (!original.equals(await readFile(resolve("dist/src/assets", file))))
    throw Error("Asset mismatch: " + file);
}
await mkdir("web", { recursive: true });
for (const file of files) await copyFile("dist/web/" + file, "web/" + file);
await copyFile("dist/index.html", "index.html");
for (const file of await readdir("web")) {
  if (/^index-[\w-]+\.(js|css)$/.test(file) && !files.includes(file))
    await unlink("web/" + file);
}
