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
- **Decision & justification:** The student chose JSX extraction as “the most straightforward optimization among those discussed”.
- **Concepts explained:** A child component can own presentation while receiving the data and callbacks it needs through props.
- **TODO:** Choose which portion of the dashboard JSX should become the child component.

## 2026-12-12 - Designing dashboard visual style

- **Did:** Added a cool-blue light theme and responsive wide dashboard layout using plain CSS; styled search, current weather, saved locations, and error states.
- **Options considered:** Cool-blue light, neutral light, or dark theme; centered card column, wide responsive dashboard, or uncarded sections. Criteria: contrast, hierarchy, density, and mobile behavior. Reading: `docs/TASK.md` → Feature 2 and Technical Requirements.
- **Decision & justification:** The student chose a light theme with a cool-blue accent and a wide responsive dashboard based on personal preference.
- **Concepts explained:** A responsive grid can place current weather and saved locations side by side on wider screens and stack them on smaller screens.
- **TODO:** Tests, build, and format pass. Oxlint reports max-lines warnings for `App` (101), `SearchBar` (53), and `SavedItem` (55); review component boundaries separately.

## 2026-12-12 - Extracting saved-location refresh effect

- **Did:** Extracted each saved item's refetch effect into `useSavedLocationRefresh`; request state transitions and stale-response cleanup are unchanged. Existing refetch RTL coverage passes.
- **Options considered:** Move the full effect to a custom hook, keep the effect in the component but extract the async function, or keep the logic inline. Criteria: readability, lifecycle ownership, reuse/testing, and reducing component length. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks.
- **Decision & justification:** The student chose a custom hook to meet the line-count constraint and because the effect forms a cohesive functional unit.
- **Concepts explained:** A custom hook can encapsulate an effect and its cleanup while remaining attached to the calling component's lifecycle.
- **TODO:** None for this refactor. Coverage is 93.15% statements, 82.29% branches, 97.87% functions, and 92.9% lines. The `SavedItem` line-count warning is resolved; warnings remain in `App` and `SearchBar`.

## 2026-12-12 - Extracting the controlled units selector

- **Did:** Added a controlled `UnitsSelect` child while keeping form state in `SearchBar`. All existing tests and coverage thresholds pass.
- **Options considered:** A controlled child receiving value/change callback, a child owning units state, or keeping the selector inline. Criteria: form-state ownership, prop/handler complexity, readability, and reuse. Reading: `docs/TASK.md` → Features 2 and 8; Technical Requirements → UI decomposition.
- **Decision & justification:** The student chose the controlled child because the parent should own and use all form data.
- **Concepts explained:** A controlled child renders the value supplied by its parent and reports validated changes through a callback.
- **TODO:** None for this extraction. `SearchBar` and `SavedItem` no longer produce max-lines warnings; the existing warning in `App` remains.

## 2026-12-12 - Extracting the controlled city input

- **Did:** Added a controlled `CitySearchInput` child while keeping the city draft and form submission in `SearchBar`. Tests, build, format, and coverage checks pass.
- **Options considered:** A controlled child with parent-owned state, a child that owns its own state, or keeping the input inline. Criteria: symmetry with `UnitsSelect`, form-state ownership, prop count, and whether the parent becomes clearer. Reading: `docs/TASK.md` → Features 2 and 8, Technical Requirements → UI decomposition; `docs/hooks.md` → Basic Hooks (`useState`).
- **Decision & justification:** The student chose a controlled child for symmetry with the units selector.
- **Concepts explained:** The parent can own both form values while controlled input components receive values and report edits through callbacks.
- **TODO:** None for this extraction. Only the existing `App` max-lines warning remains.

## 2026-12-12 - Extracting SavedItem component

- **Did:** Moved the individual saved-location item into `SavedItem.tsx`; `SavedLocations.tsx` now handles the empty state and list mapping. All tests, build, format, and coverage checks pass.
- **Options considered:** Move it into `SavedItem.tsx`, keep it colocated because only the list uses it, or split its contents without changing files. Criteria: file/component size, coupling, testability, and navigation overhead. Reading: `docs/TASK.md` → Feature 4 and Technical Requirements → UI decomposition.
- **Decision & justification:** The student chose a separate file to improve readability and reduce component/file size.
- **Concepts explained:** `SavedLocations` can remain responsible for empty/list rendering while `SavedItem` owns one location's display and actions.
- **TODO:** None for this extraction. Coverage remains above the task thresholds; only the existing `App` max-lines warning remains.

## 2026-12-12 - Extracting the search panel

- **Did:** Moved the complete search section, heading, and `SearchBar` into `SearchPanel`. All 14 tests, build, format, and coverage checks pass.
- **Options considered:** Extract the complete panel, extract only its wrapper/heading, or leave the compact section inline. Criteria: section cohesion, prop count, `App` readability, and avoiding a wrapper without responsibility. Reading: `docs/TASK.md` → Feature 2 and Technical Requirements → UI decomposition.
- **Decision & justification:** The student chose the complete panel because it is a separate section with isolated logic.
- **Concepts explained:** `SearchPanel` can own section presentation while receiving the loading state and search callback from `App`.
- **TODO:** None for this extraction. Coverage is 93.28% statements; the `App` max-lines warning remains (95 lines).

## 2026-12-12 - Moving the saved-locations panel

- **Did:** Moved the saved panel wrapper and heading into `SavedLocations`, which now owns the full section, empty state, and list. All tests, build, format, and coverage checks pass.
- **Options considered:** Expand `SavedLocations` to include section/header/list, add a separate `SavedLocationsPanel` wrapper, or leave the composition in `App`. Criteria: section cohesion, reuse of the list independently, component count, and reducing `App` responsibility. Reading: `docs/TASK.md` → Feature 4 and Technical Requirements → UI decomposition.
- **Decision & justification:** The student chose section-based UI decomposition.
- **Concepts explained:** A feature section component can own its semantic wrapper, heading, empty state, and list while receiving collection data and actions as props.
- **TODO:** None for this extraction. Coverage is 93.19% statements; the `App` max-lines warning remains (89 lines).

## 2026-12-12 - Making the weather result section self-contained

- **Did:** Moved the `.current-panel` wrapper into `WeatherResultSection`; it now returns nothing while status is idle. Existing search behavior remains covered and all checks pass.
- **Options considered:** Move wrapper and idle condition together, move only the wrapper while leaving the condition in `App`, or keep the current content-only component. Criteria: section ownership, conditional visibility, layout responsibility, and remaining `App` complexity. Reading: `docs/TASK.md` → Features 2–3 and Technical Requirements → UI decomposition.
- **Decision & justification:** The student chose the whole wrapper and idle condition so the section is self-contained.
- **Concepts explained:** A component can encapsulate both whether a section is rendered and its semantic/layout wrapper.
- **TODO:** None for this extraction. Coverage is 93.28% statements; the `App` max-lines warning remains (85 lines).

## 2026-12-12 - Extracting dashboard header and footer

- **Did:** Extracted static header and footer markup into `DashboardHeader` and `DashboardFooter`. Existing tests, build, format, and coverage checks pass.
- **Options considered:** Extract `DashboardHeader` and `DashboardFooter` separately, use one `DashboardLayout` wrapper, or keep the small static markup in `App`. Criteria: readability, presentation responsibility/reuse, added files and props, and simplification of `App`. Reading: `docs/TASK.md` → Technical Requirements → UI decomposition.
- **Decision & justification:** The student chose separate presentation-only components for readability, consistency, and to keep `App` focused.
- **Concepts explained:** Presentational components can own static UI markup without owning application state or behavior.
- **TODO:** None for this extraction. Coverage is 93.37% statements; the `App` max-lines warning remains (77 lines).

## 2026-12-12 - Naming the saved locations panel

- **Did:** Renamed the component and file to `SavedLocationsPanel`, and updated its App usage. Tests, build, and format pass.
- **Options considered:** Rename file and component together, rename only the exported symbol, or retain the existing name. Criteria: consistency with `SearchPanel`, naming precision, and matching file/export names.
- **Decision & justification:** The student confirmed `SavedLocationsPanel` for consistency.
- **Concepts explained:** Component names can communicate that they own a complete UI section, not only its data list.
- **TODO:** None for this rename. The existing `App` max-lines warning remains (77 lines).

## 2026-12-12 - Extracting the weather search effect

- **Did:** Extracted the search-fetch effect and its status/result/error state into `useWeatherSearch`; `App` retains the submitted request and saved-location persistence effect. Tests, build, format, and coverage pass; lint is clean.
- **Options considered:** Pass `request` into a hook that returns `status/result/error`, let the hook own the request and expose a `search` action, or keep the effect in `App`. Criteria: submitted-request ownership, hook API clarity, and isolated fetch-lifecycle testing. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks.
- **Decision & justification:** The student chose a hook that accepts `request` and returns `status/result/error` because “the logic seems more transparent”.
- **Concepts explained:** The custom hook groups fetch state, effect execution, and stale-response cleanup while `App` retains the submitted request; persistence is a separate effect and remains in `App`.
- **TODO:** None for this extraction. Coverage is 93.46% statements; both Effects left in `App`/other hooks retain their existing behavior.

## 2026-12-12 - Handling localStorage write failures

- **Did:** Chose a callback-based mechanism for reporting `localStorage` write failures rather than silently swallowing them.
- **Options considered:** Return an error value from `useLocalStorage` for the caller to render, or pass an error callback so the caller owns reporting. Criteria: hook API flexibility, UI coupling, and explicit handling. Reading: `docs/TASK.md` → Features 3 and 5; `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** The student chose a callback because it is “a more flexible solution”.
- **Concepts explained:** Removing a comment does not change the `catch`; the write error must be routed somewhere observable.
- **TODO:** Implement callback reporting for storage access failures and display the chosen inline message.

## 2026-12-12 - Choosing localStorage error feedback

- **Did:** Chose to surface a failed persistence write as an inline message in the dashboard.
- **Options considered:** Show an inline message, log only to the console, or both. Criteria: user awareness, diagnostic value, and keeping the console clean.
- **Decision & justification:** The student chose inline feedback, citing the requirement for a clear human-readable failure message and a clean console.
- **Concepts explained:** The callback lets the custom hook report storage failure while `App` owns its user-facing presentation.
- **TODO:** Implement the inline message and its recovery behavior.

## 2026-12-12 - Clearing localStorage error feedback

- **Did:** Chose to clear the storage error message after a later successful write rather than requiring manual dismissal.
- **Options considered:** Keep the message until manually dismissed, or clear it automatically after persistence succeeds. Criteria: preserving useful feedback versus adding recovery UI/state complexity.
- **Decision & justification:** The student chose automatic clearing because the issue is unlikely and extra handling logic should be avoided.
- **Concepts explained:** A successful write can notify the same callback that the previous persistence error is resolved.
- **TODO:** Implement the callback and inline error display; retain the selected invalid-JSON fallback.

## 2026-12-12 - Letting localStorage write failures propagate

- **Did:** Decided to remove the write-side `try/catch` and allow persistence errors to propagate.
- **Options considered:** Keep the catch and fallback, remove the catch and accept an uncaught effect error, or move the Error Boundary above `App`. Criteria: hook simplicity, failure visibility, and recovery. Reading: `docs/TASK.md` → Features 5 and 7; `docs/README.md` → Error Boundary.
- **Decision & justification:** The student chose to let the write failure propagate because it is unlikely and handling it would complicate the hook.
- **Concepts explained:** The current Error Boundary is rendered inside `App`, so it is not an ancestor capable of catching an error from `App`'s effect.
- **TODO:** Remove only the write-side catch; keep the existing read/invalid-JSON fallback behavior and verify.

## 2026-12-12 - Applying localStorage write behavior

- **Did:** Removed the `try/catch` around `localStorage.setItem`; retained the read fallback and malformed-JSON behavior.
- **Options considered:** Followed the selected option and criteria recorded above.
- **Decision & justification:** Applied the student's choice to let rare write failures propagate rather than add handling to the hook.
- **Concepts explained:** A write failure from this effect is not caught by the Error Boundary nested inside `App`.
- **TODO:** Three hook tests, build, lint, and format checks pass.

## 2026-12-12 - Targeting component tests

- **Did:** Chose focused component tests only for behavior not already covered by the App-level tests.
- **Options considered:** Test only uncovered behavior, test every component in isolation, or select specific components. Criteria: unique user-visible behavior, avoiding duplicate coverage, and the remaining coverage gap. Reading: `docs/README.md` → Vitest / RTL; `docs/TASK.md` → Feature 8.
- **Decision & justification:** The student chose to focus on uncovered behavior because coverage is incomplete.
- **Concepts explained:** RTL component tests should exercise user-visible behavior rather than component implementation details.
- **TODO:** Confirm which uncovered component states to test.

## 2026-12-12 - Selecting component test cases

- **Did:** Selected SearchBar empty/whitespace and loading-disabled states, plus SavedItem loading/disabled-refetch and error-alert states.
- **Options considered:** Test the uncovered SearchBar states, the SavedItem refresh states, both sets, or other specified behavior. Criteria: user-visible behavior and avoiding duplication with existing App-level flows.
- **Decision & justification:** The student chose both sets to improve component coverage.
- **Concepts explained:** Network-dependent component tests must mock external requests; UI assertions should focus on accessible, visible states.
- **TODO:** Add focused RTL tests for the selected states.

## 2026-12-12 - Adding focused component tests

- **Did:** Added SearchBar tests for empty/whitespace input and loading-disabled behavior, and SavedItem tests for the refreshing state, disabled refetch, and visible error alert.
- **Options considered:** Followed the selected strategy of testing uncovered user-visible component behavior without duplicating App-level flows.
- **Decision & justification:** Implemented the student's selected test cases to improve component coverage.
- **Concepts explained:** SavedItem's network request is mocked; assertions target accessible text and button states rather than implementation details.
- **TODO:** All 18 tests pass; build, lint, and format checks pass.
