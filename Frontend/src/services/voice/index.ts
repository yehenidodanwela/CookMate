import * as Speech from 'expo-speech';

class VoiceService {
	private speaking = false;
	private muted = false;
	private mascotVoice: string | undefined;
	private mascotVoicePromise: Promise<string | undefined> | null = null;

	isMuted(): boolean {
		return this.muted;
	}

	async setMuted(nextMuted: boolean): Promise<void> {
		this.muted = nextMuted;
		if (nextMuted) {
			await this.stop();
		}
	}

	async toggleMuted(): Promise<boolean> {
		const nextMuted = !this.muted;
		await this.setMuted(nextMuted);
		return nextMuted;
	}

	async warmUp(): Promise<void> {
		await this.pickMascotVoice();
	}

	async primeEngine(): Promise<void> {
		try {
			// Empty utterance is used to wake the TTS engine with no audible speech.
			await new Promise<void>((resolve) => {
				Speech.speak('', {
					rate: 1,
					pitch: 1,
					language: 'en-US',
					onDone: () => resolve(),
					onStopped: () => resolve(),
					onError: () => resolve(),
				});
			});
		} catch {
			// Ignore priming failures to avoid startup disruption.
		}
	}

	async stop(): Promise<void> {
		try {
			await Speech.stop();
		} catch {
			// Ignore stop failures to avoid blocking navigation flow.
		} finally {
			this.speaking = false;
		}
	}

	async speakHomeGreeting(name: string): Promise<void> {
		const spokenName = name.trim() || 'Chef';
		const text = `Hi ${spokenName}. Welcome to CookMate! I am your cooking assistant. What would you like to cook today?`;

		await this.speakMascotLine(text);
	}

	async speakCookingStep(stepText: string): Promise<void> {
		const normalizedStep = stepText.trim();
		if (!normalizedStep) {
			return;
		}

		await this.speakMascotLine(normalizedStep);
	}

	async speakCookingCompletion(): Promise<void> {
		const text = "Mission complete Master Chef! You've cooked your way to perfection. Time to enjoy your creation.";
		await this.speakMascotLine(text);
	}

	private async speakMascotLine(text: string): Promise<void> {
		try {
			if (this.muted) {
				return;
			}

			if (this.speaking) {
				return;
			}

			this.speaking = true;
			const mascotVoice = this.mascotVoice;
			if (!mascotVoice) {
				void this.warmUp();
			}

			await new Promise<void>((resolve) => {
				Speech.speak(text, {
					voice: mascotVoice,
					rate: 1.03,
					pitch: 1.28,
					language: 'en-US',
					onDone: () => resolve(),
					onStopped: () => resolve(),
					onError: () => resolve(),
				});
			});
		} catch {
			// Ignore TTS failures to avoid blocking screen flow.
		} finally {
			this.speaking = false;
		}
	}

	private async pickMascotVoice(): Promise<string | undefined> {
		if (typeof this.mascotVoice !== 'undefined') {
			return this.mascotVoice;
		}

		if (this.mascotVoicePromise) {
			return this.mascotVoicePromise;
		}

		this.mascotVoicePromise = (async () => {
		try {
			const voices = await Speech.getAvailableVoicesAsync();
			if (!voices.length) {
				return undefined;
			}

			const preferredNameHints = ['samantha', 'karen', 'moira', 'ava', 'female', 'en-us'];
			const preferred = voices.find((voice) => {
				const haystack = `${voice.name} ${voice.identifier} ${voice.language}`.toLowerCase();
				return preferredNameHints.some((hint) => haystack.includes(hint));
			});

			return preferred?.identifier ?? voices[0]?.identifier;
		} catch {
			return undefined;
		} finally {
			this.mascotVoicePromise = null;
		}
		})();

		this.mascotVoice = await this.mascotVoicePromise;
		return this.mascotVoice;
	}
}

export const voiceService = new VoiceService();
