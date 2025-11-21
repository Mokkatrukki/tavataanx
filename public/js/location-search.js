/**
 * Location Search with Photon API
 * Provides autocomplete for place names with city-biased search
 */

// City coordinates will be provided by the template
let cityCoordinates = {};

/**
 * Initialize location search
 * @param {Object} cities - Object mapping city names to {lat, lon}
 */
function initLocationSearch(cities) {
  cityCoordinates = cities;

  const placeInput = document.getElementById('place_name');
  const citySelect = document.getElementById('city');
  const dropdown = document.getElementById('autocomplete-dropdown');

  if (!placeInput || !citySelect || !dropdown) {
    console.warn('Location search elements not found');
    return;
  }

  let searchTimeout;

  // Listen to place name input
  placeInput.addEventListener('input', function(e) {
    const query = e.target.value.trim();

    // Hide dropdown if query is too short
    if (query.length < 3) {
      hideDropdown();
      return;
    }

    // Get selected city
    const selectedCity = citySelect.value;
    if (!selectedCity) {
      // Show message to select city first
      showCityWarning();
      return;
    }

    // Debounce search (wait 300ms after user stops typing)
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      searchLocations(query, selectedCity);
    }, 300);
  });

  // Hide dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!placeInput.contains(e.target) && !dropdown.contains(e.target)) {
      hideDropdown();
    }
  });

  // Clear coordinates when place name is manually changed
  placeInput.addEventListener('change', function() {
    // Only clear if the value doesn't match a selected location
    const currentValue = placeInput.value;
    const storedValue = placeInput.dataset.selectedValue || '';

    if (currentValue !== storedValue) {
      clearCoordinates();
    }
  });
}

/**
 * Search locations using Photon API with city bias
 */
async function searchLocations(query, cityName) {
  const dropdown = document.getElementById('autocomplete-dropdown');

  // Show loading state
  dropdown.innerHTML = '<div class="autocomplete-item-loading">Etsitään paikkoja...</div>';
  dropdown.classList.remove('hidden');

  try {
    const cityCoords = cityCoordinates[cityName];

    if (!cityCoords) {
      throw new Error('City coordinates not found');
    }

    // Build Photon API URL with city bias
    const params = new URLSearchParams({
      q: query,
      lang: 'fi',
      countrycodes: 'fi',
      lat: cityCoords.lat,
      lon: cityCoords.lon,
      location_bias_scale: '0.5',
      limit: '5'
    });

    const url = `https://photon.komoot.io/api?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Photon API request failed');
    }

    const data = await response.json();
    displayResults(data.features);

  } catch (error) {
    console.error('Location search error:', error);
    dropdown.innerHTML = '<div class="autocomplete-item-error">! Virhe paikkahaussa. Yritä uudelleen.</div>';
  }
}

/**
 * Display search results in dropdown
 */
function displayResults(features) {
  const dropdown = document.getElementById('autocomplete-dropdown');

  if (!features || features.length === 0) {
    dropdown.innerHTML = '<div class="autocomplete-item-empty">Ei tuloksia. Kokeile toista hakusanaa.</div>';
    return;
  }

  dropdown.innerHTML = '';

  features.forEach(feature => {
    const props = feature.properties;
    const coords = feature.geometry.coordinates; // [lon, lat]

    // Build display name
    let displayName = props.name || props.street || 'Nimetön paikka';

    // Add address details if available
    const details = [];
    if (props.street && props.street !== displayName) {
      details.push(props.street);
    }
    if (props.city) {
      details.push(props.city);
    }

    const detailsText = details.length > 0 ? `, ${details.join(', ')}` : '';
    const fullName = displayName + detailsText;

    // Create dropdown item
    const item = document.createElement('div');
    item.className = 'autocomplete-item';
    item.textContent = fullName;

    // Store data attributes
    item.dataset.name = displayName;
    item.dataset.fullName = fullName;
    item.dataset.lat = coords[1]; // Photon returns [lon, lat]
    item.dataset.lon = coords[0];
    item.dataset.city = props.city || '';

    // Click handler
    item.addEventListener('click', function() {
      selectLocation(this);
    });

    dropdown.appendChild(item);
  });

  dropdown.classList.remove('hidden');
}

/**
 * Handle location selection
 */
function selectLocation(item) {
  const placeInput = document.getElementById('place_name');
  const latInput = document.getElementById('latitude');
  const lonInput = document.getElementById('longitude');

  // Set place name (use short name, not full address)
  placeInput.value = item.dataset.name;
  placeInput.dataset.selectedValue = item.dataset.name;

  // Set coordinates
  latInput.value = item.dataset.lat;
  lonInput.value = item.dataset.lon;

  // Hide dropdown
  hideDropdown();

  // Visual feedback
  placeInput.classList.add('bg-success', 'bg-opacity-10');
  setTimeout(() => {
    placeInput.classList.remove('bg-success', 'bg-opacity-10');
  }, 1000);

  console.log('Location selected:', {
    name: item.dataset.name,
    lat: item.dataset.lat,
    lon: item.dataset.lon
  });
}

/**
 * Clear stored coordinates
 */
function clearCoordinates() {
  const latInput = document.getElementById('latitude');
  const lonInput = document.getElementById('longitude');
  const placeInput = document.getElementById('place_name');

  if (latInput) latInput.value = '';
  if (lonInput) lonInput.value = '';
  if (placeInput) placeInput.dataset.selectedValue = '';
}

/**
 * Hide autocomplete dropdown
 */
function hideDropdown() {
  const dropdown = document.getElementById('autocomplete-dropdown');
  if (dropdown) {
    dropdown.classList.add('hidden');
  }
}

/**
 * Show warning to select city first
 */
function showCityWarning() {
  const dropdown = document.getElementById('autocomplete-dropdown');
  dropdown.innerHTML = '<div class="autocomplete-item-warning">! Valitse ensin kaupunki</div>';
  dropdown.classList.remove('hidden');

  setTimeout(() => {
    hideDropdown();
  }, 2000);
}
