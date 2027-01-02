import { previewReady } from "./resources";
import { catalog, drawNew, isNew } from "./catalog";
import { copy } from "./locale";
import { levels, type Level } from "./workshop";
import { cleanItem } from "./layers";
import { board } from "./keyboard";

export const fishIcon =
  '<svg viewBox="0 0 64 48" aria-hidden="true"><path fill="#ff9428" stroke="#fff6c9" stroke-width="3" d="M44 20Q56 7 62 10L58 24L62 38Q53 40 44 29C29 50 3 39 2 24C4 7 30 0 44 20Z"/><circle stroke="none" fill="#613820" cx="16" cy="21" r="3"/><path fill="#ffe066" stroke="none" d="M28 24Q40 13 37 29Q33 32 28 24"/></svg>';
export const fishSpots = [
  [68, 45],
  [42, 69],
  [63, 40],
  [70, 61],
  [68, 56],
  [39, 58],
  [29, 64],
  [64, 60],
  [65, 36],
];
const previews = new Map<Level, string>();
export function showCabinet(
  dialog: HTMLDialogElement,
  art: Parameters<typeof cleanItem>[0],
  collected: Level[],
  fish: Level[],
  current: Level,
) {
  dialog.innerHTML =
    '<form method="dialog"><h2>' +
    copy.cabinet +
    " · " +
    collected.length +
    "/" +
    levels.length +
    '</h2><div class="shelves"></div><p></p><button>' +
    copy.close +
    "</button></form>";
  dialog.querySelector("p")!.textContent =
    copy.fish + " " + fish.length + "/" + levels.length + " · " + copy.find;
  const shelf = dialog.querySelector(".shelves")!;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          const img = entry.target as HTMLImageElement;
          const id = levels[Number(img.dataset.index)];
          previewReady(id)
            .then(() => {
              if (!img.isConnected) return;
              img.src = thumbnail(id);
            })
            .catch(() => {
              img.alt = "…";
            });
        }
    },
    { root: shelf, rootMargin: "120px" },
  );
  dialog.onclose = () => observer.disconnect();
  function thumbnail(id: Level) {
    if (!previews.has(id)) {
      const preview = document.createElement("canvas");
      preview.width = 240;
      preview.height = 156;
      const c = preview.getContext("2d")!;
      c.imageSmoothingQuality = "high";
      if (isNew(id)) {
        c.scale(240 / 1100, 156 / 720);
        drawNew(c, art(catalog[id].album), catalog[id]);
      } else {
        const item = id === "keyboard" ? board() : cleanItem(art, id).canvas;
        c.drawImage(item, 0, 0, 240, 156);
        item.width = 0;
      }
      previews.set(id, preview.toDataURL());
      preview.width = 0;
    }
    return previews.get(id)!;
  }
  levels.forEach((id, i) => {
    const slot = document.createElement("div");
    if (collected.includes(id)) {
      const img = new Image();
      img.dataset.index = String(i);
      if (previews.has(id)) img.src = previews.get(id)!;
      else observer.observe(img);
      img.alt = copy.levelNames[i];
      slot.append(img);
      if (fish.includes(id)) slot.insertAdjacentHTML("beforeend", fishIcon);
    } else {
      const mark = document.createElement("b");
      mark.textContent = "?";
      mark.setAttribute("aria-label", copy.locked);
      slot.append(mark);
    }
    slot.append(copy.levelNames[i]);
    shelf.append(slot);
  });
  dialog.showModal();
  shelf.children[levels.indexOf(current)]?.scrollIntoView({ block: "center" });
}
