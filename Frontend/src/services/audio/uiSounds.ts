import { Audio, AVPlaybackStatus } from 'expo-av';

class UiSoundsService {
  private interactionSounds = new Map<string, Audio.Sound>();
  private preloadPromise: Promise<void> | null = null;

  async preloadInteractionSounds(): Promise<void> {
    if (this.preloadPromise) {
      return this.preloadPromise;
    }

    this.preloadPromise = (async () => {
      await this.loadInteractionSound('button', require('../../assets/audio/button-click.mp3'), 0.6);
      await this.loadInteractionSound('expand', require('../../assets/audio/expand-click.mp3'), 0.65);
      await this.loadInteractionSound('select', require('../../assets/audio/select.mp3'), 0.7);
      await this.loadInteractionSound('deselect', require('../../assets/audio/remove.mp3'), 0.65);
      await this.loadInteractionSound('error', require('../../assets/audio/error.mp3'), 1.0);
      await this.loadInteractionSound('homeSparkle', require('../../assets/audio/glitter-sparkle.mp3'), 0.9);
    })();

    return this.preloadPromise;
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

  private async playOneShotSound(source: number, volume: number): Promise<void> {
    try {
      const { sound } = await Audio.Sound.createAsync(source, {
        shouldPlay: true,
        isLooping: false,
        volume,
      });

      await new Promise<void>((resolve) => {
        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (!status.isLoaded || !status.didJustFinish) {
            return;
          }

          sound.setOnPlaybackStatusUpdate(null);
          void sound.unloadAsync();
          resolve();
        });
      });
    } catch {
      // Ignore transient SFX playback failures to keep navigation smooth.
    }
  }
}

export const uiSounds = new UiSoundsService();
