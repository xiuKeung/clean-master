// Inject native plugin adapters at the app entry point, never in game scenes.
export function createPlatform(adapter = {}) {
    return {
        vibrate: adapter.vibrate ??
            ((ms) => {
                try {
                    navigator.vibrate?.(ms);
                }
                catch { }
            }),
        ads: adapter.ads ?? (async () => "unavailable"),
        purchase: adapter.purchase ?? (async () => "unavailable"),
        track: adapter.track ?? (() => { }),
    };
}
