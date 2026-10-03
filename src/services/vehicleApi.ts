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
export interface VehicleResponse {
  hardware_connected: boolean;
  telemetry: Snapshot | null;
}
let activeBattery: Telemetry['active_battery'] = 'MAIN';
let tick = 0;
let last: Snapshot | null = null;
let previousScenario: Scenario = 'stable';
let approachTick = 0;
const round = (n: number, places = 3) => Number(n.toFixed(places));
// Mock-only boundary: replace these functions with REST requests when the backend is ready.
export async function getVehicleSnapshot(scenario: Scenario, options: { sample?: boolean; signal?: AbortSignal } = {}): Promise<VehicleResponse> {
  await new Promise(resolve => setTimeout(resolve, 320));
  if (options.signal?.aborted) throw new DOMException('Request cancelled', 'AbortError');
  const hardware_connected = scenario !== 'offline';
  // Stored Blynk values can exist while hardware is disconnected.
  if (!hardware_connected || options.sample === false) return { hardware_connected, telemetry: last };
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
  return { hardware_connected, telemetry: next };
}
export const modelPerformance = {
  runtime: [['Macro Session MAE', '1.6204 min'], ['Macro Session RMSE', '1.9648 min'], ['Overall OOF MAE', '2.4129 min'], ['Overall OOF RMSE', '3.5914 min'], ['Overall OOF R²', '0.2501'], ['Training samples', '271'], ['Sessions', '8'], ['Selected features', '10']],
  voltage: [['Macro Session MAE', '0.09658 V'], ['Macro Session RMSE', '0.10563 V'], ['Overall OOF MAE', '0.09322 V'], ['Overall OOF RMSE', '0.10341 V'], ['Overall OOF R²', '-0.69221'], ['Forecast horizon', '5 min'], ['Samples', '95'], ['Sessions', '5']],
  anomaly: [['Training rows', '252'], ['Independent sessions', '8'], ['Normal predictions', '232'], ['Anomaly candidates', '20'], ['Candidate rate', '7.94%']],
};
export const featureImportance: [string, number][] = [['voltage_avg_3',64.47],['temperature_avg_3',25.22],['current_avg_3',2.63],['voltage',2.62],['temperature',1.43],['voltage_slope_per_min',1.16],['discharge_rate',1.03],['power_watts',0.71],['current',0.66],['solar_on',0.08]];
