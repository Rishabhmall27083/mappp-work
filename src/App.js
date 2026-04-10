import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';

// Fix for default Leaflet markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function LocationMarker({ position }) {
  useMapEvents({
    click() {
      // Optional: Allow clicking to set position
    },
  });
  return position === null ? null : (
    <Marker position={position}>
      <Popup>You are here! <br />Lat: {position[0].toFixed(4)}, Lng: {position[1].toFixed(4)}</Popup>
    </Marker>
  );
}

function App() {
  const [position, setPosition] = useState([20.5937, 78.9629]); // Default: Center of India
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchLocation = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&countrycodes=in`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        setPosition([lat, lng]);
        setSearchQuery(''); // Clear input after success
      } else {
        setError('Location not found');
      }
    } catch (err) {
      setError('Search failed. Try again.');
    }
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchLocation();
    }
  };

  return (
    <div className="App">
      <div className="map-search">
        <input
          type="text"
          placeholder="Search locations (e.g., Delhi, Taj Mahal)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button onClick={searchLocation} disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
        {error && <div style={{color: 'red', fontSize: '14px'}}>{error}</div>}
      </div>
      <MapContainer center={position} zoom={5} style={{ height: '100vh', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} />
      </MapContainer>
    </div>
  );
}

export default App;

