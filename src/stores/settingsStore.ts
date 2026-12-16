import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { AlertPreferences, PrecipitationUnit, TemperatureUnit, ThemePreference, TimeFormat, WindSpeedUnit } from '../types/weather'

interface SettingsState {
  theme: ThemePreference
  temperatureUnit: TemperatureUnit
  windSpeedUnit: WindSpeedUnit
  precipitationUnit: PrecipitationUnit
  timeFormat: TimeFormat
  alerts: AlertPreferences
  setTheme: (theme: ThemePreference) => void
  setTemperatureUnit: (unit: TemperatureUnit) => void
  setWindSpeedUnit: (unit: WindSpeedUnit) => void
  setPrecipitationUnit: (unit: PrecipitationUnit) => void
  setTimeFormat: (format: TimeFormat) => void
  updateAlerts: (alerts: Partial<AlertPreferences>) => void
}

export const useSettingsStore = create<SettingsState>()(persist((set) => ({
  theme: 'system',
  temperatureUnit: 'celsius',
  windSpeedUnit: 'kmh',
  precipitationUnit: 'mm',
  timeFormat: '12h',
  alerts: {
    rainProbability: null,
    highTemperature: null,
    lowTemperature: null,
    windSpeed: null,
    usAqi: null,
    browserNotifications: false,
  },
  setTheme: (theme) => set({ theme }),
  setTemperatureUnit: (temperatureUnit) => set({ temperatureUnit }),
  setWindSpeedUnit: (windSpeedUnit) => set({ windSpeedUnit }),
  setPrecipitationUnit: (precipitationUnit) => set({ precipitationUnit }),
  setTimeFormat: (timeFormat) => set({ timeFormat }),
  updateAlerts: (alerts) => set((state) => ({ alerts: { ...state.alerts, ...alerts } })),
}), {
  name: 'skypulse-settings-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({
    theme: state.theme,
    temperatureUnit: state.temperatureUnit,
    windSpeedUnit: state.windSpeedUnit,
    precipitationUnit: state.precipitationUnit,
    timeFormat: state.timeFormat,
    alerts: state.alerts,
  }),
}))
