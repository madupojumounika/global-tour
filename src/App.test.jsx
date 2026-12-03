import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App.jsx';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = vi.fn();

  global.fetch = vi.fn((url) => {
    const u = String(url);
    if (u.includes('/api/health')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, backend: 'express', database: 'disconnected' })
      });
    }
    if (u.includes('/api/')) {
      return Promise.resolve({
        ok: false,
        status: 503,
        json: () => Promise.resolve({ error: 'MongoDB is not connected' })
      });
    }
    if (u.includes('frankfurter.app')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            rates: { EUR: 0.92, INR: 84, GBP: 0.79, JPY: 150, AUD: 1.54, CAD: 1.39 },
            date: '2026-12-03'
          })
      });
    }
    if (u.includes('open-meteo.com')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            current: { temperature_2m: 22, relative_humidity_2m: 55, weather_code: 1, wind_speed_10m: 10 },
            daily: { time: ['2026-12-03'], temperature_2m_max: [24], temperature_2m_min: [15], weather_code: [1] }
          })
      });
    }
    if (u.includes('nominatim.openstreetmap.org')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              place_id: 9991,
              name: 'Kyoto',
              display_name: 'Kyoto, Kyoto Prefecture, Japan',
              lat: '35.0116',
              lon: '135.7681',
              type: 'city',
              address: { country: 'Japan' }
            }
          ])
      });
    }
    if (u.includes('geosearch')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            query: {
              geosearch: [
                { pageid: 101, title: 'Fushimi Inari Taisha', dist: 3200, lat: 34.9671, lon: 135.7727 }
              ]
            }
          })
      });
    }
    if (u.includes('rest/v1/page/summary')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            title: 'Kyoto',
            extract: 'Kyoto is famous for classical Buddhist temples, gardens, and imperial palaces.'
          })
      });
    }
    if (u.includes('restcountries.com')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              name: { common: 'Japan', official: 'Japan' },
              capital: ['Tokyo'],
              region: 'Asia',
              population: 125000000,
              currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
              languages: { jpn: 'Japanese' },
              timezones: ['UTC+09:00']
            }
          ])
      });
    }
    return Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
  });
});

test('renders GlobalTour hero and curated packages', async () => {
  render(<App />);
  await screen.findByText(/Live FX Rates/i);
  expect(screen.getByText(/Explore Every Corner/i)).toBeInTheDocument();
  expect(screen.getByText('Grand Japan Cherry Blossom')).toBeInTheDocument();
  expect(screen.getByText('Kerala Backwater Serenity')).toBeInTheDocument();
});

test('filters packages by search query', async () => {
  render(<App />);
  await screen.findByText(/Live FX Rates/i);
  const searchInput = screen.getByPlaceholderText(/Filter packages/i);
  fireEvent.change(searchInput, { target: { value: 'Ladakh' } });

  expect(screen.getByText('Ladakh High Pass Trek')).toBeInTheDocument();
  expect(screen.queryByText('Grand Japan Cherry Blossom')).not.toBeInTheDocument();
});

test('redirects to full Login/Signup page before booking and resumes into reservation modal', async () => {
  render(<App />);
  await screen.findByText(/Live FX Rates/i);

  const reserveButtons = screen.getAllByRole('button', { name: /Reserve/i });
  fireEvent.click(reserveButtons[0]);

  expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
  expect(screen.getByText(/Sign in or create an account to reserve/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /^Create Account$/i }));
  fireEvent.change(screen.getByPlaceholderText('Mounika Sharma'), {
    target: { value: 'Mounika Traveler' }
  });
  fireEvent.change(screen.getByPlaceholderText('traveler@example.com'), {
    target: { value: 'mounika@example.com' }
  });
  fireEvent.change(screen.getByPlaceholderText('Minimum 6 characters'), {
    target: { value: 'secret123' }
  });
  fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
    target: { value: 'secret123' }
  });
  fireEvent.click(screen.getByRole('button', { name: /Create Traveler Account/i }));

  await waitFor(() => {
    expect(screen.getByText(/Trip Itinerary Reservation/i)).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));

  await waitFor(() => {
    expect(screen.getByText(/My Trips & Itineraries/i)).toBeInTheDocument();
  });
  expect(screen.getByText(/Lead: Mounika Traveler/i)).toBeInTheDocument();

  // Open dedicated Profile page from Navbar
  fireEvent.click(screen.getByRole('button', { name: /Mounika Traveler/i }));
  expect(screen.getByText(/Personal Preferences/i)).toBeInTheDocument();
  expect(screen.getByText(/Reserved Trips/i)).toBeInTheDocument();
});

test('searches custom destination in World Search, signs up on AuthPage, and saves custom trip', async () => {
  render(<App />);
  await screen.findByText(/Live FX Rates/i);

  fireEvent.click(screen.getAllByRole('button', { name: /World Search/i })[0]);
  expect(screen.getByText(/Search & Plan/i)).toBeInTheDocument();

  const worldInput = screen.getByPlaceholderText(/Search anywhere in the world/i);
  fireEvent.change(worldInput, { target: { value: 'Kyoto' } });
  fireEvent.click(screen.getByRole('button', { name: /Search Globe/i }));

  await screen.findByText('Fushimi Inari Taisha');

  fireEvent.click(screen.getByRole('button', { name: /Build & Reserve 5-Day Kyoto Trip/i }));

  expect(screen.getByText(/Sign in or create an account to reserve "Custom Kyoto Escape"/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /^Create Account$/i }));
  fireEvent.change(screen.getByPlaceholderText('Mounika Sharma'), {
    target: { value: 'Mounika Custom' }
  });
  fireEvent.change(screen.getByPlaceholderText('traveler@example.com'), {
    target: { value: 'custom@example.com' }
  });
  fireEvent.change(screen.getByPlaceholderText('Minimum 6 characters'), {
    target: { value: 'secret123' }
  });
  fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
    target: { value: 'secret123' }
  });
  fireEvent.click(screen.getByRole('button', { name: /Create Traveler Account/i }));

  await waitFor(() => {
    expect(screen.getByText(/Custom World Trip Reservation/i)).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));

  await waitFor(() => {
    expect(screen.getByText('Custom Kyoto Escape')).toBeInTheDocument();
  });
});

test('navigates to Budget Planner and shows itemized costs', async () => {
  render(<App />);
  await screen.findByText(/Live FX Rates/i);
  fireEvent.click(screen.getByRole('button', { name: /^Budget$/i }));
  expect(screen.getByText(/Real-Time Currency Budget Analyzer/i)).toBeInTheDocument();
  expect(screen.getByText(/Estimated Flights/i)).toBeInTheDocument();
});
