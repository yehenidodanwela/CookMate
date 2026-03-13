import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_ALLERGIES_KEY = 'cookmate:user:allergies';

export const loadUserAllergies = async (): Promise<string[]> => {
	try {
		const raw = await AsyncStorage.getItem(USER_ALLERGIES_KEY);
		if (!raw) {
			return [];
		}

		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) {
			return [];
		}

		return parsed.filter((item: unknown): item is string => typeof item === 'string');
	} catch {
		return [];
	}
};

export const saveUserAllergies = async (allergies: string[]): Promise<void> => {
	try {
		await AsyncStorage.setItem(USER_ALLERGIES_KEY, JSON.stringify(allergies));
	} catch {
		// Keep UX unblocked when local persistence fails.
	}
};
