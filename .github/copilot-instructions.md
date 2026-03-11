# CookMate AI Coding Agent Instructions

## Architecture Overview

**CookMate** is a full-stack mobile app (React Native + Expo) with AI-powered recipe recommendations and IoT safety monitoring. It has three independent subsystems:

### 1. **AI/ML Backend** (Python Flask, `ai/`)
- **Purpose**: Recipe recommendation engine and step-by-step instruction generation
- **Key Files**: `ai/app.py` (main Flask server), `ai/services/recommend_pipeline.py` (scoring logic), `ai/openai_services/` (OpenAI integration)
- **Data Flow**: 
  1. Frontend sends `POST /recipes` with ingredients, allergies, preferences
  2. `recommend_with_filters()` ranks recipes using TF-IDF + ingredient overlap (70/30 weighted)
  3. `get_recipe_instructions()` calls GPT-4.1-mini with prompt from `prompt_utils.py`
  4. `validate_recipes()` filters results by allergy safety
  5. Response includes match scores, ingredient grouping (userIngredients / additionalIngredients)

### 2. **Node.js/Express Backend** (TypeScript, `backend/src/`)
- **Status**: Currently scaffolded but mostly empty files
- **Purpose**: User auth, database, API orchestration (future development)
- **Setup**: `npm run dev` uses ts-node-dev
- **Config**: Firebase, database, environment variables in `config/` subfolder

### 3. **React Native Frontend** (TypeScript, `Frontend/`)
- **Purpose**: Mobile UI across iOS/Android/Web using Expo
- **API Client**: [Frontend/src/services/api.ts](Frontend/src/services/api.ts) uses axios with ngrok tunnel
- **Key Services**: 
  - `services/api/` - recipe and user endpoints
  - `services/voice/` - expo-speech for cooking guidance audio
  - `services/auth/` - Firebase auth (TBD)
  - `services/iot/` - BLE communication (in development)
- **Navigation**: Stack-based routing in [Frontend/src/navigation/stacks/](Frontend/src/navigation/stacks/)

### 4. **IoT Integration** (ESP32 + MQTT, `iot/esp32/`)
- **Hardware**: MAX6675 thermocouple on ESP32 WiFi board
- **Protocol**: MQTT (HiveMQ Cloud, TLS-secured)
- **Topic**: `cookmate/devices/{device_id}/telemetry` publishes temperature reading every ~5s
- **Frontend**: Connects via BLE-Plx library (not yet fully integrated with MQTT)

---

## Development Workflows & Commands

### AI Backend
```bash
cd ai
pip install -r requirements.txt
python -m pytest tests/          # Run all tests
python app.py                   # Start Flask (port 5000)
```

### Node Backend
```bash
cd backend
npm install
npm run dev                     # Watch mode with ts-node-dev
```

### Frontend (Expo)
```bash
cd Frontend
npm install
npm start                       # Start Expo (choose android/ios/web)
npm run android
npm run web
```

### Important: ngrok Tunnel for Local Development
- Frontend hardcodes API baseURL to ngrok tunnel (see line 4 of `api.ts`)
- When running AI backend locally, expose it: `ngrok http 5000`
- Update frontend's baseURL to match current ngrok URL
- This avoids CORS issues and works across network boundaries

---

## Project-Specific Patterns & Conventions

### OpenAI Integration Pattern (DO NOT MAKE GLOBAL CLIENT)
- **WRONG**: Global `client = OpenAI(...)` at module level
- **RIGHT**: Create client fresh in each function: `client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))`
- **Why**: Prevents credential leaks, better test mocking, avoids stale connections
- **Prompt Pattern**: Use `json5.loads()` (not raw JSON) to parse GPT output—AI sometimes adds comments/trailing commas
- **Response Model**: Always set `temperature=0.7` for cooking (deterministic but creative), `gpt-4.1-mini` for cost efficiency

### Recipe Data Schema
All recipes follow this structure:
```python
{
  "name": str,
  "ingredients": [str],              # lowercase normalized
  "cuisine": str,                    # e.g., "sri lankan"
  "meal_type": str,                  # normalized via MEAL_MAP (breakfast|lunch|dinner|snack|etc)
  "diet_tags": [str],                # vegan|keto|gluten-free|etc
  "shortDescription": str,           # optional, populated by GPT if missing
  "cookTimeMinutes": int,            # optional
  "steps": [...]                     # populated by GPT instruction generation
}
```

### Scoring & Filtering (TF-IDF + Ingredient Overlap)
- **TF-IDF Vectorization** (`recommend_pipeline.py` lines 13–24): Fit vectorizer ONCE on all recipes at app startup, reuse for user queries
- **Ingredient Overlap Score**: `|recipe_ingredients ∩ selected_ingredients| / |selected_ingredients|` (higher = more user's items in recipe)
- **Combined Score**: `0.7 × overlap_score + 0.3 × tfidf_score`
- **Allergen Filter** (`filter_allergens`): Strict substring matching on lowercased ingredient names
- **Top N Results**: Default `top_n=5` recipes returned to frontend

### Frontend State Management
- Uses **context API** (see [Frontend/src/context/](Frontend/src/context/)) for global user/recipe state
- React Navigation v6 (Stack navigation pattern in `navigation/stacks/`)
- Async storage for offline caching (AsyncStorage library)
- Voice service uses Expo Speech API—test with real device, not simulator

### Testing Strategy
- **AI Backend**: Pytest with mock decorators (`@patch("app.get_recipe_instructions")`)
  - Tests in [ai/tests/](ai/tests/) focus on request validation (400s for missing inputs), response structure, matchScore presence
  - Mock external OpenAI calls to keep tests fast and offline—see [test_app.py](ai/tests/test_app.py)
- **Frontend**: Jest/React Native Testing Library (setup in progress)
- **Run Tests**: `pytest -v` in `ai/` folder

---

## Critical Integration Points

### Frontend ↔ AI Backend
- Frontend sends: `POST /recipes` with payload containing `selectedIngredients`, `allergies`, `servings`, `meal_type`, `cuisine`, `diet_tag`
- AI returns: `{ recipes: [...], exactMatch: bool, message: str }`
- Each recipe includes: `title`, `ingredients` (with quantities from GPT), `steps`, `matchScore`, `userIngredients`, `additionalIngredients`, `nutrition`
- **NB**: ngrok URL is single point of failure—always keep `api.ts` baseURL in sync with active tunnel

### Backend ↔ Firebase (Scaffolded, Not Yet Integrated)
- Auth config exists in [backend/src/config/firebase.ts](backend/src/config/firebase.ts) but is empty
- When implementing: Import Firebase Admin SDK, initialize in middleware
- Use for user profile storage, recipe favorites/history

### Frontend ↔ IoT/MQTT (In Development)
- ESP32 publishes temperature data to HiveMQ Cloud MQTT broker
- Frontend should subscribe to `cookmate/devices/{deviceId}/telemetry` to display real-time temperature during cooking
- BLE-Plx library (`react-native-ble-plx`) is installed but IoT service not yet complete
- See [iot/esp32/cookmate_mqtt_temp.ino](iot/esp32/cookmate_mqtt_temp.ino) for hardware setup

---

## File Organization & Key Directories

| Path | Purpose |
|------|---------|
| `ai/app.py` | Flask entry point—recipe POST endpoint, orchestrates pipeline |
| `ai/services/recommend_pipeline.py` | TF-IDF + scoring logic, allergen filtering |
| `ai/openai_services/` | GPT prompt building, instruction generation, recipe validation |
| `ai/recipes_model/preprocess.py` | Ingredient/meal_type normalization |
| `ai/data/raw/recipes_sample.json` | Recipe dataset (loaded at app startup) |
| `ai/tests/` | Pytest test suite |
| `backend/src/app.ts` | Express app config (empty, awaiting implementation) |
| `backend/src/server.ts` | Server startup (empty) |
| `backend/src/config/` | Environment, Firebase, database configs (mostly empty) |
| `Frontend/src/services/api.ts` | axios instance with ngrok baseURL |
| `Frontend/src/navigation/` | React Navigation routing structure |
| `Frontend/src/services/voice/` | Expo Speech integration |
| `iot/esp32/` | Arduino sketch for temperature sensor + MQTT |

---

## Common Workflows for AI Agents

### Adding a Recipe Recommendation Filter
1. Add filter function to [ai/services/recommend_pipeline.py](ai/services/recommend_pipeline.py) (follow `filter_allergens` pattern)
2. Call filter in main recommendation loop (`app.py` line ~40)
3. Test with `@patch` decorator in [ai/tests/test_app.py](ai/tests/test_app.py)
4. Update frontend to send new filter parameter in POST body

### Fixing Recipe Instruction Generation
1. Check prompt template in [ai/openai_services/prompt_utils.py](ai/openai_services/prompt_utils.py) (update schema/rules)
2. Ensure OpenAI client created fresh: `client = OpenAI(api_key=...)`
3. Use `json5.loads()` for parsing (GPT may include comments)
4. Test with real GPT call or mock response in test

### Debugging Frontend API Calls
1. Check ngrok tunnel is active: `ngrok http 5000`
2. Update [Frontend/src/services/api.ts](Frontend/src/services/api.ts) line 4 with current ngrok URL
3. Use browser DevTools (web version) or inspect request/response logging in code
4. Verify request payload matches AI backend schema in [ai/tests/test_app.py](ai/tests/test_app.py)

### Adding IoT Temperature Display
1. Extend [Frontend/src/services/iot/index.ts](Frontend/src/services/iot/index.ts) with MQTT subscription
2. Subscribe to topic from [iot/esp32/cookmate_mqtt_temp.ino](iot/esp32/cookmate_mqtt_temp.ino) (format: `cookmate/devices/{deviceId}/telemetry`)
3. Parse JSON temperature payload, store in context state
4. Render in cooking screen component

---

## Dependencies & Environment Variables

### AI Backend (`ai/requirements.txt`)
- `flask` — HTTP framework
- `openai` — GPT API client
- `python-dotenv` — Load `.env` for `OPENAI_API_KEY`, database credentials
- `scikit-learn` — TF-IDF vectorizer
- `pymongo` — Database client (not yet wired)
- `pytest` — Testing

### Frontend (`Frontend/package.json`)
- `react-native`, `expo` — Mobile framework
- `axios` — HTTP client
- `react-navigation` — Routing
- `expo-speech` — Text-to-speech
- `react-native-ble-plx` — Bluetooth/IoT
- `react-native-paper` — Material UI components

### Environment Setup
- `OPENAI_API_KEY` — Required in `ai/.env` for GPT calls
- `MQTT_HOST`, `MQTT_PASS` — For IoT (set in ESP32 sketch)
- Backend environment: `DATABASE_URL`, `FIREBASE_*` keys (see `backend/src/config/`)

---

## Debugging Tips

- **ngrok tunnel dies**: Restart with `ngrok http 5000`, update `api.ts` baseURL
- **Recipe scoring seems off**: Check `ingredient_overlap_score` in [recommend_pipeline.py](ai/services/recommend_pipeline.py)—substring matching is case-insensitive
- **GPT returns invalid JSON**: Use `json5.loads()` not `json.loads()`; GPT may add comments/trailing commas
- **Allergen filter not working**: Verify allergies are lowercased and substring-matched against normalized recipe ingredients
- **Frontend doesn't load recipes**: Check API response in Network tab (or Expo CLI logs); ensure POST body has `selectedIngredients`
