import { Audio } from 'expo-av';

class BackgroundMusicService {
  private sound: Audio.Sound | null = null;
  private started = false;
  private muted = false;
  private readonly defaultVolume = 0.24;
  private startPromise: Promise<void> | null = null;

  async start(): Promise<void> {
    if (this.sound) {
      this.started = true;
      return;
    }

    if (this.startPromise) {
      await this.startPromise;
      return;
    }

    this.startPromise = this.initializeSound();

    try {
      await this.startPromise;
    } finally {
      this.startPromise = null;
    }
  }

  private async initializeSound(): Promise<void> {
    if (this.sound) {
      this.started = true;
      return;
    }

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        interruptionModeIOS: 1,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        interruptionModeAndroid: 1,
        playThroughEarpieceAndroid: false,
      });

      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/cookmate-bg-1.mp3'),
        {
          isLooping: true,
          volume: this.defaultVolume,
          isMuted: this.muted,
          shouldPlay: !this.muted,
        }
      );

      this.sound = sound;
      this.started = true;
    } catch {
      // Web browsers may block autoplay until first user interaction.
      this.started = false;
    }
  }

  async resume(): Promise<void> {
    if (this.muted) {
      return;
    }

    if (!this.sound) {
      await this.start();
    }

    const currentSound = this.sound;
    if (!currentSound) {
      return;
    }

    try {
      await currentSound.setIsMutedAsync(false);
      await currentSound.setVolumeAsync(this.defaultVolume);
      await currentSound.playAsync();
      this.started = true;
    } catch {
      this.started = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  async setMuted(nextMuted: boolean): Promise<void> {
    this.muted = nextMuted;

    if (!this.sound) {
      return;
    }

    try {
      if (nextMuted) {
        await this.sound.pauseAsync();
      } else {
        await this.sound.setIsMutedAsync(false);
        await this.sound.setVolumeAsync(this.defaultVolume);
        await this.sound.playAsync();
      }
    } catch {
      // Keep state consistent even if runtime rejects mute update.
    }
  }

  async toggleMuted(): Promise<boolean> {
    const nextMuted = !this.muted;
    await this.setMuted(nextMuted);
    return nextMuted;
  }

  async pause(): Promise<void> {
    if (!this.sound) {
      return;
    }

    try {
      await this.sound.pauseAsync();
    } catch {
      // Ignore pause failures during teardown.
    }
  }

  async stop(): Promise<void> {
    if (this.startPromise) {
      await this.startPromise;
    }

    if (!this.sound) {
      this.started = false;
      return;
    }

    try {
      await this.sound.stopAsync();
      await this.sound.unloadAsync();
    } catch {
      // Ignore unload failures during teardown.
    } finally {
      this.sound = null;
      this.started = false;
      this.startPromise = null;
    }
  }
}

export const backgroundMusic = new BackgroundMusicService();
