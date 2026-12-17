import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { getFeedbackPreference } from './feedbackPreferences';

const PENTATONIC = [0, 2, 4, 7, 9];
const C5 = 523.25;
let context: AudioContext | undefined;
let resumePending: Promise<void> | undefined;
let sparkleNoise: AudioBuffer | undefined;
let celebrationEndsAt = 0;
let lastTapAt = -Infinity;
let wasUnlocked = false;
let foreground = true;
let installed = false;
let playbackGeneration = 0;
type SoundLane = 'tap' | 'answer' | 'celebration';
const sources: Record<SoundLane, Set<AudioScheduledSourceNode>> = {
  tap: new Set(),
  answer: new Set(),
  celebration: new Set(),
};

function track(source: AudioScheduledSourceNode, lane: SoundLane): void {
  sources[lane].add(source);
  source.onended = () => {
    sources[lane].delete(source);
    source.disconnect();
  };
}

function stopLane(lane: SoundLane): void {
  for (const source of sources[lane]) {
    try {
      source.stop();
    } catch {
      source.disconnect();
    }
  }
  sources[lane].clear();
}

function getContext(): AudioContext | undefined {
  if (!context || context.state === 'closed') {
    const AudioContextClass = window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    context = new AudioContextClass({ latencyHint: 'interactive' });
    sparkleNoise = undefined;
    celebrationEndsAt = 0;
    lastTapAt = -Infinity;
  }
  return context;
}

function resume(audio: AudioContext): Promise<void> {
  resumePending ??= audio.resume().then(() => {
    wasUnlocked ||= audio.state === 'running';
  }).catch(() => {}).finally(() => {
    resumePending = undefined;
  });
  return resumePending;
}

export function installSoundUnlock(): void {
  if (installed) return;
  installed = true;

  function unlock(event: Event) {
    if (!event.isTrusted || !foreground || document.hidden || !getFeedbackPreference('soundEffects')) return;
    try {
      const audio = getContext();
      if (audio?.state === 'running') wasUnlocked = true;
      else if (audio) void resume(audio);
    } catch {
      // Audio is optional on browsers that restrict it.
    }
  }

  for (const event of ['pointerup', 'keydown', 'click']) {
    window.addEventListener(event, unlock, { capture: true, passive: true });
  }

  const syncPlayback = () => {
    if (!foreground || document.hidden) {
      playbackGeneration++;
      for (const lane of ['tap', 'answer', 'celebration'] as const) stopLane(lane);
      lastTapAt = -Infinity;
      celebrationEndsAt = 0;
      return;
    }
    if (wasUnlocked && context && context.state !== 'running' && context.state !== 'closed' &&
        getFeedbackPreference('soundEffects')) {
      void resume(context);
    }
  };
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pageshow', syncPlayback);
  if (Capacitor.isNativePlatform()) {
    void App.addListener('appStateChange', ({ isActive }) => {
      foreground = isActive;
      syncPlayback();
    }).catch(() => {});
  }
}

function play(synthesize: (audio: AudioContext, now: number) => void): void {
  if (!foreground || document.hidden || !getFeedbackPreference('soundEffects')) return;
  try {
    const audio = getContext();
    if (!audio) return;
    if (audio.state === 'running') {
      wasUnlocked = true;
      synthesize(audio, audio.currentTime);
    } else if (wasUnlocked || navigator.userActivation?.isActive || resumePending) {
      const requestedAt = performance.now();
      const generation = playbackGeneration;
      void resume(audio).then(() => {
        if (audio.state === 'running' && performance.now() - requestedAt < 200 &&
            generation === playbackGeneration && foreground && !document.hidden &&
            getFeedbackPreference('soundEffects')) {
          synthesize(audio, audio.currentTime);
        }
      }).catch(() => {});
    }
  } catch {
    // A sound must never interrupt an interaction.
  }
}

function tone(
  audio: AudioContext, at: number, frequency: number, duration: number, volume: number,
  lane: SoundLane, type: OscillatorType = 'sine', endFrequency = frequency,
): void {
  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + duration);
  envelope.gain.setValueAtTime(0.0001, at);
  envelope.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.012, duration / 5));
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(envelope).connect(audio.destination);
  track(oscillator, lane);
  oscillator.start(at);
  oscillator.stop(at + duration);
}

function transpose(frequency: number, semitones: number): number {
  return frequency * 2 ** (semitones / 12);
}

function chime(audio: AudioContext, at: number, pitch: number, duration: number, volume: number, lane: SoundLane): void {
  tone(audio, at, pitch, duration, volume, lane);
  tone(audio, at, pitch * 2, duration * 0.38, volume * 0.16, lane);
}

export function playTap(): void {
  play((audio, now) => {
    if (now - lastTapAt < .075) return;
    lastTapAt = now;
    tone(audio, now, 410, 0.065, 0.055, 'tap', 'sine', 190);
    tone(audio, now, 830, 0.027, 0.012, 'tap', 'sine', 490);
  });
}

export function playCorrect(comboCount: number): void {
  const step = Math.min(11, Math.max(0, Math.floor(comboCount || 1) - 1));
  const semitones = 12 * Math.floor(step / PENTATONIC.length) + PENTATONIC[step % PENTATONIC.length];
  play((audio, now) => {
    stopLane('answer');
    const pitch = transpose(349.23, semitones);
    chime(audio, now, pitch, 0.22, 0.085, 'answer');
    chime(audio, now + 0.045, transpose(pitch, 7), 0.29, 0.05, 'answer');
  });
}

export function playWrong(): void {
  play((audio, now) => {
    stopLane('answer');
    tone(audio, now, 170, 0.18, 0.095, 'answer', 'sine', 87);
    tone(audio, now, 255, 0.08, 0.014, 'answer', 'sine', 110);
  });
}

export function playComplete(): void {
  play((audio, now) => {
    stopLane('answer');
    stopLane('celebration');
    const start = now;
    [0, 4, 7, 12].forEach((step, index) => {
      chime(audio, start + index * 0.17, transpose(C5, step), index === 3 ? 0.69 : 0.37, 0.09, 'celebration');
    });
    celebrationEndsAt = start + 1.2;
  });
}

function whoosh(audio: AudioContext, at: number): void {
  if (!sparkleNoise) {
    sparkleNoise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.28), audio.sampleRate);
    const samples = sparkleNoise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  source.buffer = sparkleNoise;
  filter.type = 'bandpass';
  filter.Q.value = 0.85;
  filter.frequency.setValueAtTime(420, at);
  filter.frequency.exponentialRampToValueAtTime(2400, at + 0.23);
  envelope.gain.setValueAtTime(0.0001, at);
  envelope.gain.exponentialRampToValueAtTime(0.15, at + 0.11);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
  source.connect(filter).connect(envelope).connect(audio.destination);
  track(source, 'celebration');
  source.start(at);
}

export function playStreakUp(): void {
  play((audio, now) => {
    const start = Math.max(now, celebrationEndsAt);
    whoosh(audio, start);
    [7, 12, 16].forEach((step, index) => {
      chime(audio, start + 0.12 + index * 0.075, transpose(C5, step), 0.31, 0.064, 'celebration');
    });
    celebrationEndsAt = start + 0.58;
  });
}
