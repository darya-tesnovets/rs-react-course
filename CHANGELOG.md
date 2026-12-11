# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 - Component decomposition and state tool

- **Did:** Planned the initial component structure: `App`, `SearchBar`, `WeatherCard`, `SavedLocations`, `SavedLocationCard`, `ErrorBoundary`, `useLocalStorage`, and the API module.
- **Options considered:** `useState` versus `useReducer` for the saved-locations collection and per-item fetch lifecycle. Criteria: consistency of add/remove/refetch, expression of `idle/loading/success/error`, and isolated update logic testing. Reading: `docs/hooks.md` - Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** The student chose `useReducer`: it is convenient to keep many collection operations and item loading statuses together in one reducer.
- **Concepts explained:** Components separate form/input UI, current-result UI, saved-item UI, persistence, and rendering-error handling; the reducer owns collection transitions while components dispatch or display state.
- **TODO:** Define the reducer actions and test cases before implementing the saved-locations state.

## 2026-12-11 - Designing saved-location reducer actions

- **Did:** Reviewed a proposed pure reducer approach for add/remove and fetch lifecycle transitions, with `update` for immutable per-item changes.
- **Options considered:** Keeping collection updates inside component handlers versus centralizing them in a pure reducer; using a generic per-item update helper versus separate branches for each transition. Criteria: duplication, immutability, and isolated reducer tests.
- **Decision & justification:** The student chose the reducer pattern: their proposed transitions keep add/remove and item loading state updates in one pure function.
- **Concepts explained:** Reducers should return a new collection without mutating the input; action data should match each transition; `Partial<SavedLocation>` works for selected field updates.
- **TODO:** Add explicit `Action` union types and reducer tests for add, duplicate add, remove, loading, success, and error.

## 2026-12-11 - Implementing the saved-location reducer

- **Did:** Added `SavedLocation`, `Weather`, `Units`, and `Status` types, plus a pure `locationsReducer` and focused Vitest cases.
- **Options considered:** Separate component handlers versus centralized reducer transitions; the generic `update` helper was kept private to avoid exposing implementation details.
- **Decision & justification:** The student chose the reducer pattern and asked to turn their proposed `add`, `remove`, `fetchStart`, `fetchSuccess`, and `fetchError` transitions into files.
- **Concepts explained:** A union action type narrows fields by `action.type`; immutable array updates preserve the old state and let React trigger a render.
- **TODO:** Connect the reducer to React state and implement API effects and UI components.

## 2026-12-11 - Extracting local storage persistence

- **Did:** Selected a reusable custom hook boundary for browser persistence and prepared a small `useLocalStorage` implementation with hook tests.
- **Options considered:** Keeping `localStorage` reads and writes inside a component versus extracting `useLocalStorage`; criteria were reusability, testability, and separation of browser storage from component state.
- **Decision & justification:** The student chose `useLocalStorage`: they found it like reusable logic that can simplify component reading.
- **Concepts explained:** A custom hook can encapsulate lazy initialization and state synchronization with browser storage while exposing a normal state setter.
- **TODO:** Implement the hook and verify initial reads, writes, and invalid stored JSON.

## 2026-12-11 - Simplifying useLocalStorage

- **Did:** Reviewed the repeated type assertions in `useLocalStorage` and narrowed the planned hook API.
- **Options considered:** Supporting lazy initial values and runtime validation versus keeping a simple initial value plus JSON fallback. Criteria: complexity, likely usage, and handling of `localStorage` data.
- **Decision & justification:** The student chose not to add runtime validators or lazy initial values; for invalid JSON, the hook should fall back to `initialValue`, described as the most obvious option.
- **Concepts explained:** A generic hook still needs one type boundary for `JSON.parse`, while runtime validity of arbitrary stored JSON cannot be guaranteed by TypeScript.
- **TODO:** Simplify `useLocalStorage` to accept `T` directly and retain fallback behavior for invalid JSON or unavailable storage.

## 2026-12-11 - Choosing effect cleanup for weather requests

- **Did:** Compared `AbortController` with ignoring stale responses for search and per-location refetch effects.
- **Options considered:** Abort the request in the effect cleanup, or let it finish and ignore its result after cleanup. Criteria: preventing stale results, handling unmounts, and compatibility with the request API. Reading: `docs/hooks.md` → Basic Hooks → `useEffect`.
- **Decision & justification:** The student chose an ignore-stale flag because React documents this approach and it handles race conditions clearly.
- **Concepts explained:** Effect cleanup can mark an individual request as no longer current, preventing its completion from updating state.
- **TODO:** Choose the weather data source and sketch how search submission starts the effect.

## 2026-12-11 - Choosing the weather API

- **Did:** Selected the weather data source for the upcoming search flow.
- **Options considered:** Open-Meteo, a local mock, or another key-free API. Criteria: city geocoding, available weather data and units, and test mocking. Reading: `docs/TASK.md` → What you'll build / Which weather API?
- **Decision & justification:** The student chose Open-Meteo because it is named in the task.
- **Concepts explained:** Open-Meteo search needs city geocoding as well as a weather forecast request.
- **TODO:** Sketch the search/effect/data flow before implementing it.

## 2026-12-11 - Sketching the search data flow

- **Did:** Planned the search flow: `App` owns submitted city/units, loading status, and current result; `SearchBar` submits trimmed values through a callback; `WeatherCard` receives the result and save-related props; the search effect drives the request.
- **Options considered:** Place geocoding/weather fetch logic directly in the effect, or call functions from a separate API module. Criteria: testability, effect readability, and separation of UI from network logic. Reading: `docs/hooks.md` → Basic Hooks → `useEffect`; `docs/TASK.md` → Feature 6.
- **Decision & justification:** The student chose a separate API module because it will improve testability and effect readability, and separate network logic from UI.
- **Concepts explained:** Open-Meteo search involves geocoding before the weather forecast request; the `useEffect` remains responsible for starting and cleaning up the search operation.
- **TODO:** Agree on the testing strategy before adding API and UI tests.

## 2026-12-11 - Choosing the search testing strategy

- **Did:** Selected behavior-oriented integration tests for the search flow.
- **Options considered:** Test API helpers separately plus UI behavior with RTL, or test the user flow through RTL while mocking the network boundary. Criteria: user-visible behavior versus implementation detail, isolation of failures, and ensuring tests never make real requests. Reading: `docs/README.md` → Vitest / RTL; `docs/TASK.md` → Feature 8.
- **Decision & justification:** The student chose RTL integration because official recommendations favor testing the way a user interacts rather than testing technical details in isolation.
- **Concepts explained:** Network calls in tests must be intercepted; the test should assert visible loading, result, and error behavior.
- **TODO:** Decide how selected units relate to the stored `weather.tempC` shape before implementing the API mapping.

## 2026-12-11 - Choosing temperature normalization

- **Did:** Resolved how metric/imperial search interacts with the required Celsius weather field.
- **Options considered:** Always request Celsius and format for display, or request the selected API unit and normalize the response to Celsius before storing it. Criteria: fixed `SavedLocation` shape, data accuracy, and separation of storage from display. Reading: `docs/TASK.md` → Features 2 and 4.
- **Decision & justification:** The student chose always requesting Celsius to preserve the required `SavedLocation` shape.
- **Concepts explained:** Persisting a canonical Celsius value allows each location to retain its units preference while keeping the stored weather schema consistent.
- **TODO:** Decide how the UI handles multiple geocoding matches before implementing the search flow.

## 2026-12-11 - Choosing geocoding match behavior

- **Did:** Decided how the search flow handles multiple geocoding matches for a city.
- **Options considered:** Automatically use the first match, or show a list for the user to select. Criteria: predictable result, user experience, and UI/state complexity. Reading: `docs/TASK.md` → Features 2–3 and the Open-Meteo reference.
- **Decision & justification:** The student chose the first match because the task does not specify disambiguation and this is the simpler option.
- **Concepts explained:** Geocoding resolves a city name to coordinates before requesting its weather.
- **TODO:** Implement the API module for first-match geocoding and a Celsius forecast; cover its behavior through the planned mocked- network RTL test.

## 2026-12-11 - Adding the Open-Meteo API module

- **Did:** Added `searchWeather` to geocode the first city match, fetch the current Celsius forecast, and return a typed result. API payloads are checked before use and service failures produce readable errors.
- **Options considered:** Keep the fetches in the effect or call a dedicated API module; the module was selected for testability and separation from UI. The selected test strategy is mocked-network RTL integration.
- **Decision & justification:** Implemented the student's recorded choices: Open-Meteo, first geocoding match, Celsius storage, and API module.
- **Concepts explained:** `fetch` JSON is treated as `unknown` until the fields used by the app are checked; the API module does not own React state or effects.
- **TODO:** Connect `searchWeather` to the App search state/effect and verify loading, success, and error through RTL with mocked requests.

## 2026-12-12 - Splitting city lookup and weather requests

- **Did:** Chose a two-function API contract and clarified that both requests belong to one submitted search.
- **Options considered:** A combined `searchWeather(city)` function, or separate `findCity(name)` and `getWeather(latitude, longitude)` functions, with `App` coordinating them. Criteria: orchestration ownership, reuse, and testing the user flow. Reading: `docs/TASK.md` → Features 3 and 6; `docs/hooks.md` → Basic Hooks → `useEffect`.
- **Decision & justification:** The student chose separate functions and a single submit; they envision the effect coordinating city lookup and weather retrieval after the form is submitted.
- **Concepts explained:** Splitting the API functions does not require adding a separate city-selection step to the UI.
- **TODO:** Update the API module to export separate functions and connect them from the search effect.

## 2026-12-12 - Implementing the split weather API

- **Did:** Exported `findCity(name)` and `getWeather(latitude, longitude)`; added the shared `City` type. The functions validate service payloads and report readable network, HTTP, and response errors.
- **Options considered:** Combined request helper versus separate geocoding and forecast functions; the selected API module keeps network functions separate from React orchestration.
- **Decision & justification:** Implemented the student's choice: one form submission will allow the effect to call the two functions in sequence.
- **Concepts explained:** Parsed JSON stays `unknown` until checked, keeping external response data out of the app's trusted types.
- **TODO:** Connect both functions to the search effect and verify loading, success, and error through mocked-network RTL tests.

## 2026-12-12 - Planning SearchBar behavior

- **Did:** Chose the form behavior for in-flight searches and the initial units selection.
- **Options considered:** Disable Search while loading or allow a newer search to supersede the current one; initialize the units selector to metric, imperial, or require an explicit choice. Criteria: avoiding repeat submission, first-use expectations, and extra interaction.
- **Decision & justification:** The student chose to disable Search during loading as more user-friendly, and to default to metric as more user-friendly to start with one value.
- **Concepts explained:** The form keeps its draft values locally and submits trimmed city plus selected units to `App`.
- **TODO:** Add the controlled SearchBar component; connect it to App and test the complete search flow later.

## 2026-12-12 - Adding the controlled SearchBar

- **Did:** Added a controlled city input and units selector that submit a trimmed city and selected units; Search is disabled when the input is blank or a request is loading.
- **Options considered:** Followed the selected form behavior: disable Search during loading and initialize units to metric.
- **Decision & justification:** Implemented the student's recorded choices.
- **Concepts explained:** The child owns editable form drafts and reports a valid submission through `onSearch`; the parent will own request status and results.
- **TODO:** Connect SearchBar to App's search effect and verify the loading/success/error flow using mocked-network RTL tests.

## 2026-12-12 - Replacing deprecated form event type

- **Did:** Changed the submit handler annotation from React `FormEvent` to `SubmitEvent`.
- **Options considered:** Keep the legacy generic event type or use React's dedicated submit event type, as recommended by the installed React declarations.
- **Decision & justification:** Used `SubmitEvent` because the project's React types explicitly deprecate `FormEvent` and identify `SubmitEvent` as the submit-specific alternative.
- **Concepts explained:** React distinguishes the event emitted by form submission from the legacy broad `FormEvent` type.
- **TODO:** Resolve the in-progress `App.tsx` type errors before running the full project checks.

## 2026-12-12 - Choosing weather condition presentation

- **Did:** Decided how `WeatherCard` will present Open-Meteo's weather code.
- **Options considered:** Show the numeric code, map it to a human-readable description, or omit it. Criteria: user comprehension and behavior for unknown codes. Reading: `docs/TASK.md` → Feature 3 and the Open-Meteo reference.
- **Decision & justification:** The student chose a human-readable description as a user-friendly approach.
- **Concepts explained:** API codes are data values; the UI translates them into presentation text and needs a fallback for codes it does not recognize.
- **TODO:** Create `WeatherCard` using the planned `result`, `isSaved`, and `onSave` props; then connect it in App.

## 2026-12-12 - Extracting weather display formatting

- **Did:** Chose the temperature display precision and where weather-code descriptions should live.
- **Options considered:** Round to whole degrees or show one decimal; keep the description mapping in `WeatherCard` or extract it to a helper. Criteria: readability, visible precision, reuse, and how to verify user-visible output. Reading: `docs/hooks.md` → Custom Hooks; `docs/TASK.md` → Feature 8.
- **Decision & justification:** The student chose whole-degree output, matching the proposed example, and a helper module for reuse.
- **Concepts explained:** Pure presentation helpers can keep a component focused on rendering while keeping the user-visible behavior testable through RTL.
- **TODO:** Extract `formatTemp` and the weather-code description lookup; update `WeatherCard` to use them.

## 2026-12-12 - Extracting weather display helpers

- **Did:** Added `formatTemp` and `getWeatherDescription` in `weatherFormat.ts`; `WeatherCard` now delegates both temperature formatting and weather-code lookup.
- **Options considered:** Keep mapping in the card or extract it; the student chose a helper module to support reuse. Whole-degree rounding follows the proposed formatter.
- **Decision & justification:** Implemented the student's choices for reuse and integer temperature display.
- **Concepts explained:** Pure formatting and lookup functions separate presentation transformations from JSX; the RTL integration test can assert what the user sees.
- **TODO:** Connect `WeatherCard` in `App.tsx` and ensure App imports/helpers are active; run the mocked-network integration tests.

## 2026-12-12 - Choosing a shared error formatter module

- **Did:** Chose where the shared `getErrorMessage` helper should live.
- **Options considered:** A generic `format.ts` module or the weather-specific `weatherFormat.ts`. Criteria: semantic grouping and possible reuse for errors outside the weather API. Reading: `docs/TASK.md` → Feature 3.
- **Decision & justification:** The student chose the general module because it groups similar shared helper functions.
- **Concepts explained:** A shared error formatter accepts `unknown` and surfaces an `Error.message` or a safe fallback.
- **TODO:** Add `getErrorMessage` to `format.ts` and enable its App import.

## 2026-12-12 - Adding the shared error formatter

- **Did:** Added `getErrorMessage(error: unknown)` to `format.ts` and enabled its import in `App.tsx`.
- **Options considered:** A generic formatter module or the weather-specific helper module; the generic module was selected.
- **Decision & justification:** Implemented the student's choice to group similar shared helper functions together.
- **Concepts explained:** Type-narrowing `unknown` with `instanceof Error` safely extracts a message while preserving a fallback for other thrown values.
- **TODO:** Keep `App.tsx` formatting clean and replace the status paragraph with an accessible status element; integration tests should cover the visible error message.

## 2026-12-12 - Designing the Error Boundary

- **Did:** Implemented a dashboard-wide Error Boundary with a generic fallback, Retry recovery, logging, and a test-trigger button. Added an RTL test for fallback and recovery.
- **Options considered:** Wrap the whole dashboard or only results/saved locations; offer Retry/reset or suggest reloading; show a generic message or the error text. Criteria: which UI remains available, whether rerender can recover, and how much detail to expose. Reading: `docs/README.md` → Error Boundary; `docs/TASK.md` → Feature 7.
- **Decision & justification:** The student chose a whole-dashboard boundary, Retry/reset, and a generic message to demonstrate the functionality; the task does not prescribe those exact design details.
- **Concepts explained:** Error Boundaries catch render errors in descendants, not event-handler errors; the test button must trigger a render error. The caught error is logged.
- **TODO:** No remaining Error Boundary test work; `pnpm lint` still reports the existing `App` max-lines warning.

## 2026-12-12 — Note

- **Did:** The decision log was edited directly by the student; removed entries were not restored.

## 2026-12-12 - Adding WeatherCard

- **Did:** Added `WeatherCard` with city name, temperature formatted for the selected units, a readable weather description, and a save/saved button.
- **Options considered:** Show the numeric weather code, map it to a human-readable description, or omit it; the selected display is implemented with a fallback for unknown codes.
- **Decision & justification:** Implemented the student's choice to present a human-readable condition as a user-friendly approach.
- **Concepts explained:** The stored value remains Celsius; imperial presentation converts it for display. Unknown condition codes do not break rendering.
- **TODO:** Connect the component in `App.tsx`; show saved locations and finish error handling.

## 2026-12-12 - Testing search and saved-location flows

- **Did:** Added RTL tests for loading and search success with selected units, a readable no-city error, and saving/refetching/removing a saved location. All network responses are mocked.
- **Options considered:** Followed the previously selected user-flow RTL approach with a mocked network boundary rather than asserting internal component details. Criteria: user-visible behavior and ensuring tests never make real requests. Reading: `docs/README.md` → Vitest / RTL; `docs/TASK.md` → Feature 8.
- **Decision & justification:** The student chose RTL integration because official recommendations favor testing the way a user interacts rather than testing technical details in isolation.
- **Concepts explained:** Accessible roles and labels let tests interact with the UI as a user would; deferred mocked responses make the loading state observable without timing assumptions.
- **TODO:** None for these flows. Coverage is 93% statements, 81.52% branches, 97.77% functions, and 92.75% lines; the `App` max-lines warning remains.

## 2026-12-12 - Choosing a JSX component boundary

- **Did:** Chose to extract JSX into a child component as the next step toward reducing `App` complexity.
- **Options considered:** Extract rendered JSX into a component, extract search state/effect into a custom hook, or first manually verify and deploy. Criteria: ownership of JSX versus state/effects, reuse/testability, and avoiding abstraction solely to silence lint. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks; `docs/TASK.md` → Technical Requirements.
- **Decision & justification:** The student chose JSX extraction as “самая очевидная оптимизация из предложенных”.
- **Concepts explained:** A child component can own presentation while receiving the data and callbacks it needs through props.
- **TODO:** Choose which portion of the dashboard JSX should become the child component.

## 2026-12-12 - Designing dashboard visual style

- **Did:** Added a cool-blue light theme and responsive wide dashboard layout using plain CSS; styled search, current weather, saved locations, and error states.
- **Options considered:** Cool-blue light, neutral light, or dark theme; centered card column, wide responsive dashboard, or uncarded sections. Criteria: contrast, hierarchy, density, and mobile behavior. Reading: `docs/TASK.md` → Feature 2 and Technical Requirements.
- **Decision & justification:** The student chose a light theme with a cool-blue accent and a wide responsive dashboard based on personal preference.
- **Concepts explained:** A responsive grid can place current weather and saved locations side by side on wider screens and stack them on smaller screens.
- **TODO:** Tests, build, and format pass. Oxlint reports max-lines warnings for `App` (101), `SearchBar` (53), and `SavedItem` (55); review component boundaries separately.
