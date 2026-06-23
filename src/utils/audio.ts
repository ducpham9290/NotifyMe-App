import { SoundType } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    // @ts-ignore
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playNotificationSound(sound: SoundType): void {
  if (sound === 'none') return;

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    switch (sound) {
      case 'ding': {
        // High crystalline bell sound
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now); // A5

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.6);
        break;
      }

      case 'bell': {
        // Resonant bell sound with harmonics
        const frequencies = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
        const duration = 1.5;

        frequencies.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          // Earlier harmonics are louder, later are softer
          const vol = 0.15 / (idx + 1);
          gain.gain.setValueAtTime(vol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + duration - (idx * 0.1));

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now);
          osc.stop(now + duration);
        });
        break;
      }

      case 'beep': {
        // Double digital beep
        const playBeep = (time: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'square';
          osc.frequency.setValueAtTime(2000, time);

          gain.gain.setValueAtTime(0.1, time);
          gain.gain.setValueAtTime(0.1, time + 0.08);
          gain.gain.linearRampToValueAtTime(0.001, time + 0.1);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(time);
          osc.stop(time + 0.12);
        };

        playBeep(now);
        playBeep(now + 0.15);
        break;
      }

      case 'chime': {
        // Sparkly chime: Ascending arpeggio C5 -> E5 -> G5 -> C6
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, index) => {
          const time = now + index * 0.12;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          gain.gain.setValueAtTime(0.15, time);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.6);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(time);
          osc.stop(time + 0.7);
        });
        break;
      }

      case 'echo': {
        // Spacey echo sound
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const delay = ctx.createDelay();
        const feedback = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.4);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

        delay.delayTime.value = 0.12;
        feedback.gain.value = 0.5;

        // Connections
        osc.connect(gain);
        gain.connect(ctx.destination); // Direct

        gain.connect(delay);
        delay.connect(feedback);
        feedback.connect(delay); // Feedback loop
        delay.connect(ctx.destination); // Echo output

        osc.start(now);
        osc.stop(now + 0.5);

        // Turn off echo feedback/gain a bit later
        setTimeout(() => {
          try {
            osc.disconnect();
            gain.disconnect();
            delay.disconnect();
            feedback.disconnect();
          } catch (e) {}
        }, 1200);
        break;
      }
    }
  } catch (error) {
    console.warn("Failed to play sound due to AudioContext restrictions or state:", error);
  }
}
