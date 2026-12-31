export declare class Mixer {
    private ctx?;
    private bus?;
    private gain?;
    private filter?;
    muted: boolean;
    unlock(): void;
    mute(value: boolean): void;
    texture(hz: number, volume: number, q?: number): void;
    stop(): void;
    pop(freq: number, vol?: number, len?: number): void;
}
