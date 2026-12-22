"use strict";

const audio = document.getElementById("audio");
const clipName = document.getElementById("clip-name");
const clipDetails = document.getElementById("clip-details");
const statusRegion = document.getElementById("player-status");
const clipButtons = [...document.querySelectorAll("button[data-clip]")];
const versionButtons = [...document.querySelectorAll("button[data-version]")];
const scoreSections = [...document.querySelectorAll("tbody[data-scores]")];
let clip = clipButtons[0];
let version = versionButtons[0];
let loadId = 0;
let pendingPosition = 0;
let pendingPlayback = false;

function selectAudio(position, play) {
    const currentLoad = ++loadId;
    const filename = clip.dataset.clip + "-" + version.dataset.version + ".wav";
    const label = clipName.textContent + ", " + version.textContent;
    pendingPosition = position;
    pendingPlayback = play;
    audio.setAttribute("aria-label", label);
    statusRegion.textContent = label;

    audio.addEventListener("loadedmetadata", () => {
        if (currentLoad !== loadId) return;
        audio.currentTime = Math.min(position, Math.max(0, audio.duration - 0.015));
    }, {once: true});
    audio.src = "media/" + filename;
    audio.load();
    if (play) {
        audio.play().catch(() => {
            if (currentLoad === loadId) {
                pendingPlayback = false;
                statusRegion.textContent = label + ". Press Play to continue.";
            }
        });
    }
}

for (const button of clipButtons) {
    button.addEventListener("click", () => {
        if (button === clip) return;
        clip.setAttribute("aria-pressed", "false");
        clip = button;
        clip.setAttribute("aria-pressed", "true");
        clipName.textContent = clip.querySelector(".clip-title").textContent;
        clipDetails.textContent = clip.querySelector(".clip-info").textContent;
        for (const section of scoreSections) section.hidden = section.dataset.scores !== clip.dataset.clip;
        selectAudio(0, false);
    });
}

for (const button of versionButtons) {
    button.addEventListener("click", () => {
        if (button === version) return;
        const ready = audio.readyState >= 1;
        const position = ready ? audio.currentTime : pendingPosition;
        const play = ready ? !audio.paused && !audio.ended : pendingPlayback;
        version.setAttribute("aria-pressed", "false");
        version = button;
        version.setAttribute("aria-pressed", "true");
        selectAudio(position, play);
    });
}

document.getElementById("repeat").addEventListener("change", (event) => {
    audio.loop = event.target.checked;
});
audio.addEventListener("error", () => {
    statusRegion.textContent = "Audio could not be loaded. Select another version or reload the page.";
});
