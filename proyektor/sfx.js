/**
 * Mesin Audio Panggung — Game 1: Nusantara Matrix
 * Polyphonic WAV Generator (Zero External File Dependencies)
 */

window.MatrixSFX = (() => {
  const soundUrls = {};
  let activated = false;

  function buildWavUrl(notes) {
    const sampleRate = 22050;
    const totalDur = Math.max(...notes.map(n => n.start + n.dur)) + 0.06;
    const numSamples = Math.floor(sampleRate * totalDur);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      let mixed = 0;

      for (let j = 0; j < notes.length; j++) {
        const n = notes[j];
        if (t >= n.start && t <= n.start + n.dur) {
          const localT = t - n.start;
          const progress = localT / n.dur;
          const attack = Math.min(1, localT / 0.012);
          const decay = Math.max(0, 1 - progress);
          const env = attack * decay;
          const phase = 2 * Math.PI * n.freq * localT;

          let osc = Math.sin(phase);
          if (n.wave === "triangle") {
            osc = (2 / Math.PI) * Math.asin(Math.sin(phase));
          } else if (n.wave === "sawtooth") {
            osc = 2 * ((n.freq * localT) - Math.floor(0.5 + n.freq * localT));
          }

          mixed += osc * env * (n.vol || 0.75);
        }
      }

      const clamped = Math.max(-0.98, Math.min(0.98, mixed));
      view.setInt16(44 + i * 2, clamped * 32767, true);
    }

    return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
  }

  function initSounds() {
    if (soundUrls.testAudio) return;

    soundUrls.testAudio = buildWavUrl([
      { freq: 523.25, start: 0.00, dur: 0.18, vol: 0.85, wave: "triangle" },
      { freq: 659.25, start: 0.13, dur: 0.18, vol: 0.85, wave: "triangle" },
      { freq: 783.99, start: 0.26, dur: 0.32, vol: 0.90, wave: "triangle" }
    ]);

    soundUrls.countdownTick = buildWavUrl([
      { freq: 659.25, start: 0.00, dur: 0.16, vol: 0.85, wave: "triangle" }
    ]);

    soundUrls.countdownGo = buildWavUrl([
      { freq: 880.00, start: 0.00, dur: 0.38, vol: 0.92, wave: "triangle" }
    ]);

    soundUrls.click = buildWavUrl([
      { freq: 587.33, start: 0.00, dur: 0.10, vol: 0.65, wave: "triangle" }
    ]);

    soundUrls.scoreAdjust = soundUrls.click;

    soundUrls.openBox = buildWavUrl([
      { freq: 440.00, start: 0.00, dur: 0.14, vol: 0.80, wave: "triangle" },
      { freq: 659.25, start: 0.11, dur: 0.24, vol: 0.85, wave: "triangle" }
    ]);

    soundUrls.correct = buildWavUrl([
      { freq: 523.25, start: 0.00, dur: 0.16, vol: 0.85, wave: "triangle" },
      { freq: 659.25, start: 0.11, dur: 0.16, vol: 0.85, wave: "triangle" },
      { freq: 783.99, start: 0.22, dur: 0.18, vol: 0.88, wave: "triangle" },
      { freq: 1046.5, start: 0.33, dur: 0.44, vol: 0.92, wave: "triangle" }
    ]);

    soundUrls.wrong = buildWavUrl([
      { freq: 246.94, start: 0.00, dur: 0.25, vol: 0.85, wave: "sawtooth" },
      { freq: 185.00, start: 0.18, dur: 0.45, vol: 0.90, wave: "sawtooth" }
    ]);

    soundUrls.tick = buildWavUrl([
      { freq: 880.00, start: 0.00, dur: 0.08, vol: 0.78, wave: "triangle" }
    ]);

    soundUrls.memNormal = buildWavUrl([
      { freq: 660.00, start: 0.00, dur: 0.05, vol: 0.35, wave: "sine" }
    ]);

    soundUrls.memUrgent = buildWavUrl([
      { freq: 987.77, start: 0.00, dur: 0.08, vol: 0.78, wave: "triangle" }
    ]);

    soundUrls.timeUp = buildWavUrl([
      { freq: 330.00, start: 0.00, dur: 0.30, vol: 0.88, wave: "sawtooth" },
      { freq: 220.00, start: 0.22, dur: 0.52, vol: 0.92, wave: "sawtooth" }
    ]);
  }

  function play(name) {
    initSounds();
    const url = soundUrls[name];
    if (!url) return false;
    try {
      const audio = new Audio(url);
      audio.volume = 1.0;
      const promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise.then(() => {
          activated = true;
        }).catch(() => {});
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function markActivated() {
    initSounds();
    activated = true;
  }

  function isActivated() {
    return activated;
  }

  return { play, markActivated, isActivated };
})();