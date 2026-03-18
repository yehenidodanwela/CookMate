import { Platform } from 'react-native';
import Constants from 'expo-constants';

export type CuisineTypeItem = {
	id: string;
	name: string;
};

const DEFAULT_WEB_API_BASE_URL = 'http://localhost:5000';
const DEFAULT_ANDROID_EMULATOR_API_BASE_URL = 'http://10.0.2.2:5000';

export const getApiBaseUrl = (
	defaultPort = 5000,
	envVar: string = 'EXPO_PUBLIC_API_BASE_URL'
): string => {
	const env = (process.env[envVar as keyof typeof process.env] ?? '').trim();
	let url = env;

	// If the env var is not set, build the URL off the current Expo host + default port.
	if (!url) {
		if (Platform.OS === 'web') {
			url = `http://localhost:${defaultPort}`;
		} else {
			// Try to infer the host from Expo's debugger host (works for physical devices and emulators).
			// Depending on the Expo SDK / runtime, the debugger host can appear in different fields.
			const hostFromExpo =
				(Constants.manifest as any)?.debuggerHost?.split(':')[0] ??
				(Constants.manifest as any)?.packagerOpts?.hostUri?.split(':')[0] ??
				(Constants as any).debuggerHost?.split(':')[0] ??
				(Constants as any).manifest2?.debuggerHost?.split(':')[0] ??
				(Constants.expoConfig as any)?.hostUri?.split(':')[0];

			if (hostFromExpo) {
				url = `http://${hostFromExpo}:${defaultPort}`;
				console.warn(
					`${envVar} not set; derived from Expo host: ${url}`
				);
			} else {
				// If the app is running on a physical device, the emulator host shortcut (10.0.2.2)
				// will not work. Set the env var to your machine IP (e.g. http://10.0.0.123:5000).
				url = defaultPort === 5000 ? DEFAULT_ANDROID_EMULATOR_API_BASE_URL : `http://10.0.2.2:${defaultPort}`;
				console.warn(
					`${envVar} is not set. Defaulting to emulator URL (${url}). ` +
					`If you are running on a physical device, set ${envVar} to http://<your-machine-ip>:${defaultPort}`
				);
			}
		}
	}

	// Ensure base URL is well-formed.
	try {
		new URL(url);
	} catch (err) {
		throw new Error(
			`Invalid API base URL: "${url}". Please set ${envVar} to a valid URL (example: http://10.0.2.2:${defaultPort}).`
		);
	}

	console.log(`Using API base URL: ${url}`);
	return url;
};

const fetchWithTimeout = async (
	input: RequestInfo,
	init: RequestInit = {},
	timeoutMs = 10000
): Promise<Response> => {
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

	try {
		return await fetch(input, { ...init, signal: controller.signal });
	} catch (error: unknown) {
		const message =
			error instanceof Error
				? error.message
				: String(error);

		const isTimeout = message === 'The operation was aborted.' || message === 'Aborted';
		const extra = isTimeout
			? ' (request timed out; is the backend server running and reachable?)'
			: '';

		const fullMessage = `API fetch failed (${input}): ${message}${extra}`;
		console.error(fullMessage, error);
		throw new Error(fullMessage);
	} finally {
		clearTimeout(timeoutId);
	}
};

export const fetchAllCuisineTypes = async (): Promise<CuisineTypeItem[]> => {
	const baseUrl = getApiBaseUrl();

	const endpoint = `${baseUrl}/api/cuisines`;
	const response = await fetchWithTimeout(endpoint, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	if (!response.ok) {
		throw new Error(`Cuisine types fetch failed: ${response.status}`);
	}

	const data = await response.json();
	if (!Array.isArray(data)) {
		return [];
	}

	return data.map((item: any, idx: number) => ({
		id: item._id ? String(item._id) : `c${idx}`,
		name: item.name || '',
	})).filter((item: CuisineTypeItem) => item.name && item.name.trim());
};
export type DietPreferenceItem = {
	id: string;
	name: string;
};

export const fetchAllDietPreferences = async (): Promise<DietPreferenceItem[]> => {
	const baseUrl = getApiBaseUrl();

	const endpoint = `${baseUrl}/api/preferences`;
	const response = await fetchWithTimeout(endpoint, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	if (!response.ok) {
		throw new Error(`Diet preferences fetch failed: ${response.status}`);
	}

	const data = await response.json();
	if (!Array.isArray(data)) {
		return [];
	}

	return data.map((item: any, idx: number) => ({
		id: item._id ? String(item._id) : `d${idx}`,
		name: item.name || '',
	})).filter((item: DietPreferenceItem) => item.name && item.name.trim());
};
export type MealTypeItem = {
	id: string;
	name: string;
};

export const fetchAllMealTypes = async (): Promise<MealTypeItem[]> => {
	const baseUrl = getApiBaseUrl();

	const endpoint = `${baseUrl}/api/mealtypes`;
	const response = await fetchWithTimeout(endpoint, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	if (!response.ok) {
		throw new Error(`Meal types fetch failed: ${response.status}`);
	}

	const data = await response.json();
	if (!Array.isArray(data)) {
		return [];
	}

	return data.map((item: any, idx: number) => ({
		id: item._id ? String(item._id) : `m${idx}`,
		name: item.name || '',
	})).filter((item: MealTypeItem) => item.name && item.name.trim());
};
export type AllergyItem = {
	id: string;
	name: string;
};

export const fetchAllAllergies = async (): Promise<AllergyItem[]> => {
	const baseUrl = getApiBaseUrl();

	const endpoint = `${baseUrl}/api/allergies`;
	const response = await fetchWithTimeout(endpoint, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	if (!response.ok) {
		throw new Error(`Allergies fetch failed: ${response.status}`);
	}

	const data = await response.json();
	if (!Array.isArray(data)) {
		return [];
	}

	return data.map((item: any, idx: number) => ({
		id: item._id ? String(item._id) : `a${idx}`,
		name: item.allergy_name || item.name || '',
	})).filter((item: AllergyItem) => item.name && item.name.trim());
};
export type RecipeFeedbackPayload = {
	recipeId: string | number;
	rating: number;
	comment?: string;
};

export type IngredientItem = {
	id: string;
	name: string;
	children?: IngredientItem[];
};

export type IngredientCategory = {
	id: string;
	name: string;
	ingredients: IngredientItem[];
};

type IngredientApiResponse = {
	_id?: string;
	name?: string;
	category?: string;
	parentIngredient?: string | null;
	origin?: string;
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
	const baseUrl = getApiBaseUrl();

	const endpoint = `${baseUrl}/api/users/${encodeURIComponent(userId)}/allergies`;

	try {
const response = await fetchWithTimeout(endpoint, {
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

export const fetchIngredientCategories = async (): Promise<IngredientCategory[]> => {
	const baseUrl = getApiBaseUrl();

	const endpoint = `${baseUrl}/api/ingredients`;
	const response = await fetchWithTimeout(endpoint, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	if (!response.ok) {
		throw new Error(`Ingredients fetch failed: ${response.status}`);
	}

	const data = (await response.json()) as IngredientApiResponse[];
	if (!Array.isArray(data)) {
		return [];
	}

	const grouped = new Map<string, Array<{ id: string; name: string; parentName: string | null }>>();

	for (const item of data) {
		if (!item || typeof item.name !== 'string' || !item.name.trim()) {
			continue;
		}

		const categoryName =
			typeof item.category === 'string' && item.category.trim()
				? item.category.trim()
				: 'Other';

		const ingredient = {
			id:
				typeof item._id === 'string' && item._id.trim()
					? item._id
					: `${categoryName}-${item.name}`,
			name: item.name.trim(),
			parentName:
				typeof item.parentIngredient === 'string' && item.parentIngredient.trim()
					? item.parentIngredient.trim()
					: null,
		};

		const existing = grouped.get(categoryName) ?? [];
		existing.push(ingredient);
		grouped.set(categoryName, existing);
	}

	const sortIngredientTree = (items: IngredientItem[]): IngredientItem[] => {
		return items
			.map((item) => ({
				...item,
				children: item.children ? sortIngredientTree(item.children) : undefined,
			}))
			.sort((a, b) => a.name.localeCompare(b.name));
	};

	const buildIngredientTree = (
		flatIngredients: Array<{ id: string; name: string; parentName: string | null }>
	): IngredientItem[] => {
		const normalizedNameToNode = new Map<string, IngredientItem>();
		const nodesWithParent = flatIngredients.map((item) => ({
			node: { id: item.id, name: item.name, children: [] as IngredientItem[] },
			parentName: item.parentName,
		}));

		for (const { node } of nodesWithParent) {
			normalizedNameToNode.set(node.name.toLowerCase(), node);
		}

		const roots: IngredientItem[] = [];

		for (const { node, parentName } of nodesWithParent) {
			if (parentName) {
				const parentNode = normalizedNameToNode.get(parentName.toLowerCase());
				if (parentNode && parentNode.id !== node.id) {
					(parentNode.children ??= []).push(node);
					continue;
				}
			}

			roots.push(node);
		}

		return sortIngredientTree(roots);
	};

	return Array.from(grouped.entries())
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([name, ingredients], index) => ({
			id: `${index + 1}`,
			name,
			ingredients: buildIngredientTree(ingredients),
		}));
};

export const updateUserAllergies = async (
	userId: string,
	allergies: string[]
): Promise<void> => {
	const baseUrl = getApiBaseUrl();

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
// AI Recipe Generation
export type GenerateRecipesAIParams = {
	selectedIngredients: string[];
	allergies: string[];
	meal_type?: string;
	cuisine?: string;
	diet_tag?: string;
	servings?: number;
};

export type AIRecipe = {
	id?: string;
	title: string;
	steps: string[];
	ingredients: { name: string; quantity?: string }[];
	[key: string]: any;
};

export const generateRecipesAI = async (params: GenerateRecipesAIParams): Promise<AIRecipe[]> => {
	const baseUrl = getApiBaseUrl();
	const endpoint = `${baseUrl}/ai/generate-recipes`;
	const response = await fetch(endpoint, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(params),
	});
	if (!response.ok) throw new Error(`AI recipe generation failed: ${response.status}`);
	const data = await response.json();
	return data.recipes || [];
};

export const fetchAIRecipeById = async (recipeId: string): Promise<AIRecipe> => {
	const baseUrl = getApiBaseUrl();
	const endpoint = `${baseUrl}/ai/recipe/${encodeURIComponent(recipeId)}`;
	const response = await fetch(endpoint, {
		method: 'GET',
		headers: { 'Content-Type': 'application/json' },
	});
	if (!response.ok) throw new Error(`AI recipe fetch failed: ${response.status}`);
	return await response.json();
};