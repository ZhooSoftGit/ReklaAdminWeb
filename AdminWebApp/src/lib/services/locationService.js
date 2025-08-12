import { simulateNetworkDelay, API_BASE_URL } from './api';

const dummyLocations = [
  'Grand Central Terminal, New York',
  'Times Square, New York',
  'Empire State Building, New York',
  'Central Park, New York',
  'JFK International Airport',
  'LaGuardia Airport',
  'Downtown Brooklyn',
  'Coney Island, Brooklyn',
  'Financial District, Manhattan',
  'Silicon Valley, San Francisco',
  'Golden Gate Bridge, San Francisco',
  'Los Angeles International Airport',
  'Hollywood, Los Angeles',
];

export const locationService = {
  async searchLocations(query) {
    await simulateNetworkDelay(500);
    console.log(`GET ${API_BASE_URL}/locations?q=${query}`);
    if (!query) {
      return [];
    }
    const lowerCaseQuery = query.toLowerCase();
    const results = dummyLocations.filter(location =>
      location.toLowerCase().includes(lowerCaseQuery)
    );
    return results.slice(0, 5);
  },
};