// server.js - Simple weather API server
// STEP 1: Import all required packages (tools we need)
import express from "express";
import cors from "cors";
import fetch from "node-fetch";

// STEP 2: Initialize Express application
// Create Express app (web server)
const app = express();

// STEP 3: Configure middleware
// Middleware - Functions that run before your route handlers
app.use(cors());

// STEP 4: Set the port
// PORT - where server will run
const port = process.env.PORT || 3000;

// STEP 5: Define routes
// Test Route - to check if server is working
app.get("/", (req, res) => {
  res.send("Hello this is my first weather tracker app");
});

// Weather route - react app will call
app.get("/weather", async (req, res) => {
  // STEP 6: Extract city from query parameters
  const city = req.query.city;
  // STEP 7: Validate that city was provided
  if (!city) {
    return res.status(400).json({ error: "Please provide a city name" });
  }

  try {
    // API key
    const apiKey = process.env.API_KEY;

    // Build openWeatherMap URL
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const fiveDaysForecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    // Get weather data (fetch both APIs in parallel)
    // const [currentWeatherRes, forecastWeatherRes] = await Promise.all([
    //   fetch(url), // current weather
    //   fetch(url2), // 5-day forecast
    // ]);

    const currentWeatherPromise = fetch(currentWeatherUrl);
    const fiveDaysForecasePromise = fetch(fiveDaysForecastUrl);

    const [currentWeatherRes, forecastWeatherRes] = await Promise.all([
      currentWeatherPromise,
      fiveDaysForecasePromise,
    ]);

    // Convert responses to JSON
    const [currentWeatherData, forecastWeatherData] = await Promise.all([
      currentWeatherRes.json(),
      forecastWeatherRes.json(),
    ]);

    const currentTimeInSecond = Math.floor(Date.now() / 1000);

    // Check if data exist
    if (!currentWeatherData) {
      console.error("Invalid weather data:");
      return res.status(500).json({ error: "No weather data received" });
    }

    if (!currentWeatherData.main) {
      console.error("Invalid weather data:", currentWeatherData);
      return res.status(500).json({ error: "Missing main property" });
    }

    if (!currentWeatherData.main.temp) {
      console.error("Invalid weather data:", currentWeatherData.main);
      return res.status(500).json({ error: "Missing temp data" });
    }

    // Merge 2 datasets
    let weatherData = {
      // FROM currentWeatherData
      city: currentWeatherData.name,
      temperature: Math.round(currentWeatherData.main.temp),
      icon: currentWeatherData.weather[0].icon,
      // FROM forecastWeatherData - Hourly (first 5 items)
      hourly: forecastWeatherData.list
        .filter((item) => item.dt > currentTimeInSecond)
        .slice(0, 5)
        .map((hourlyItem) => {
          const time = new Date(hourlyItem.dt * 1000).toLocaleTimeString(
            "en-GB",
            { hour: "2-digit", minute: "2-digit" }
          );
          return {
            temperature: Math.round(hourlyItem.main.temp),
            icon: hourlyItem.weather[0].icon,
            time: time,
          };
        }),

      daily: forecastWeatherData.list
        .filter((item) => item.dt_txt.includes("12:00:00"))
        .slice(0, 5)
        .map((dailyItem) => {
          const date = new Date(dailyItem.dt * 1000);
          return {
            day: date.toLocaleDateString("en-GB", { weekday: "short" }),
            date: date.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
            }),
            humidity: dailyItem.main.humidity,
            icon: dailyItem.weather[0].icon,
            temp_min: Math.round(dailyItem.main.temp_min),
            temp_max: Math.round(dailyItem.main.temp_max),
          };
        }),
    };

    // console.log("temperature:", currentWeatherData.main.temp);
    // console.log("Rounded Temp:", Math.round(currentWeatherData.main.temp));
    // console.log("Weather Data", weatherData);
    // console.log("Hourly", weatherData.hourly);
    // console.log("Daily", weatherData.daily);

    // Send success response (success case)
    res.json(weatherData);

    // Send error message (error case)
  } catch (error) {
    console.error("Weather API error", error);
    res.status(500).json({
      error: "Failed to fetch weather data",
      details: error.message,
    });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
