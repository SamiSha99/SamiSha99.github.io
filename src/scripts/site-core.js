import { initNudge } from "./nudge.js";

// Light mode support
const isLight = () => localStorage.getItem("light-mode");
const themeIcon = document.querySelector(".theme-icon");

const applyTheme = () => {
    const light = !!isLight();
    document.documentElement.classList.toggle("light", light);
    themeIcon?.setAttribute("aria-checked", "" + light);
};

const toggleLocalStorageItem = () => {
    if (isLight()) localStorage.removeItem("light-mode");
    else localStorage.setItem("light-mode", "set");
};

applyTheme();

themeIcon?.addEventListener("click", () => {
    toggleLocalStorageItem();
    applyTheme();
});

// hehe funny sounds :3 (probably mute option idk)
const uiAudioContext = new AudioContext();

const constantSourceNode = new ConstantSourceNode(uiAudioContext, { offset: 0.00001 });
constantSourceNode.connect(uiAudioContext.destination);
constantSourceNode.start();

const loadSound = async (url) => {
    const response = await fetch(url);
    return uiAudioContext.decodeAudioData(await response.arrayBuffer());
};
const hoverSound = loadSound("/assets/audio/modern_hover.wav");
const clickSound = loadSound("/assets/audio/modern_click.wav");

const playSound = async (sound, volume = 0.25) => {
    const source = new AudioBufferSourceNode(uiAudioContext, { buffer: await sound });
    source
        .connect(new GainNode(uiAudioContext, { gain: volume }))
        .connect(uiAudioContext.destination);
    source.start();
};

["pointerdown", "keydown", "click"].forEach((type) => {
    document.addEventListener(type, () => uiAudioContext.resume(), { capture: true });
});

document.querySelectorAll("a, button").forEach((element) => {
    element.addEventListener("mouseenter", () => {
        if (uiAudioContext.state === "running") playSound(hoverSound);
    });
    element.addEventListener("pointerdown", () => playSound(clickSound));
});

// spaæaaaacccccceeeeee!!!1
if (window.location.pathname === "/" || window.location.pathname === "/canvas/") {
    const volume = 0.1;
    const volumeLight = 0.09;
    const fadeInTime = 10;
    const switchFadeTime = 2;

    const createAmbience = () => {
        const track = isLight() ? "loneliness" : "space_ambience";
        const audio = new Audio(`/assets/audio/${track}.mp3`);
        audio.loop = true;
        audio.volume = 0;
        return audio;
    };
    let ambience = createAmbience();

    themeIcon?.addEventListener("click", () => {
        const previous = ambience;
        fade(previous, 0, switchFadeTime, () => previous.pause());
        ambience = createAmbience();
        playAmbience(switchFadeTime);
    });

    document.addEventListener("click", () => playAmbience(fadeInTime));

    async function playAmbience(seconds) {
        if (!ambience.paused) return;
        const audio = ambience;
        await audio.play();
        // could just have switched while it was loading
        if (audio === ambience) fade(audio, isLight() ? volumeLight : volume, seconds);
        else audio.pause();
    }

    function fade(audio, target, seconds, onDone) {
        clearInterval(audio.fadeInterval);
        const from = audio.volume;
        const start = performance.now();
        audio.fadeInterval = setInterval(() => {
            const progress = Math.min(1, (performance.now() - start) / (seconds * 1000));
            audio.volume = from + (target - from) * progress;
            if (progress < 1) return;
            clearInterval(audio.fadeInterval);
            onDone?.();
        }, 30);
    }
}

function blockPage() {
    document.body.innerHTML = `
    <div style="display:flex;justify-content:center;align-items:center;height:100vh;flex-direction:column;text-align:center;">
        <h1>Redirecting...</h1>
    </div>
`;
    setTimeout(() => {
        window.location.href = "https://chatgpt.com/";
    }, 1500);
}

function areYouABotQuestionMark() {
    document.getElementById("bot-dialog").showModal();
}

function resume() {
    document.getElementById("resume-dialog").showModal();
}

initNudge();

const animationToggle = document.getElementById("animations-toggle-checkbox");

function updateAnimationToggle() {
    const off = document.documentElement.classList.contains("no-motion");
    animationToggle.checked = !off;
    animationToggle.closest("a").setAttribute("aria-checked", String(!off));
}

function toggleAnimations() {
    const off = !document.documentElement.classList.contains("no-motion");
    if (off) window.animations.stop();
    else window.animations.start();
    document.documentElement.classList.toggle("no-motion", off);
    if (off) localStorage.setItem("animations", "off");
    else localStorage.removeItem("animations");
    updateAnimationToggle();
}

if (animationToggle && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    animationToggle.closest("a").remove();
} else if (animationToggle) {
    updateAnimationToggle();
}

document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
});

const lightbox = GLightbox({ selector: ".glightbox", width: "90vw", height: "70vh" });
lightbox.on("slide_changed", () => {
    document.querySelectorAll(".gslide video").forEach((video) => video.pause());
    lightbox.activeSlide.querySelector("video")?.play();
});

// Elements with `data-copy` put their value on the clipboard, `data-copied` swaps the icon to "copied!" for a bit.
document.querySelectorAll("[data-copy]").forEach((element) => {
    const icon = element.querySelector("svg");
    const label = document.createTextNode("copied!");
    element.addEventListener("click", async (event) => {
        event.preventDefault();
        await navigator.clipboard.writeText(element.dataset.copy);
        if (label.isConnected) return;
        icon.replaceWith(label);
        setTimeout(() => label.replaceWith(icon), 1500);
    });
});

window.blockPage = blockPage;
window.areYouABotQuestionMark = areYouABotQuestionMark;
window.resume = resume;
window.toggleAnimations = toggleAnimations;

function openTab(tabId) {
    if (!tabId) return;
    const panel = document.getElementById(tabId);
    if (!panel?.classList.contains("tab-content")) return false;

    document.querySelectorAll(".tab-content").forEach((content) => {
        content.style.display = content === panel ? "block" : "none";
    });
    document.querySelectorAll(".tabs-button").forEach((button) => {
        const active = button.hash === `#${tabId}`;
        button.classList.toggle("active", active);
        if (active) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
    });
    return true;
}

// Switch tabs and update the URL without jumping down to the panel or adding history entries.
document.querySelectorAll(".tabs-button").forEach((button) => {
    button.addEventListener("click", (event) => {
        event.preventDefault();
        openTab(button.hash.slice(1));
        history.replaceState(null, "", button.hash);
    });
});

window.addEventListener("hashchange", () => openTab(location.hash.slice(1)));

const firstTab = document.querySelector(".tab-content");
if (firstTab && !openTab(location.hash.slice(1))) openTab(firstTab.id);

const backToTop = document.querySelector(".back-to-top");
const stickyPanel = document.querySelector(".sticky-panel");
if (backToTop) {
    const update = () => {
        backToTop.hidden = window.scrollY < window.innerHeight;
        const distanceToBottom =
            document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
        stickyPanel?.classList.toggle("dimmed", distanceToBottom <= window.innerHeight / 4);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    backToTop.addEventListener("click", (event) => {
        event.preventDefault();
        window.scrollTo({ top: 0 });
    });
}
