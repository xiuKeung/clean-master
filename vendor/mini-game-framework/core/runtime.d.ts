import { Mixer } from "./audio.js";
import { Save } from "./state.js";
import { type Platform } from "../platform/index.js";
export declare function images<K extends string>(urls: Record<K, string>): Promise<Record<K, HTMLImageElement>>;
export declare function runtime<T extends object>(id: string, defaults: T, adapter?: Partial<Platform>): {
    audio: Mixer;
    save: Save<T>;
    platform: {
        vibrate: (ms: number) => void;
        ads: (placement: string) => Promise<"reward" | "dismissed" | "unavailable">;
        purchase: (sku: string) => Promise<"cancelled" | "unavailable" | {
            receipt: string;
        }>;
        track: (event: string, fields: Record<string, string | number>) => void;
    };
};
export declare function stage(canvas: HTMLCanvasElement, w: number, h: number, input: (phase: "down" | "move" | "up", x: number, y: number) => void, frame: (dt: number) => void): () => void;
export declare function debug(api: Record<string, () => unknown>): void;
