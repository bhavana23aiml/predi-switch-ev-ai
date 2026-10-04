import { test, expect } from '@playwright/test';
import { vehicleApi, getVehicleSnapshot } from '../src/services/vehicleApi';

test('Prepared API operations remain local demo data with no hardware connection', async () => {
  const stable = { scenario: 'stable' as const };
  expect(vehicleApi.mode).toBe('demo');
  expect(await vehicleApi.getStatus(stable)).toEqual({
    mode: 'demo', hardware_connected: false, simulation_connected: true,
  });
  const telemetry = await vehicleApi.getTelemetry(stable);
  expect(telemetry?.voltage).toBeGreaterThan(12.1);
  expect(telemetry?.active_battery).toBe('MAIN');
  const predictions = await vehicleApi.getPredictions(stable);
  expect(predictions?.time_to_reserve_model_name).toBe('Random Forest');
  expect(predictions?.anomaly_condition).toBe('NORMAL');
  expect((await vehicleApi.getHistory(stable)).at(-1)?.timestamp).toBe(telemetry?.timestamp);

  const refreshed = await vehicleApi.refreshPredictions({ scenario: 'approaching' });
  expect(refreshed?.time_to_reserve_minutes).toBeLessThan(5);
  expect(refreshed?.future_voltage_prediction).toBeNull();
  const cached = await vehicleApi.getTelemetry({ scenario: 'approaching', sample: false });
  const beforeOffline = await vehicleApi.getHistory(stable);
  const offline = { scenario: 'offline' as const };
  expect(await vehicleApi.getStatus(offline)).toEqual({
    mode: 'demo', hardware_connected: false, simulation_connected: false,
  });
  expect(await vehicleApi.getTelemetry(offline)).toEqual(cached);
  expect(await vehicleApi.getPredictions(offline)).toBeNull();
  expect(await vehicleApi.refreshPredictions(offline)).toBeNull();
  expect(await vehicleApi.getHistory(offline)).toEqual(beforeOffline);

  const result = await getVehicleSnapshot('stable');
  expect(result.mode).toBe('demo');
  expect(result.hardware_connected).toBe(false);
  expect(result.simulation_connected).toBe(true);
  expect(result.telemetry?.active_battery).toBe('MAIN');
});
