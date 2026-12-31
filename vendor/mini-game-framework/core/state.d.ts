export declare class Save<T extends object> {
    private key;
    private storage?;
    data: T;
    constructor(id: string, defaults: T, storage?: Storage);
    set(patch: Partial<T>): void;
}
export declare class Scenes<L, S extends string> {
    private levels;
    private index;
    private start;
    state: S;
    constructor(levels: readonly L[], initial: S);
    get level(): L;
    go(state: S): void;
    load(index?: number): boolean;
    next(): boolean;
}
