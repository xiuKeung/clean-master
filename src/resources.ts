import { actions, albums, catalog, isNew, type Tool } from "./catalog";
import { extraTools, levels, type Level } from "./workshop";
import { copy } from "./locale";
import treasures from "./assets/treasures.webp";
import coast from "./assets/coast.webp";
import workshop from "./assets/workshop.webp";
import otter from "./assets/otter.webp";
import deskTools from "./assets/desk-tools.webp";
import shoe from "./assets/shoe.webp";
import tools from "./assets/tools.webp";

const urls = {
  ...albums,
  shoe,
  treasures,
  coast,
  workshop,
  otter,
  deskTools,
  tools,
};
type Key = keyof typeof urls;
const toolSheets: Record<Tool, Key> = {
  brush: "tools",
  jet: "tools",
  towel: "tools",
  soft: "deskTools",
  vac: "deskTools",
  cloth: "deskTools",
  roller: "finale",
  hammer: "workshop",
  blade: "workshop",
  knife: "workshop",
  paint: "workshop",
};
function itemKeys(id: Level): Key[] {
  if (isNew(id)) return [catalog[id].album];
  switch (id) {
    case "coin":
    case "keyboard":
      return [];
    case "otter":
    case "shoe":
      return [id];
    case "window":
      return ["coast"];
    default:
      return ["treasures"];
  }
}
function levelKeys(id: Level) {
  const keys = new Set(itemKeys(id));
  if (isNew(id)) {
    for (const step of catalog[id].steps)
      keys.add(toolSheets[actions[step][0]]);
  } else {
    keys.add(id === "keyboard" ? "deskTools" : "tools");
    if (id === "otter") keys.add("deskTools");
    if (extraTools.some((t) => t.level === id)) keys.add("workshop");
  }
  return [...keys];
}

const ready = new Map<Key, HTMLImageElement>();
const pending = new Map<Key, Promise<void>>();
export function art(key: Key) {
  const image = ready.get(key);
  if (!image) throw Error("Missing level image: " + key);
  return image;
}
async function download(key: Key, background: boolean) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let url: string | undefined;
  try {
    const response = await fetch(urls[key], {
      signal: controller.signal,
      priority: background ? "low" : "high",
    });
    if (!response.ok) throw Error("Image HTTP " + response.status);
    url = URL.createObjectURL(await response.blob());
    const image = new Image();
    image.src = url;
    await image.decode();
    // CSS sprites and canvas share this URL for the lifetime of the page.
    ready.set(key, image);
  } catch (error) {
    if (url) URL.revokeObjectURL(url);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
function load(key: Key, background = false) {
  if (ready.has(key)) return Promise.resolve();
  const existing = pending.get(key);
  if (existing) return existing;
  const request = download(key, background).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

export function previewReady(id: Level) {
  return Promise.all(itemKeys(id).map((key) => load(key, true)));
}
let scheduled: number | undefined;
export function preloadNext(index: number) {
  clearTimeout(scheduled);
  if (
    (navigator as Navigator & { connection?: { saveData: boolean } }).connection
      ?.saveData
  )
    return;
  scheduled = window.setTimeout(() => {
    for (const key of levelKeys(levels[(index + 1) % levels.length]))
      void load(key, true).catch(() => {});
  }, 1200);
}

// Only change the active scene after every required image has decoded.
export async function enter(id: Level, initial = false) {
  const keys = levelKeys(id);
  if (keys.every((k) => ready.has(k))) return true;
  clearTimeout(scheduled);
  const box = document.createElement("dialog");
  box.className = "loading";
  box.innerHTML =
    '<div role="status"></div><progress></progress><div><button class="retry" hidden></button><button class="cancel"></button></div>';
  const message = box.querySelector("div")!,
    bar = box.querySelector("progress")!;
  const cancel = box.querySelector<HTMLButtonElement>(".cancel")!,
    retry = box.querySelector<HTMLButtonElement>(".retry")!;
  cancel.hidden = initial;
  cancel.textContent = copy.cancel;
  retry.textContent = copy.error;
  bar.max = keys.length;
  document.body.append(box);
  box.showModal();
  try {
    return await new Promise<boolean>((resolve) => {
      let attempt = 0;
      function stop() {
        attempt++;
        resolve(false);
      }
      box.oncancel = (e) => {
        e.preventDefault();
        if (!initial) stop();
      };
      cancel.onclick = stop;
      function start() {
        const token = ++attempt;
        retry.hidden = true;
        function update() {
          if (token !== attempt) return;
          bar.value = keys.filter((k) => ready.has(k)).length;
          message.textContent =
            copy.loading + " " + bar.value + "/" + keys.length;
        }
        update();
        Promise.all(keys.map((k) => load(k).then(update)))
          .then(() => {
            if (token === attempt) resolve(true);
          })
          .catch(() => {
            if (token !== attempt) return;
            attempt++;
            message.textContent = copy.levelNames[levels.indexOf(id)];
            retry.hidden = false;
          });
      }
      retry.onclick = start;
      start();
    });
  } finally {
    box.close();
    box.remove();
  }
}
