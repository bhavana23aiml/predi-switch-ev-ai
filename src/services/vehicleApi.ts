export type AppMode = 'demo' | 'live';
export type Scenario = 'stable' | 'approaching' | 'offline';
export interface Telemetry {
  voltage: number; current: number; battery_percentage: number; temperature: number;
  solar_on: boolean; charging_on: boolean; active_battery: 'MAIN' | 'RESERVE'; power_watts: number;
}
export interface Snapshot extends Telemetry {
  timestamp: number;
  time_to_reserve_minutes: number; time_to_reserve_model_name: string;
  future_voltage_prediction: number | null; future_voltage_status: string; future_voltage_model_name: string;
  anomaly_condition: 'NORMAL' | 'ANOMALY CANDIDATE'; anomaly_score: number; anomaly_model_name: string;
  voltage_change: number; current_change: number; temperature_change: number; voltage_slope_per_min: number;
}
export interface VehicleStatus {
  mode: AppMode;
  hardware_connected: boolean;
  // Demo availability is not a hardware connection and is never sent to Blynk.
  simulation_connected?: boolean;
}
export interface VehicleResponse extends VehicleStatus {
  telemetry: Snapshot | null;
}
export interface RequestOptions {
  scenario: Scenario;
  sample?: boolean;
  signal?: AbortSignal;
}
export type PredictionOutput = Pick<Snapshot,
  'time_to_reserve_minutes' | 'time_to_reserve_model_name' |
  'future_voltage_prediction' | 'future_voltage_status' | 'future_voltage_model_name' |
  'anomaly_condition' | 'anomaly_score' | 'anomaly_model_name'>;
export type TelemetrySample = Omit<Snapshot, keyof PredictionOutput>;
// Frontend domain interface, not an assumed FastAPI JSON response schema.
export interface VehicleApi {
  mode: AppMode;
  getStatus(options: RequestOptions): Promise<VehicleStatus>;
  getTelemetry(options: RequestOptions): Promise<TelemetrySample | null>;
  getPredictions(options: RequestOptions): Promise<PredictionOutput | null>;
  refreshPredictions(options: RequestOptions): Promise<PredictionOutput | null>;
  getHistory(options: RequestOptions): Promise<Snapshot[]>;
}

let activeBattery: Telemetry['active_battery'] = 'MAIN';
let history: Snapshot[] = [];
let tick = 0;
let last: Snapshot | null = null;
let previousScenario: Scenario = 'stable';
let approachTick = 0;
const round = (n: number, places = 3) => Number(n.toFixed(places));
async function updateMockTelemetry(scenario: Scenario, options: { sample?: boolean; signal?: AbortSignal } = {}): Promise<Snapshot | null> {
  await new Promise(resolve => setTimeout(resolve, 320));
  if (options.signal?.aborted) throw new DOMException('Request cancelled', 'AbortError');
  if (scenario === 'offline' || options.sample === false) return last;
  if (scenario !== previousScenario) approachTick = 0;
  previousScenario = scenario;
  tick++;
  if (scenario === 'approaching') approachTick++;
  const voltage = round(scenario === 'stable' ? 12.28 + Math.sin(tick / 14) * 0.06 : Math.max(11.8, 11.97 - (approachTick - 1) * 0.006), 2);
  const current = round(0.122 + Math.sin(tick / 10) * 0.008);
  const temperature = round(27.25 + Math.sin(tick / 19) * 0.35, 2);
  const runtime = scenario === 'stable' ? round(18.4 + Math.sin(tick / 14) * 1.2, 2) : round(Math.max(0, 1.72 - (approachTick - 1) * 0.061), 2);
  const dt = last ? Math.max((Date.now() - last.timestamp) / 60000, 0.01) : 1;
  const voltage_change = last ? round(voltage - last.voltage) : 0;
  if (activeBattery === 'MAIN' && voltage <= 11.8) activeBattery = 'RESERVE';
  else if (activeBattery === 'RESERVE' && voltage >= 12) activeBattery = 'MAIN';
  const next: Snapshot = {
    voltage, current, temperature, battery_percentage: scenario === 'stable' ? Math.round(80 + Math.sin(tick / 24)) : Math.max(60, 76 - Math.floor(approachTick / 4)),
    solar_on: false, charging_on: false, active_battery: activeBattery, power_watts: round(voltage * current, 2), timestamp: Date.now(),
    time_to_reserve_minutes: runtime, time_to_reserve_model_name: 'Random Forest',
    future_voltage_prediction: runtime >= 5 ? round(voltage - 0.12, 2) : null,
    future_voltage_status: runtime >= 5 ? 'AVAILABLE' : 'NOT APPLICABLE', future_voltage_model_name: 'Linear Regression',
    anomaly_condition: 'NORMAL', anomaly_score: round(0.12 + Math.sin(tick / 20) * 0.01), anomaly_model_name: 'Isolation Forest',
    voltage_change, current_change: last ? round(current - last.current) : 0,
    temperature_change: last ? round(temperature - last.temperature) : 0, voltage_slope_per_min: round(voltage_change / dt),
  };
  last = next;
  history = [...history, next].slice(-120);
  return next;
}
function predictionsFrom(snapshot: Snapshot): PredictionOutput {
  const { time_to_reserve_minutes, time_to_reserve_model_name, future_voltage_prediction,
    future_voltage_status, future_voltage_model_name, anomaly_condition, anomaly_score, anomaly_model_name } = snapshot;
  return { time_to_reserve_minutes, time_to_reserve_model_name, future_voltage_prediction,
    future_voltage_status, future_voltage_model_name, anomaly_condition, anomaly_score, anomaly_model_name };
}
function checkSignal(options: RequestOptions) {
  if (options.signal?.aborted) throw new DOMException('Request cancelled', 'AbortError');
}

// These operations remain local. Future REST mapping is documented below; no URLs are called.
export const vehicleApi: VehicleApi = {
  mode: 'demo',
  // Future GET /api/status
  async getStatus(options) {
    checkSignal(options);
    return { mode: 'demo', hardware_connected: false, simulation_connected: options.scenario !== 'offline' };
  },
  // Future GET /api/telemetry
  async getTelemetry(options) {
    const snapshot = await updateMockTelemetry(options.scenario, options);
    if (!snapshot) return null;
    const { voltage, current, battery_percentage, temperature, solar_on, charging_on,
      active_battery, power_watts, timestamp, voltage_change, current_change,
      temperature_change, voltage_slope_per_min } = snapshot;
    return { voltage, current, battery_percentage, temperature, solar_on, charging_on,
      active_battery, power_watts, timestamp, voltage_change, current_change,
      temperature_change, voltage_slope_per_min };
  },
  // Future GET /api/predictions
  async getPredictions(options) {
    checkSignal(options);
    return options.scenario === 'offline' || !last ? null : predictionsFrom(last);
  },
  // Future POST /api/predictions/refresh
  async refreshPredictions(options) {
    const snapshot = await updateMockTelemetry(options.scenario, { ...options, sample: true });
    return options.scenario === 'offline' || !snapshot ? null : predictionsFrom(snapshot);
  },
  // Future GET /api/history
  async getHistory(options) {
    checkSignal(options);
    return history.map(sample => ({ ...sample }));
  },
};

// UI-facing composition stays stable when a real adapter replaces the mock operations above.
export async function getVehicleSnapshot(scenario: Scenario, options: { sample?: boolean; signal?: AbortSignal; refresh?: boolean } = {}): Promise<VehicleResponse> {
  const request = { ...options, scenario };
  const status = await vehicleApi.getStatus(request);
  if (options.refresh) await vehicleApi.refreshPredictions(request);
  const telemetry = await vehicleApi.getTelemetry({ ...request, sample: options.refresh ? false : options.sample });
  const predictions = await vehicleApi.getPredictions(request);
  return { ...status, telemetry: telemetry && predictions ? { ...telemetry, ...predictions } : null };
}

export const modelPerformance = {
  runtime: [['Macro Session MAE', '1.6209 min'], ['Macro Session RMSE', '1.9652 min'], ['OOF MAE', '2.4129 min'], ['OOF RMSE', '3.5914 min'], ['OOF R²', '0.2500'], ['Usable samples', '271'], ['Sessions', '8'], ['Selected features', '10']],
  voltage: [['ML Macro Session MAE', '0.09658 V'], ['ML OOF MAE', '0.09322 V'], ['ML OOF RMSE', '0.10341 V'], ['ML OOF R²', '-0.69221'], ['Forecast horizon', '5 min'], ['Samples', '95'], ['Sessions', '5']],
  persistence: [['Persistence Macro Session MAE', '0.11194 V'], ['Persistence OOF MAE', '0.06220 V']],
  anomaly: [['Training rows', '252'], ['Independent sessions', '8'], ['Contiguous MAIN segments', '25'], ['Normal predictions', '232'], ['Anomaly candidates', '20'], ['Candidate rate', '7.94%']],
};
export const runtimeFeatures = ['voltage', 'current', 'temperature', 'solar_on', 'power_watts', 'voltage_slope_per_min', 'discharge_rate', 'current_avg_3', 'voltage_avg_3', 'temperature_avg_3'] as const;
export const featureImportance: [string, number][] = [['voltage_avg_3',64.47],['temperature_avg_3',25.22],['current_avg_3',2.63],['voltage',2.62],['temperature',1.43],['voltage_slope_per_min',1.16],['discharge_rate',1.03],['power_watts',0.71],['current',0.66],['solar_on',0.08]];
