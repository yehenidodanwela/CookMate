import Constants from 'expo-constants';

export type CuisineTypeItem = {
	id: string;
	name: string;
};

const readExpoExtraEnv = (key: string): string => {
	const raw = (Constants.expoConfig?.extra as Record<string, unknown> | undefined)?.[key];
	return typeof raw === 'string' ? raw.trim() : '';
};

export const normalizeBaseUrl = (baseUrl: string): string =>
	baseUrl.trim().replace(/\/+$/, '');

export const joinUrl = (base: string, path: string): string => {
	const normalizedBase = normalizeBaseUrl(base);
	const trimmedPath = path.trim();

	if (!trimmedPath) {
		return normalizedBase;
	}

	if (/^https?:\/\//i.test(trimmedPath)) {
		return trimmedPath;
	}

	const normalizedPath = trimmedPath.startsWith('/') ? trimmedPath : `/${trimmedPath}`;
	return `${normalizedBase}${normalizedPath}`;
};

export const getApiBaseUrl = (
	defaultPort = 5000,
	envVar: string = 'EXPO_PUBLIC_API_BASE_URL'
): string => {
	const defaultApiUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim();
	const fallbackFromExpoExtra = readExpoExtraEnv(envVar);
	const requestedApiUrl =
		envVar === 'EXPO_PUBLIC_API_BASE_URL'
			? defaultApiUrl
			: (((process.env as Record<string, string | undefined>)[envVar] ?? '').trim());
	const resolvedApiUrl = requestedApiUrl || fallbackFromExpoExtra;

	if (!resolvedApiUrl) {
		throw new Error(
			`${envVar} is not set. Add it to Frontend/.env and restart Expo. Example: http://<your-machine-ip>:${defaultPort}`
		);
	}

	// Ensure base URL is well-formed.
	try {
		new URL(resolvedApiUrl);
	} catch (err) {
		throw new Error(
			`Invalid API base URL: "${resolvedApiUrl}". Please set ${envVar} to a valid URL (example: http://<your-machine-ip>:${defaultPort}).`
		);
	}

	const normalizedUrl = normalizeBaseUrl(resolvedApiUrl);
	console.log('[API] Base URL:', normalizedUrl);
	return normalizedUrl;
};

export const fetchWithTimeout = async (
	input: RequestInfo,
	init: RequestInit = {},
	timeoutMs = 60000
): Promise<Response> => {
	const requestUrl =
		typeof input === 'string'
			? input
			: input instanceof Request
				? input.url
				: String(input);

	console.log('[API] Request:', requestUrl);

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
	const baseUrl = getApiBaseUrl();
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