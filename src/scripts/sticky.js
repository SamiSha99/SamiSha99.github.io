class StickyButton {
    id = "";
    icon = null;
    className = "";
    applyClassTo = null;

    constructor(id, className = "", applyClassTo = null) {
        this.id = id;
        this.icon = document.querySelector(`.${this.id}-icon`);
        this.className = className;
        this.icon?.addEventListener("click", () => {
            this.toggle();
            this.apply();
        });
        this.applyClassTo = applyClassTo;
        this.apply();
    }

    enabled = () => localStorage.getItem(`${this.id}-toggle`) === "true";

    toggle = () => {
        if (this.enabled()) localStorage.removeItem(`${this.id}-toggle`);
        else localStorage.setItem(`${this.id}-toggle`, "true");
    };

    apply = () => {
        const enabled = this.enabled();
        (this.applyClassTo ?? this.icon)?.classList.toggle(this.className, enabled);
        this.icon?.setAttribute("aria-checked", "" + enabled);
        this.onApply();
    };

    // override this with a regular function
    onApply = () => {};
}

const initSticky = () => {
    const buttons = {};
    buttons.light = new StickyButton("light", "light", document.documentElement);
    buttons.audio = new StickyButton("audio", "muted");
    buttons.motion = new StickyButton("motion", "no-motion");
    return buttons;
};

export { initSticky };
