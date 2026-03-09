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
