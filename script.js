document.addEventListener("DOMContentLoaded", function () {
  const scene = document.getElementById("scene");
  const startOverlay = document.getElementById("start-overlay");
  const startBtn = document.getElementById("start-btn");
  const storkWrapper = document.getElementById("stork-wrapper");
  const changingDigit = document.getElementById("changing-digit");
  const mainBunnyWrapper = document.getElementById("main-bunny-wrapper");
  const mainBunny = document.getElementById("main-bunny");
  const basket = document.getElementById("basket");
  const basketStrap = document.getElementById("basket-strap");
  const fuseSpark = document.getElementById("fuse-spark");
  const flyingRocket = document.getElementById("flying-rocket");
  const groupBunnies = document.querySelectorAll(
    "#celebration-bunnies .group-bunny",
  );
  const soundBtn = document.getElementById("sound-btn");
  const replayBtn = document.getElementById("replay-btn");
  const starsContainer = document.getElementById("stars");
  const grassContainer = document.getElementById("grass-blades");

  const canvas = document.getElementById("fireworks-canvas");
  const ctx = canvas.getContext("2d");
  let particles = new Array();
  let animationTimers = new Array();
  let expressionTimers = new Array();
  let rafIds = new Array();
  let hopSoundInterval = null;
  let isBunnyHopping = false;

  let audioCtx = null;
  let isMuted = false;

  function initAudioContext() {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playUnlockChime() {
    if (!audioCtx || audioCtx.state !== "running" || isMuted) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  window.addEventListener("pointerdown", function (e) {
    if (e.target === soundBtn) return;
    initAudioContext();
  });

  soundBtn.addEventListener("click", function () {
    const wasBlocked = !audioCtx || audioCtx.state !== "running";
    initAudioContext();

    if (wasBlocked) {
      isMuted = false;
      soundBtn.textContent = "🔊";
      setTimeout(playUnlockChime, 40);
      return;
    }

    isMuted = !isMuted;
    soundBtn.textContent = isMuted ? "🔇" : "🔊";
    if (!isMuted) {
      playUnlockChime();
    }
  });

  function canPlaySound() {
    if (isMuted) return false;
    initAudioContext();
    return audioCtx && audioCtx.state === "running";
  }

  function stopHopSounds() {
    isBunnyHopping = false;
    if (hopSoundInterval !== null) {
      clearInterval(hopSoundInterval);
      hopSoundInterval = null;
    }
  }

  function playStorkWhoosh() {
    if (!canPlaySound()) return;
    const now = audioCtx.currentTime;
    const bufferSize = audioCtx.sampleRate * 1.4;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.7);
    filter.Q.value = 1.8;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    noise.connect(filter).connect(gain).connect(audioCtx.destination);
    noise.start(now);
  }

  function playHopSound() {
    if (!isBunnyHopping || !canPlaySound()) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(430, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    const landOsc = audioCtx.createOscillator();
    const landGain = audioCtx.createGain();
    landOsc.type = "sine";
    landOsc.frequency.setValueAtTime(150, now + 0.22);
    landOsc.frequency.exponentialRampToValueAtTime(75, now + 0.34);

    landGain.gain.setValueAtTime(0.001, now + 0.22);
    landGain.gain.linearRampToValueAtTime(0.2, now + 0.23);
    landGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    landOsc.connect(landGain).connect(audioCtx.destination);
    landOsc.start(now + 0.22);
    landOsc.stop(now + 0.38);
  }

  function playFuseSizzle(durationSec) {
    if (typeof durationSec === "undefined") durationSec = 1.9;
    if (!canPlaySound()) return;
    const now = audioCtx.currentTime;
    const bufferSize = audioCtx.sampleRate * durationSec;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.35 ? 1 : 0.2);
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 3400;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + durationSec);

    noise.connect(filter).connect(gain).connect(audioCtx.destination);
    noise.start(now);
  }

  function playRocketLaunch() {
    if (!canPlaySound()) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1450, now + 1.1);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.11, now + 0.2);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 1.12);

    osc.connect(oscGain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.15);

    playFuseSizzle(1.1);
  }

  function playFireworkBoom() {
    if (!canPlaySound()) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const boomGain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.55);

    boomGain.gain.setValueAtTime(0.5, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(boomGain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.62);

    const bufferSize = audioCtx.sampleRate * 1.4;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] =
        (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.45));
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;

    const crackleGain = audioCtx.createGain();
    crackleGain.gain.setValueAtTime(0.32, now);
    crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    noise.connect(filter).connect(crackleGain).connect(audioCtx.destination);
    noise.start(now);
  }

  function playBlueDanubeWaltz() {
    if (!canPlaySound()) return;

    const D4 = 293.66;
    const Fs4 = 369.99;
    const G4 = 392.0;
    const A4 = 440.0;
    const B4 = 493.88;
    const Cs5 = 554.37;
    const D5 = 587.33;
    const E5 = 659.25;
    const Fs5 = 739.99;
    const G5 = 783.99;
    const A5 = 880.0;

    const beat = 0.3;
    const waltz = [
      { f: D4, d: 1 },
      { f: D4, d: 1 },
      { f: Fs4, d: 1 },
      { f: A4, d: 2 },
      { f: A4, d: 1 },
      { f: A5, d: 1 },
      { f: 0, d: 1 },
      { f: A5, d: 1 },
      { f: Fs5, d: 1 },
      { f: 0, d: 1 },
      { f: Fs5, d: 1 },

      { f: D4, d: 1 },
      { f: D4, d: 1 },
      { f: Fs4, d: 1 },
      { f: A4, d: 2 },
      { f: A4, d: 1 },
      { f: A5, d: 1 },
      { f: 0, d: 1 },
      { f: A5, d: 1 },
      { f: G5, d: 1 },
      { f: 0, d: 1 },
      { f: E5, d: 1 },

      { f: Cs5, d: 1 },
      { f: Cs5, d: 1 },
      { f: E5, d: 1 },
      { f: B4, d: 2 },
      { f: B4, d: 1 },
      { f: A5, d: 1 },
      { f: 0, d: 1 },
      { f: A5, d: 1 },
      { f: G4, d: 1 },
      { f: 0, d: 1 },
      { f: G4, d: 1 },

      { f: Cs5, d: 1 },
      { f: Cs5, d: 1 },
      { f: E5, d: 1 },
      { f: A4, d: 2 },
      { f: A4, d: 1 },
      { f: A5, d: 1 },
      { f: 0, d: 1 },
      { f: A5, d: 1 },
      { f: Fs5, d: 2 },
      { f: D5, d: 3 },
    ];

    let offset = 0.08;
    const now = audioCtx.currentTime;

    waltz.forEach(function (note) {
      const dur = note.d * beat;
      if (note.f > 0) {
        const osc = audioCtx.createOscillator();
        const overtone = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const overGain = audioCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(note.f, now + offset);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(note.f * 2, now + offset);
        overGain.gain.value = 0.16;
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.035);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          now + offset + dur * 0.94,
        );
        osc.connect(gain);
        overtone.connect(overGain).connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + offset);
        overtone.start(now + offset);
        osc.stop(now + offset + dur);
        overtone.stop(now + offset + dur);
      }
      offset += dur;
    });
  }

  function clearExpressionTimers() {
    expressionTimers.forEach(clearTimeout);
    expressionTimers = new Array();
  }
  function startBunnyRandomExpressions(bunnyEl) {
    const svg = bunnyEl.querySelector("svg");
    if (!svg) return;
    const circles = svg.querySelectorAll("circle");
    const leftCheek = circles.item(1);
    const rightCheek = circles.item(2);
    const leftEye = circles.item(3);
    const leftPupil = circles.item(4);
    const rightEye = circles.item(5);
    const rightPupil = circles.item(6);
    const paths = svg.querySelectorAll("path");
    const mouth = paths.item(paths.length - 1);
    function blinkOnce(singleEye) {
      if (!leftEye || !rightEye) return;
      const winkRight = singleEye && Math.random() > 0.5;
      const winkLeft = singleEye && !winkRight;
      if (!winkRight) {
        leftEye.setAttribute("r", "1.1");
        if (leftPupil) leftPupil.setAttribute("opacity", "0");
      }
      if (!winkLeft) {
        rightEye.setAttribute("r", "1.1");
        if (rightPupil) rightPupil.setAttribute("opacity", "0");
      }
      const restoreTimer = setTimeout(function () {
        leftEye.setAttribute("r", "4.5");
        if (leftPupil) leftPupil.setAttribute("opacity", "1");
        rightEye.setAttribute("r", "4.5");
        if (rightPupil) rightPupil.setAttribute("opacity", "1");
      }, 220);
      expressionTimers.push(restoreTimer);
    }
    function smileBig() {
      if (!mouth) return;
      mouth.setAttribute("d", "M 78 107 Q 90 121 102 107");
      mouth.setAttribute("stroke-width", "3");
      if (leftCheek) leftCheek.setAttribute("opacity", "0.95");
      if (rightCheek) rightCheek.setAttribute("opacity", "0.95");
      const restoreTimer = setTimeout(function () {
        mouth.setAttribute("d", "M 81 108 Q 90 116 99 108");
        mouth.setAttribute("stroke-width", "2.5");
        if (leftCheek) leftCheek.setAttribute("opacity", "0.65");
        if (rightCheek) rightCheek.setAttribute("opacity", "0.65");
      }, 1100);
      expressionTimers.push(restoreTimer);
    }
    function scheduleNext() {
      const delay = 900 + Math.random() * 2400;
      const t = setTimeout(function () {
        const roll = Math.random();
        if (roll < 0.35) {
          blinkOnce(false);
        } else if (roll < 0.68) {
          blinkOnce(true);
          smileBig();
        } else {
          smileBig();
        }
        scheduleNext();
      }, delay);
      expressionTimers.push(t);
    }
    scheduleNext();
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  function initAtmosphere() {
    starsContainer.innerHTML = "";
    for (let i = 0; i < 85; i++) {
      const star = document.createElement("div");
      star.className = "star";
      const size = Math.random() * 2.8 + 1.2;
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.top = Math.random() * 56 + "%";
      star.style.left = Math.random() * 100 + "%";
      star.style.animationDelay = Math.random() * 2.5 + "s";
      starsContainer.appendChild(star);
    }
    grassContainer.innerHTML = "";
    for (let i = 0; i < 65; i++) {
      const blade = document.createElement("div");
      blade.className = "blade";
      blade.style.left = Math.random() * 100 + "%";
      blade.style.height = Math.random() * 22 + 12 + "px";
      blade.style.bottom = Math.random() * 14 + "vh";
      blade.style.animationDelay = Math.random() * 2 + "s";
      grassContainer.appendChild(blade);
    }
  }
  initAtmosphere();
  function spawnFirework(x, y, count, withSound) {
    if (typeof count === "undefined") count = 115;
    if (typeof withSound === "undefined") withSound = true;
    if (withSound) playFireworkBoom();
    const colors = [
      "#fb7185",
      "#fde047",
      "#38bdf8",
      "#a3e635",
      "#fb923c",
      "#e879f9",
      "#ffffff",
    ];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = Math.random() * 7 + 2.2;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.014 + 0.011,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 3.8 + 2,
      });
    }
  }
  function updateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.065;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const id = requestAnimationFrame(updateParticles);
    rafIds.push(id);
  }
  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    animationTimers.push(id);
  }
  function flyStork(durationMs) {
    playStorkWhoosh();
    const startX = -600;
    const endX = window.innerWidth + 140;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const currentX = startX + (endX - startX) * progress;
      storkWrapper.style.transform =
        "translateX(" + (currentX - startX) + "px)";
      if (progress < 1) {
        const id = requestAnimationFrame(step);
        rafIds.push(id);
      }
    }
    const id = requestAnimationFrame(step);
    rafIds.push(id);
  }
  function hopBunnyToCenter(durationMs) {
    stopHopSounds();
    const startX = -250;
    const targetX = window.innerWidth * 0.5 - 125;
    const startTime = performance.now();
    isBunnyHopping = true;
    mainBunny.classList.add("hopping");
    playHopSound();
    hopSoundInterval = setInterval(playHopSound, 460);

    later(stopHopSounds, durationMs);
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const currentX = startX + (targetX - startX) * progress;
      mainBunnyWrapper.style.left = currentX + "px";
      if (progress < 1) {
        const id = requestAnimationFrame(step);
        rafIds.push(id);
      } else {
        mainBunny.classList.remove("hopping");
        stopHopSounds();
      }
    }
    const id = requestAnimationFrame(step);
    rafIds.push(id);
  }
  function launchRocketToBanner() {
    stopHopSounds();
    playRocketLaunch();
    const basketRect = basket.getBoundingClientRect();
    const startX = basketRect.left + basketRect.width * 0.48;
    const startY = basketRect.top + 8;
    flyingRocket.style.left = startX + "px";
    flyingRocket.style.top = startY + "px";
    flyingRocket.style.opacity = "1";
    const durationMs = 1150;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const ease = progress * progress;
      const digitRect = changingDigit.getBoundingClientRect();
      const targetX = digitRect.left + digitRect.width / 2 - 15;
      const targetY = digitRect.top + digitRect.height / 2 - 12;
      const curX = startX + (targetX - startX) * progress;
      const curY = startY + (targetY - startY) * ease;
      flyingRocket.style.left = curX + "px";
      flyingRocket.style.top = curY + "px";
      if (progress < 1) {
        const id = requestAnimationFrame(step);
        rafIds.push(id);
      } else {
        flyingRocket.style.opacity = "0";
        changingDigit.textContent = "7";
        changingDigit.classList.add("digit-hit");
        spawnFirework(targetX + 15, targetY + 12, 145, true);
      }
    }
    const id = requestAnimationFrame(step);
    rafIds.push(id);
  }
  function showCelebrationGroup() {
    stopHopSounds();
    mainBunnyWrapper.classList.add("joined-group");
    clearExpressionTimers();
    const staggerMs = 160;
    const slideInDurationMs = 950;
    groupBunnies.forEach(function (bunny, idx) {
      later(function () {
        bunny.classList.add("visible");
        startBunnyRandomExpressions(bunny);
      }, idx * staggerMs);
    });
    const allVisibleDelay =
      (groupBunnies.length - 1) * staggerMs + slideInDurationMs;
    later(function () {
      playBlueDanubeWaltz();
    }, allVisibleDelay);
    later(function () {
      spawnFirework(
        window.innerWidth * 0.24,
        window.innerHeight * 0.25,
        95,
        true,
      );
    }, 600);
    later(function () {
      spawnFirework(
        window.innerWidth * 0.76,
        window.innerHeight * 0.22,
        95,
        true,
      );
    }, 1350);
  }
  function startAnimation() {
    animationTimers.forEach(clearTimeout);
    rafIds.forEach(cancelAnimationFrame);
    stopHopSounds();
    clearExpressionTimers();
    animationTimers = new Array();
    rafIds = new Array();
    particles = new Array();
    scene.className = "day";
    storkWrapper.style.transform = "translateX(0px)";
    changingDigit.textContent = "6";
    changingDigit.classList.remove("digit-hit");
    mainBunnyWrapper.classList.remove("joined-group");
    mainBunnyWrapper.style.left = "-250px";
    mainBunny.classList.remove("hopping");
    basket.classList.remove("placed");
    basketStrap.classList.remove("hidden");
    fuseSpark.classList.remove("active");
    flyingRocket.style.opacity = "0";
    groupBunnies.forEach(function (bunny) {
      bunny.classList.remove("visible");
    });
    updateParticles();

    flyStork(6600);

    later(function () {
      hopBunnyToCenter(4300);
    }, 3200);

    later(function () {
      stopHopSounds();
      basket.classList.add("placed");
      basketStrap.classList.add("hidden");
      scene.className = "evening";
    }, 7700);

    later(function () {
      fuseSpark.classList.add("active");
      playFuseSizzle(2.0);
      flyStork(7200);
    }, 10800);

    later(function () {
      fuseSpark.classList.remove("active");
      launchRocketToBanner();
    }, 12850);

    later(function () {
      showCelebrationGroup();
    }, 14800);
  }
  if (startBtn && startOverlay) {
    startBtn.addEventListener("click", function () {
      initAudioContext();
      isMuted = false;
      soundBtn.textContent = "🔊";
      startOverlay.style.display = "none";
      startAnimation();
    });
  } else {
    startAnimation();
  }
  replayBtn.addEventListener("click", function () {
    initAudioContext();
    startAnimation();
  });
});
