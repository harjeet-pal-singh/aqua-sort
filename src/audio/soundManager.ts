import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { UserSettings } from '../game/types';

/**
 * Lightweight audio & haptics feedback manager.
 * Synthesizes gentle cozy chimes via Web Audio API when running in browser/webview,
 * and triggers Expo Haptics on native Android/iOS devices.
 */
class SoundManager {
  private settings: UserSettings = {
    soundEnabled: true,
    musicEnabled: false,
    hapticsEnabled: true,
    reducedMotion: false,
  };

  private audioCtx: AudioContext | null = null;

  public updateSettings(next: UserSettings): void {
    this.settings = next;
  }

  private getAudioContext(): AudioContext | null {
    if (!this.settings.soundEnabled || Platform.OS !== 'web') {
      return null;
    }
    try {
      const Ctx =
        (globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
          .AudioContext ??
        (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      if (!this.audioCtx) {
        this.audioCtx = new Ctx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delaySec = 0,
    endFreq?: number
  ): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore audio errors safely
    }
  }

  private async triggerHaptic(style: Haptics.ImpactFeedbackStyle): Promise<void> {
    if (!this.settings.hapticsEnabled || Platform.OS === 'web') {
      return;
    }
    try {
      await Haptics.impactAsync(style);
    } catch {
      // Ignore on devices without haptic motor
    }
  }

  private async triggerNotification(type: Haptics.NotificationFeedbackType): Promise<void> {
    if (!this.settings.hapticsEnabled || Platform.OS === 'web') {
      return;
    }
    try {
      await Haptics.notificationAsync(type);
    } catch {
      // Ignore on devices without haptic motor
    }
  }

  public playPickup(): void {
    this.playTone(340, 0.07, 'sine', 0.08, 0, 460);
    void this.triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
  }

  public playSnap(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.14, 0, 659.25);
    void this.triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
  }

  public playInvalid(): void {
    this.playTone(220, 0.14, 'sine', 0.1, 0, 150);
    void this.triggerNotification(Haptics.NotificationFeedbackType.Warning);
  }

  public playUndo(): void {
    this.playTone(420, 0.09, 'sine', 0.08, 0, 300);
    void this.triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
  }

  public playComplete(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.13, 0.1);
    this.playTone(783.99, 0.24, 'triangle', 0.15, 0.2);
    void this.triggerNotification(Haptics.NotificationFeedbackType.Success);
  }

  public playButton(): void {
    this.playTone(440, 0.05, 'sine', 0.06);
    if (this.settings.hapticsEnabled) {
      void this.triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    }
  }
}

export const soundManager = new SoundManager();
