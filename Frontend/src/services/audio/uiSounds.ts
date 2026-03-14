import { Audio, AVPlaybackStatus } from 'expo-av';

class UiSoundsService {
    async playTapClick(): Promise<void> {
      return this.playInteractionSound('tap');
    }
  private interactionSounds = new Map<string, Audio.Sound>();
  private preloadPromise: Promise<void> | null = null;

  async preloadInteractionSounds(): Promise<void> {
    if (this.preloadPromise) {
      return this.preloadPromise;
    }

    this.preloadPromise = (async () => {
      await this.loadInteractionSound('button', require('../../assets/audio/button-click.mp3'), 0.6);
      await this.loadInteractionSound('nav', require('../../assets/audio/nav-buttons.mp3'), 1.0);
      await this.loadInteractionSound('expand', require('../../assets/audio/expand-click.mp3'), 0.65);
      await this.loadInteractionSound('select', require('../../assets/audio/select.mp3'), 0.7);
      await this.loadInteractionSound('deselect', require('../../assets/audio/remove.mp3'), 0.65);
      await this.loadInteractionSound('error', require('../../assets/audio/error.mp3'), 1.0);
      await this.loadInteractionSound('homeSparkle', require('../../assets/audio/glitter-sparkle.mp3'), 0.9);
      await this.loadInteractionSound('tap', require('../../assets/audio/tap.mp3'), 1.0);
    })();
    return this.preloadPromise;
  }

  async playNavButtonClick(): Promise<void> {
    return this.playInteractionSound('nav');
  }

  async playButtonClick(): Promise<void> {
    return this.playInteractionSound('button');
  }

  async playExpandClick(): Promise<void> {
    return this.playInteractionSound('expand');
  }

  async playSelectClick(): Promise<void> {
    return this.playInteractionSound('select');
  }

  async playDeselectClick(): Promise<void> {
    return this.playInteractionSound('deselect');
  }

  async playErrorClick(): Promise<void> {
    return this.playInteractionSound('error');
  }

  async playHomeSparkle(): Promise<void> {
    return this.playInteractionSoundAndWait('homeSparkle');
  }

  private async loadInteractionSound(key: string, source: number, volume: number): Promise<void> {
    if (this.interactionSounds.has(key)) {
      return;
    }

    const { sound } = await Audio.Sound.createAsync(source, {
      shouldPlay: false,
      isLooping: false,
      volume,
    });
    this.interactionSounds.set(key, sound);
  }

  private async playInteractionSound(key: string): Promise<void> {
    try {
      await this.preloadInteractionSounds();
      const sound = this.interactionSounds.get(key);
      if (!sound) {
        return;
      }

      await sound.replayAsync();
    } catch {
      // Ignore transient SFX playback failures to keep navigation smooth.
    }
  }

  private async playInteractionSoundAndWait(key: string): Promise<void> {
    try {
      await this.preloadInteractionSounds();
      const sound = this.interactionSounds.get(key);
      if (!sound) {
        return;
      }

      await new Promise<void>((resolve) => {
        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (!status.isLoaded || !status.didJustFinish) {
            return;
          }

          sound.setOnPlaybackStatusUpdate(null);
          resolve();
        });

        void sound.replayAsync();
      });
    } catch {
      // Ignore transient SFX playback failures to keep navigation smooth.
    }
  }

  async playOneShotSound(source: number, volume: number, durationMs?: number, cancelRef?: React.MutableRefObject<boolean>): Promise<void> {
    try {
      const { sound } = await Audio.Sound.createAsync(source, {
        shouldPlay: true,
        isLooping: false,
        volume,
      });

      let timeout: any;
      await new Promise<void>((resolve) => {
        let cancelled = false;
        // Poll for cancellation
        const poll = setInterval(async () => {
          if (cancelRef && cancelRef.current && !cancelled) {
            cancelled = true;
            clearInterval(poll);
            sound.setOnPlaybackStatusUpdate(null);
            if (timeout) clearTimeout(timeout);
            await sound.stopAsync();
            await sound.unloadAsync();
            resolve();
          }
        }, 50);
        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (!status.isLoaded) {
            return;
          }
          if (status.didJustFinish) {
            sound.setOnPlaybackStatusUpdate(null);
            if (timeout) clearTimeout(timeout);
            clearInterval(poll);
            void sound.unloadAsync();
            resolve();
          }
        });
        if (durationMs) {
          timeout = setTimeout(async () => {
            sound.setOnPlaybackStatusUpdate(null);
            clearInterval(poll);
            await sound.stopAsync();
            await sound.unloadAsync();
            resolve();
          }, durationMs);
        }
      });
    } catch {
      // Ignore transient SFX playback failures to keep navigation smooth.
    }
  }
}

export const uiSounds = new UiSoundsService();
