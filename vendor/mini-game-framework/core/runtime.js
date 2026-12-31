import { Mixer } from "./audio.js";
import { Save } from "./state.js";
import { createPlatform } from "../platform/index.js";
export async function images(urls) {
    const result = {};
    await Promise.all(Object.keys(urls).map(async (key) => {
        const image = new Image();
        image.src = urls[key];
        await image.decode();
        result[key] = image;
    }));
    return result;
}
export function runtime(id, defaults, adapter) {
    let storage;
    try {
        storage = localStorage;
    }
    catch { }
    return {
        audio: new Mixer(),
        save: new Save(id, defaults, storage),
        platform: createPlatform(adapter),
    };
}
export function stage(canvas, w, h, input, frame) {
    canvas.width = w;
    canvas.height = h;
    let pointer, raf = 0, last = 0;
    const controller = new AbortController(), options = { signal: controller.signal };
    const release = () => {
        if (pointer !== undefined) {
            pointer = undefined;
            input("up", 0, 0);
        }
    };
    function read(e) {
        if (e.type === "pointerdown" && pointer === undefined && e.button === 0) {
            pointer = e.pointerId;
            canvas.setPointerCapture(pointer);
        }
        if (e.pointerId !== pointer)
            return;
        const r = canvas.getBoundingClientRect();
        input(e.type === "pointerdown" ? "down" : "move", ((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height);
    }
    canvas.addEventListener("pointerdown", read, options);
    canvas.addEventListener("pointermove", read, options);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
        canvas.addEventListener(type, (e) => {
            if (e.pointerId === pointer)
                release();
        }, options);
    window.addEventListener("blur", release, options);
    function tick(t) {
        frame(Math.min(0.05, (t - last) / 1000));
        last = t;
        raf = requestAnimationFrame(tick);
    }
    function visibility() {
        release();
        cancelAnimationFrame(raf);
        if (!document.hidden)
            raf = requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", visibility, options);
    window.addEventListener("resize", release, options);
    visibility();
    return () => {
        release();
        controller.abort();
        cancelAnimationFrame(raf);
    };
}
export function debug(api) {
    Object.assign(window, { __gameDemoDebug: api });
}
