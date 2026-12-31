export interface Platform {
    vibrate(ms: number): void;
    ads?: (placement: string) => Promise<"reward" | "dismissed" | "unavailable">;
    purchase?: (sku: string) => Promise<"cancelled" | "unavailable" | {
        receipt: string;
    }>;
    track?: (event: string, fields: Record<string, string | number>) => void;
}
export declare function createPlatform(adapter?: Partial<Platform>): {
    vibrate: (ms: number) => void;
    ads: (placement: string) => Promise<"reward" | "dismissed" | "unavailable">;
    purchase: (sku: string) => Promise<"cancelled" | "unavailable" | {
        receipt: string;
    }>;
    track: (event: string, fields: Record<string, string | number>) => void;
};
