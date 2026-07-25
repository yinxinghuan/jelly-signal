import gsap from "gsap";
import "./style.css";

const baseline = new URLSearchParams(location.search).get("baseline") === "1";
const RING_COUNT = baseline ? 17 : 22;
const TARGET_PULSES = 3;
const MIN_CHARGE_MS = 260;
const stage = document.querySelector("#stage");
const jelly = document.querySelector("#jelly");
const ringsHost = document.querySelector("#rings");
const tentaclesHost = document.querySelector("#tentacles");
const planktonHost = document.querySelector("#plankton");
const nodes = [...document.querySelectorAll("#nodes i")];
const ghost = document.querySelector("#ghost-demo");
const result = document.querySelector("#result");
const restartButton = document.querySelector("#restart-button");

let pulseCount = 0;
let charging = false;
let chargeStarted = 0;
let charge = 0;
let frameId = 0;
let interacted = false;
let complete = false;
let audioContext;
let chargeOscillator;
let chargeGain;

function createScene() {
  for (let index = 0; index < RING_COUNT; index += 1) {
    const ring = document.createElement("div");
    ring.className = "ring";
    const size = baseline ? 100 - index * 5 : 100 - index * (84 / (RING_COUNT - 1));
    ring.style.setProperty("--size", `${size}%`);
    ring.style.setProperty("--index", index);
    ringsHost.append(ring);
  }

  if (!baseline) {
    for (let index = 0; index < 8; index += 1) {
      const tentacle = document.createElement("i");
      tentacle.className = "tentacle";
      tentacle.style.setProperty("--index", index);
      tentacle.style.setProperty("--offset", `${(index - 3.5) * 9}%`);
      tentaclesHost.append(tentacle);
    }
    for (let index = 0; index < 34; index += 1) {
      const particle = document.createElement("i");
      particle.style.setProperty("--x", `${(index * 37) % 100}%`);
      particle.style.setProperty("--y", `${(index * 61) % 100}%`);
      particle.style.setProperty("--delay", `${-(index % 11) * 0.7}s`);
      particle.style.setProperty("--duration", `${7 + (index % 6)}s`);
      planktonHost.append(particle);
    }
  }
}

function startPhaseWave() {
  const rings = [...document.querySelectorAll(".ring")];
  if (baseline) {
    gsap.to(rings, {
      y: -40,
      borderColor: "#f87171",
      ease: "sine.inOut",
      stagger: { each: 0.05, from: "end", repeat: -1, yoyo: true }
    });
    return;
  }
  gsap.to(rings, {
    y: -34,
    borderColor: index => index % 3 === 0 ? "#ff5ca8" : "#5cecff",
    boxShadow: index => `0 0 ${8 + index * 0.8}px rgba(${index % 3 === 0 ? "255,92,168" : "92,236,255"},.48)`,
    ease: "sine.inOut",
    duration: 1.2,
    stagger: { each: 0.045, from: "end", repeat: -1, yoyo: true }
  });
}

function ensureAudio() {
  try {
    audioContext ||= new AudioContext();
    return audioContext;
  } catch {
    return null;
  }
}

function tone(frequency, endFrequency, duration, delay = 0, volume = 0.035) {
  const context = ensureAudio();
  if (!context) return;
  const now = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.03);
}

function startChargeTone() {
  const context = ensureAudio();
  if (!context || chargeOscillator) return;
  chargeOscillator = context.createOscillator();
  chargeGain = context.createGain();
  chargeOscillator.frequency.value = 90;
  chargeGain.gain.value = 0.0001;
  chargeOscillator.connect(chargeGain).connect(context.destination);
  chargeOscillator.start();
  chargeGain.gain.exponentialRampToValueAtTime(0.018, context.currentTime + 0.08);
}

function stopChargeTone() {
  if (!chargeOscillator || !audioContext) return;
  chargeGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.08);
  chargeOscillator.stop(audioContext.currentTime + 0.1);
  chargeOscillator = null;
  chargeGain = null;
}

function updateCharge() {
  if (!charging) return;
  charge = Math.min(1, (performance.now() - chargeStarted) / 1180);
  jelly.style.setProperty("--charge", charge.toFixed(3));
  if (chargeOscillator && audioContext) {
    chargeOscillator.frequency.setTargetAtTime(90 + charge * 80, audioContext.currentTime, 0.04);
  }
  frameId = requestAnimationFrame(updateCharge);
}

function beginCharge({ clientX = innerWidth / 2, clientY = innerHeight / 2 } = {}) {
  if (baseline || charging || complete) return;
  interacted = true;
  ghost.hidden = true;
  charging = true;
  chargeStarted = performance.now();
  charge = 0;
  stage.classList.add("is-charging");
  steer(clientX, clientY);
  startChargeTone();
  updateCharge();
}

function makeShockwave(power) {
  const wave = document.createElement("i");
  wave.className = "shockwave";
  wave.style.setProperty("--power", power.toFixed(2));
  stage.append(wave);
  wave.addEventListener("animationend", () => wave.remove(), { once: true });
  setTimeout(() => wave.remove(), 1100);
}

function releasePulse({ demo = false } = {}) {
  if (!charging || complete) return false;
  const elapsed = performance.now() - chargeStarted;
  charging = false;
  cancelAnimationFrame(frameId);
  stopChargeTone();
  stage.classList.remove("is-charging");
  if (elapsed < MIN_CHARGE_MS && !demo) {
    gsap.to(jelly, { "--charge": 0, duration: 0.35, ease: "power2.out" });
    return false;
  }
  const power = Math.max(0.28, charge);
  charge = 0;
  makeShockwave(power);
  tone(180, 60, 0.42, 0, 0.035);
  tone(720, 520, 0.09, 0.02, 0.025);
  gsap.fromTo(jelly, { scale: 1 + power * 0.09 }, {
    scale: 1,
    "--charge": 0,
    duration: 0.8,
    ease: "elastic.out(1,.35)"
  });
  pulseCount += 1;
  nodes[pulseCount - 1]?.classList.add("is-on");
  if (pulseCount >= TARGET_PULSES) finish();
  return true;
}

function finish() {
  complete = true;
  stage.classList.add("is-complete");
  [220, 330, 440, 660].forEach((frequency, index) =>
    tone(frequency, frequency * 1.02, 0.24, index * 0.08, 0.03)
  );
  setTimeout(() => { result.hidden = false; }, 850);
}

function steer(clientX, clientY) {
  if (baseline) return;
  const x = (clientX / innerWidth - 0.5) * 2;
  const y = (clientY / innerHeight - 0.5) * 2;
  jelly.style.setProperty("--tilt-x", `${50 - y * 8}deg`);
  jelly.style.setProperty("--tilt-z", `${x * 9}deg`);
}

function restart() {
  pulseCount = 0;
  complete = false;
  charge = 0;
  nodes.forEach(node => node.classList.remove("is-on"));
  result.hidden = true;
  stage.classList.remove("is-complete", "is-charging");
  jelly.style.setProperty("--charge", 0);
  setTimeout(runGhostDemo, 800);
}

function runGhostDemo() {
  if (baseline || interacted || complete) return;
  ghost.hidden = false;
  beginCharge({ clientX: innerWidth * 0.5, clientY: innerHeight * 0.52 });
  interacted = false;
  ghost.hidden = false;
  setTimeout(() => {
    if (interacted || !charging) return;
    releasePulse({ demo: true });
    interacted = false;
    ghost.hidden = true;
  }, 820);
}

stage.addEventListener("pointerdown", event => {
  event.preventDefault();
  stage.setPointerCapture?.(event.pointerId);
  beginCharge(event);
});
stage.addEventListener("pointermove", event => {
  if (charging) steer(event.clientX, event.clientY);
});
stage.addEventListener("pointerup", event => {
  event.preventDefault();
  releasePulse();
});
stage.addEventListener("pointercancel", () => releasePulse());
restartButton.addEventListener("click", restart);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    gsap.globalTimeline.pause();
    cancelAnimationFrame(frameId);
  } else {
    gsap.globalTimeline.resume();
    if (charging) updateCharge();
  }
});

createScene();
startPhaseWave();
if (baseline) {
  document.body.classList.add("is-baseline");
} else {
  setTimeout(runGhostDemo, 1300);
}

window.__JELLY_QA__ = {
  getState: () => ({ pulseCount, charging, charge, complete, shockwaves: document.querySelectorAll(".shockwave").length }),
  begin: () => beginCharge(),
  release: () => releasePulse({ demo: true }),
  restart
};
