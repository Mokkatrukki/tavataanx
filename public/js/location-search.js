/**
 * Location Search with Photon API
 * Provides autocomplete for place names with city-biased search
 * Also displays map preview when location is selected
 */

// City coordinates will be provided by the template
let cityCoordinates = {};

// Map instance and marker
let locationMap = null;
let locationMarker = null;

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
    // Note: Photon API only supports lang: default, en, de, fr (not fi)
    const params = new URLSearchParams({
      q: query,
      lat: cityCoords.lat,
      lon: cityCoords.lon,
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
  const lat = parseFloat(item.dataset.lat);
  const lon = parseFloat(item.dataset.lon);
  latInput.value = lat;
  lonInput.value = lon;

  // Hide dropdown
  hideDropdown();

  // Visual feedback
  placeInput.classList.add('bg-success', 'bg-opacity-10');
  setTimeout(() => {
    placeInput.classList.remove('bg-success', 'bg-opacity-10');
  }, 1000);

  // Show map with location
  showMapPreview(lat, lon, item.dataset.name);

  console.log('Location selected:', {
    name: item.dataset.name,
    lat: lat,
    lon: lon
  });
}

/**
 * Show map preview with selected location
 */
function showMapPreview(lat, lon, placeName) {
  const mapContainer = document.getElementById('map-preview-container');
  const mapElement = document.getElementById('location-map');

  if (!mapContainer || !mapElement) {
    console.warn('Map elements not found');
    return;
  }

  // Show map container
  mapContainer.classList.remove('hidden');

  // Initialize map if not already created
  if (!locationMap) {
    locationMap = L.map('location-map').setView([lat, lon], 15);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd', maxZoom: 19
    }).addTo(locationMap);
  } else {
    // Map already exists, just update view
    locationMap.setView([lat, lon], 15);
  }

  // Remove old marker if exists
  if (locationMarker) {
    locationMap.removeLayer(locationMarker);
  }

  // Add new marker with popup
  locationMarker = L.marker([lat, lon]).addTo(locationMap);
  locationMarker.bindPopup(`<strong>${placeName}</strong>`).openPopup();

  // Fix map size issues (Leaflet needs this when container is revealed)
  setTimeout(() => {
    locationMap.invalidateSize();
  }, 100);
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

  // Hide map preview
  const mapContainer = document.getElementById('map-preview-container');
  if (mapContainer) {
    mapContainer.classList.add('hidden');
  }

  // Remove marker if exists
  if (locationMarker && locationMap) {
    locationMap.removeLayer(locationMarker);
    locationMarker = null;
  }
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
