import { expect, test, type Page } from '@playwright/test'

function forecastFixture() {
  const start = new Date()
  start.setUTCMinutes(0, 0, 0)
  const times = Array.from({ length: 48 }, (_, index) => {
    const hour = new Date(start)
    hour.setUTCHours(hour.getUTCHours() + index)
    return hour.toISOString().slice(0, 16)
  })
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date()
    date.setUTCDate(date.getUTCDate() + index)
    return date.toISOString().slice(0, 10)
  })

  return {
    timezone: 'UTC',
    current: {
      time: times[0], temperature_2m: 22, apparent_temperature: 21, relative_humidity_2m: 55,
      is_day: 1, precipitation: 0, rain: 0, showers: 0, snowfall: 0, weather_code: 0,
      cloud_cover: 5, pressure_msl: 1013, visibility: 10000, wind_speed_10m: 8,
      wind_direction_10m: 180, wind_gusts_10m: 12,
    },
    hourly: {
      time: times, temperature_2m: times.map((_, i) => 22 + Math.sin(i / 4) * 4),
      apparent_temperature: times.map(() => 21), precipitation_probability: times.map(() => 10),
      precipitation: times.map(() => 0), relative_humidity_2m: times.map(() => 55),
      wind_speed_10m: times.map(() => 8), weather_code: times.map(() => 0), is_day: times.map(() => 1),
    },
    daily: {
      time: days, weather_code: days.map(() => 0), temperature_2m_max: days.map(() => 26),
      temperature_2m_min: days.map(() => 16), sunrise: days.map((date) => `${date}T06:00`),
      sunset: days.map((date) => `${date}T18:00`), uv_index_max: days.map(() => 4),
      precipitation_probability_max: days.map(() => 10), precipitation_sum: days.map(() => 0),
      wind_speed_10m_max: days.map(() => 14),
    },
  }
}

async function stubWeather(page: Page) {
  await page.route('https://api.open-meteo.com/v1/forecast**', (route) => route.fulfill({ json: forecastFixture() }))
  await page.route('https://air-quality-api.open-meteo.com/v1/air-quality**', (route) => route.fulfill({ json: {
    timezone: 'UTC',
    current: { time: new Date().toISOString().slice(0, 16), us_aqi: 24, pm2_5: 4.2, pm10: 8.1, carbon_monoxide: 180, nitrogen_dioxide: 4, ozone: 60, sulphur_dioxide: 1 },
    hourly: { time: [], us_aqi: [], pm2_5: [], pm10: [] },
  } }))
}

test('dashboard renders forecast and AQI from provider responses', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await stubWeather(page)
  await page.route('https://geocoding-api.open-meteo.com/v1/search**', (route) => route.fulfill({ json: { results: [
    { id: 123, name: 'London', admin1: 'Greater London', country: 'United Kingdom', country_code: 'GB', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  ] } }))
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Good day, plan with confidence.' })).toBeVisible()
  await expect(page.getByText('Islamabad', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('region', { name: 'Current weather' }).getByText('22°C')).toBeVisible()
  await expect(page.getByText('Good', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: '10-day outlook' })).toBeVisible()

  await page.screenshot({ path: 'docs/screenshots/skypulse-desktop.png', fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: 'docs/screenshots/skypulse-mobile.png', fullPage: true })

  await page.getByRole('combobox', { name: 'Search for a city' }).fill('London')
  const londonOption = page.getByRole('option', { name: /London, Greater London/ })
  await londonOption.getByRole('button').click()
  await expect(page.getByRole('region', { name: 'Current weather' }).getByText('London')).toBeVisible()
  await page.getByRole('button', { name: 'Save location' }).click()
  await expect(page.getByLabel('Saved locations')).toContainText('London')
  expect(pageErrors).toEqual([])
})

test('settings and direct client-side routes are available', async ({ page }) => {
  await stubWeather(page)
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Make SkyPulse yours.' })).toBeVisible()
  const temperature = page.getByRole('combobox', { name: /Temperature Change units/ })
  await expect(temperature).toBeVisible()
  await temperature.selectOption('fahrenheit')
  await expect(temperature).toHaveValue('fahrenheit')

  await page.goto('/compare')
  await expect(page.getByRole('heading', { name: 'Same forecast, different places.' })).toBeVisible()
})
