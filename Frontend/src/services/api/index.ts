export type RecipeFeedbackPayload = {
	recipeId: string | number;
	rating: number;
	comment?: string;
};

export const submitRecipeFeedback = async (
	payload: RecipeFeedbackPayload
): Promise<void> => {
	const baseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim();
	const endpoint = `${baseUrl}/api/recipe-feedback`;

	try {
		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(payload),
		});

		if (!response.ok) {
			throw new Error(`Feedback submit failed: ${response.status}`);
		}
	} catch {
		// Keep UX unblocked even when backend endpoint is not reachable.
	}
};

export const fetchUserAllergies = async (userId: string): Promise<string[] | null> => {
	const baseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim();
	if (!baseUrl) {
		return null;
	}

	const endpoint = `${baseUrl}/api/users/${encodeURIComponent(userId)}/allergies`;

	try {
		const response = await fetch(endpoint, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
			},
		});

		if (!response.ok) {
			return null;
		}

		const data = await response.json();
		const allergies = Array.isArray(data?.allergies)
			? data.allergies.filter((item: unknown): item is string => typeof item === 'string')
			: [];

		return allergies;
	} catch {
		return null;
	}
};

export const updateUserAllergies = async (
	userId: string,
	allergies: string[]
): Promise<void> => {
	const baseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim();
	if (!baseUrl) {
		return;
	}

	const endpoint = `${baseUrl}/api/users/${encodeURIComponent(userId)}/allergies`;

	try {
		const response = await fetch(endpoint, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ allergies }),
		});

		if (!response.ok) {
			throw new Error(`Allergies update failed: ${response.status}`);
		}
	} catch {
		// Keep UX unblocked even when backend endpoint is not reachable.
	}
};
