import React, { useState, useEffect } from 'react';
import './App.css';

// Base URL for the Spring Boot application (default is 8080)
const API_BASE_URL = 'http://localhost:8080';

function App() {
  // State to hold the list of counties fetched from the backend
  const [counties, setCounties] = useState([]);
  // State for the currently selected county
  const [selectedCounty, setSelectedCounty] = useState('');
  // State for the weather data (matches your WeatherResponse.java model)
  const [weatherData, setWeatherData] = useState(null);
  // State for handling loading/API calls
  const [isLoading, setIsLoading] = useState(false);
  // State for handling errors
  const [error, setError] = useState('');

  // 1. Fetch the list of counties when the component mounts
  useEffect(() => {
    const fetchCounties = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        // Calls your GET /counties endpoint
        const response = await fetch(`${API_BASE_URL}/counties`);

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        // The data structure from CountyListResponse.java is { "counties": [...] }
        setCounties(data.counties || []);
      } catch (e) {
        console.error("Could not fetch counties: ", e);
        setError('Failed to fetch county list. Please ensure the Spring Boot server is running.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCounties();
  }, []); // Empty dependency array ensures this runs once on mount

  // 2. Fetch weather data whenever a new county is selected
  useEffect(() => {
    if (selectedCounty) {
      const fetchWeather = async () => {
        try {
          setIsLoading(true);
          setError('');
          setWeatherData(null); // Clear previous data
          
          // Calls your GET /weather?county={county} endpoint
          const response = await fetch(`${API_BASE_URL}/weather?county=${selectedCounty}`);

          if (!response.ok) {
            throw new Error(`Weather data not found for ${selectedCounty}. Status: ${response.status}`);
          }
          
          const data = await response.json();
          // The data structure matches your WeatherResponse.java
          setWeatherData(data);
        } catch (e) {
          console.error("Could not fetch weather: ", e);
          setError(`Failed to fetch weather for ${selectedCounty}: ${e.message}`);
          setWeatherData(null);
        } finally {
          setIsLoading(false);
        }
      };
      fetchWeather();
    }
  }, [selectedCounty]); // Runs whenever the selectedCounty state changes

  const handleCountyChange = (event) => {
    setSelectedCounty(event.target.value);
  };

  return (
    <div className="App">
      <header>
        <h1>Kenya Weather Alert System</h1>
      </header>

      <div className="container">
        <div className="controls">
          <label htmlFor="county-select">Select a County: </label>
          <select
            id="county-select"
            value={selectedCounty}
            onChange={handleCountyChange}
            disabled={isLoading && !counties.length}
          >
            <option value="">-- Choose a County --</option>
            {counties.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>
        </div>

        {/* Display Error Message */}
        {error && <p className="message error">{error}</p>}
        
        {/* Display Loading State */}
        {isLoading && <p className="message loading">Fetching weather data...</p>}
        
        {/* Display Weather Data (conditionally) */}
        {!isLoading && weatherData && (
          <div className="weather-card">
            <h2>Weather in {selectedCounty}</h2>
            <p><strong>Temperature:</strong> {weatherData.temperature ? weatherData.temperature.toFixed(1) : 'N/A'} °C</p>
            <p><strong>Conditions:</strong> {weatherData.conditions || 'N/A'}</p>
            {/* Alerts are optional based on your Java model */}
            {weatherData.alerts && weatherData.alerts.length > 0 ? (
              <p className="message alert"><strong>🚨 Alert:</strong> {weatherData.alerts}</p>
            ) : (
              <p>No weather alerts at this time.</p>
            )}
          </div>
        )}

        {!isLoading && !selectedCounty && !error && (
          <p className="message info">Please select a county from the dropdown to view the weather forecast.</p>
        )}
      </div>
    </div>
  );
}

export default App;