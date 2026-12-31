export class Save {
    key;
    storage;
    data;
    constructor(id, defaults, storage) {
        this.storage = storage;
        this.key = "mini:" + id;
        this.data = { ...defaults };
        try {
            const saved = JSON.parse(storage?.getItem(this.key) || "{}");
            for (const key in defaults)
                if (typeof saved[key] === typeof defaults[key])
                    this.data[key] = saved[key];
        }
        catch { }
    }
    set(patch) {
        Object.assign(this.data, patch);
        try {
            this.storage?.setItem(this.key, JSON.stringify(this.data));
        }
        catch { }
    }
}
export class Scenes {
    levels;
    index = 0;
    start;
    state;
    constructor(levels, initial) {
        if (!levels.length)
            throw Error("Empty level list");
        this.levels = levels;
        this.start = this.state = initial;
    }
    get level() {
        return this.levels[this.index];
    }
    go(state) {
        this.state = state;
    }
    load(index = this.index) {
        if (!Number.isInteger(index) || index < 0 || index >= this.levels.length)
            return false;
        this.index = index;
        this.go(this.start);
        return true;
    }
    next() {
        return this.load(this.index + 1);
    }
}
