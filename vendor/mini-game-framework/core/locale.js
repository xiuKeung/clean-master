// A shared link overrides the saved preference for this visit only.
export function selectLocale(supported, fallback, requested, saved, browser) {
    const match = (value) => supported.find((lang) => lang === value?.toLowerCase().split("-")[0]);
    return match(requested) ?? match(saved) ?? match(browser) ?? fallback;
}
