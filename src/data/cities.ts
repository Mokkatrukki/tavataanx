/**
 * Finnish cities with coordinates for location search biasing
 * Coordinates are for city centers, used to focus Photon API searches
 */

export interface City {
  name: string;
  lat: number;
  lon: number;
}

export const FINNISH_CITIES: City[] = [
  // Major cities (Big 4)
  { name: 'Helsinki', lat: 60.1695, lon: 24.9354 },
  { name: 'Espoo', lat: 60.2055, lon: 24.6559 },
  { name: 'Tampere', lat: 61.4978, lon: 23.7610 },
  { name: 'Vantaa', lat: 60.2934, lon: 25.0378 },

  // Regional centers (50k+ population)
  { name: 'Oulu', lat: 65.0121, lon: 25.4651 },
  { name: 'Turku', lat: 60.4518, lon: 22.2666 },
  { name: 'Jyväskylä', lat: 62.2426, lon: 25.7473 },
  { name: 'Lahti', lat: 60.9827, lon: 25.6612 },
  { name: 'Kuopio', lat: 62.8924, lon: 27.6782 },
  { name: 'Pori', lat: 61.4851, lon: 21.7974 },

  // Mid-size cities (30k+ population)
  { name: 'Kouvola', lat: 60.8681, lon: 26.7042 },
  { name: 'Joensuu', lat: 62.6010, lon: 29.7636 },
  { name: 'Lappeenranta', lat: 61.0587, lon: 28.1887 },
  { name: 'Hämeenlinna', lat: 60.9965, lon: 24.4641 },
  { name: 'Vaasa', lat: 63.0959, lon: 21.6164 },
  { name: 'Seinäjoki', lat: 62.7903, lon: 22.8403 },
  { name: 'Rovaniemi', lat: 66.5039, lon: 25.7294 },
  { name: 'Mikkeli', lat: 61.6875, lon: 27.2721 },
  { name: 'Kotka', lat: 60.4664, lon: 26.9458 },
  { name: 'Salo', lat: 60.3839, lon: 23.1286 },

  // Smaller cities (15k+ population)
  { name: 'Porvoo', lat: 60.3925, lon: 25.6651 },
  { name: 'Kokkola', lat: 63.8382, lon: 23.1310 },
  { name: 'Hyvinkää', lat: 60.6312, lon: 24.8584 },
  { name: 'Lohja', lat: 60.2486, lon: 24.0653 },
  { name: 'Järvenpää', lat: 60.4736, lon: 25.0900 },
  { name: 'Rauma', lat: 61.1274, lon: 21.5117 },
  { name: 'Tuusula', lat: 60.4037, lon: 25.0265 },
  { name: 'Kirkkonummi', lat: 60.1236, lon: 24.4360 },
  { name: 'Kajaani', lat: 64.2272, lon: 27.7285 },
  { name: 'Savonlinna', lat: 61.8681, lon: 28.8792 },
  { name: 'Nokia', lat: 61.4792, lon: 23.5086 },
  { name: 'Ylöjärvi', lat: 61.5550, lon: 23.5953 },
  { name: 'Kaarina', lat: 60.4073, lon: 22.3707 },
  { name: 'Kerava', lat: 60.4042, lon: 25.1050 },
  { name: 'Imatra', lat: 61.1718, lon: 28.7782 },
];

/**
 * Get city coordinates by name
 * @param cityName - Name of the city
 * @returns City object with coordinates or undefined if not found
 */
export function getCityCoordinates(cityName: string): City | undefined {
  return FINNISH_CITIES.find(
    city => city.name.toLowerCase() === cityName.toLowerCase()
  );
}

/**
 * Get city names as array for dropdown options
 * @returns Array of city names sorted alphabetically
 */
export function getCityNames(): string[] {
  return FINNISH_CITIES.map(city => city.name).sort((a, b) =>
    a.localeCompare(b, 'fi')
  );
}
