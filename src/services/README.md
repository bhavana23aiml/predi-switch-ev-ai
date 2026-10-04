# PrediSwitch frontend data boundary

The application currently uses only the local mock adapter in `vehicleApi.ts`. It performs no REST or Blynk requests and has no backend URL or live-mode selector.

## Prepared operations

| Frontend operation | Future FastAPI operation supplied by the project |
| --- | --- |
| `vehicleApi.getStatus(options)` | `GET /api/status` |
| `vehicleApi.getTelemetry(options)` | `GET /api/telemetry` |
| `vehicleApi.getPredictions(options)` | `GET /api/predictions` |
| `vehicleApi.refreshPredictions(options)` | `POST /api/predictions/refresh` |
| `vehicleApi.getHistory(options)` | `GET /api/history` |

These are frontend domain types, **not an invented backend JSON contract**. No endpoint handlers or HTTP calls are implemented. Once the existing Python project exposes its FastAPI routes, the adapter can map confirmed responses to these types. The existing provider composes those operations for the UI; pages do not access Blynk or fetch endpoints directly.

## Mode and connectivity

- `mode: "demo" | "live"` identifies the data source. The adapter is currently fixed to `"demo"`.
- `hardware_connected: boolean` represents actual ESP32/Blynk connectivity. In this demo it is always `false`: there is no hardware connection.
- `simulation_connected` is a **local demo-only** flag used to preserve Stable Driving, Reserve Transfer Approaching, and simulated Hardware Offline behavior. It is not a proposed FastAPI field and must never be presented as real hardware connectivity.
- In future live mode, availability must depend only on the backend's `hardware_connected`, not cached values or scenario controls.
- A simulated offline scenario freezes the last accepted sample and disables mock inference; its labels explicitly say simulated.
- History is in-memory only, limited to 120 samples. Frontend timestamps currently use epoch milliseconds; the REST adapter will normalize the real backend's confirmed timestamp format.

## Security and integration boundary

Blynk retrieval, hardware connectivity checks, feature engineering, and trained model inference remain in the existing Python repository. Do not place Blynk tokens, Wi-Fi credentials, API secrets, or model files in React. Do not call Blynk directly from the browser.

Before implementing a REST adapter, confirm the API origin, actual response schemas, timestamp and prediction-unavailable semantics, and CORS/access requirements. Do not assume authentication or introduce private credentials into Vite environment variables. Replacing the adapter does not require a dashboard redesign.
