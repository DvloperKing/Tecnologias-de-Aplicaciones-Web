// climascript.js

const API_KEY = '3a87de36cf85f7a2fec4d20a9f2ad405'; // Tu clave de OpenWeatherMap
const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-btn');
const currentWeatherDiv = document.getElementById('current-weather');
const forecastWeatherDiv = document.getElementById('forecast-weather');
const errorMessageP = document.getElementById('error-message');

searchButton.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    } else {
        errorMessageP.textContent = 'Por favor, introduce una ciudad.';
    }
});

// ... (La función getWeatherData se mantiene igual, ya que la lógica de la API es correcta) ...
async function getWeatherData(city) {
    errorMessageP.textContent = ''; // Limpiar errores anteriores
    currentWeatherDiv.innerHTML = '<h2>Cargando...</h2>'; // Indicador de carga
    forecastWeatherDiv.innerHTML = '';

    try {
        // --- 1. Obtener Clima Actual ---
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=es`;
        const currentResponse = await fetch(currentUrl); // Llamada asíncrona
        
        if (!currentResponse.ok) {
            throw new Error(`Error ${currentResponse.status}: Ciudad no encontrada.`);
        }
        
        const currentData = await currentResponse.json(); // Manipulación de datos (JSON)
        displayCurrentWeather(currentData);

        // --- 2. Obtener Pronóstico (usando lat/lon de la respuesta actual) ---
        const lat = currentData.coord.lat;
        const lon = currentData.coord.lon;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`;
        
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        displayForecast(forecastData);

    } catch (error) {
        currentWeatherDiv.innerHTML = '';
        errorMessageP.textContent = `❌ ${error.message}`;
        console.error('Hubo un error al obtener el clima:', error);
    }
}
// -------------------------------------------------------------
// Funciones de Renderizado (Actualizadas)
// -------------------------------------------------------------

function displayCurrentWeather(data) {
    const temp = Math.round(data.main.temp);
    const tempMin = Math.round(data.main.temp_min);
    const tempMax = Math.round(data.main.temp_max);
    const description = data.weather[0].description;
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`; // URL para el icono grande
    
    currentWeatherDiv.innerHTML = `
        <h2>Clima Actual en ${data.name}</h2>
        <div class="weather-info">
            <div>
                <img src="${iconUrl}" alt="${description}" class="icon-large">
                <p class="temp-main">${temp}°C</p>
            </div>
            
            <div style="text-align: left;">
                <p>Condición: <strong>${description.charAt(0).toUpperCase() + description.slice(1)}</strong></p>
                <p class="temp-min-max">
                    Máx: <span class="temp-max">${tempMax}°C</span> | 
                    Mín: <span class="temp-min">${tempMin}°C</span>
                </p>
                <p>Sensación térmica: ${Math.round(data.main.feels_like)}°C</p>
                <p>Humedad: ${data.main.humidity}%</p>
                <p>Viento: ${data.wind.speed} m/s</p>
            </div>
        </div>
    `;
}

function displayForecast(data) {
    // OpenWeatherMap proporciona datos cada 3 horas. Para obtener un pronóstico diario,
    // filtramos para obtener solo la medición del mediodía (12:00:00) de cada día.
    
    // Contenedor principal para los ítems del pronóstico
    const forecastContainer = document.createElement('div');
    forecastContainer.classList.add('forecast-container');
    
    // Título de la sección
    forecastWeatherDiv.innerHTML = '<h2>Pronóstico de 5 Días</h2>';
    
    // Utilizamos un mapa para almacenar la temperatura máxima y mínima de CADA DÍA,
    // ya que el endpoint de pronóstico no lo proporciona por día, sino por intervalo de 3h.
    const dailyForecasts = {};
    
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' });
        
        // Inicializar el día si es nuevo
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = {
                min: item.main.temp,
                max: item.main.temp,
                // Guardamos la información del mediodía (12:00:00) para el icono y descripción
                midday: item.dt_txt.includes('12:00:00') ? item : null
            };
        }
        
        // Actualizar Mínima y Máxima para el día
        dailyForecasts[date].min = Math.min(dailyForecasts[date].min, item.main.temp_min);
        dailyForecasts[date].max = Math.max(dailyForecasts[date].max, item.main.temp_max);

        // Si el día aún no tiene el dato de mediodía, lo capturamos
        if (!dailyForecasts[date].midday && item.dt_txt.includes('12:00:00')) {
             dailyForecasts[date].midday = item;
        }
    });

    // Renderizar los 5 días
    let count = 0;
    for (const date in dailyForecasts) {
        if (count >= 5) break; // Limitar a 5 días
        
        const dayData = dailyForecasts[date];
        const displayItem = dayData.midday || data.list.find(item => new Date(item.dt * 1000).toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' }) === date);
        
        if (displayItem) {
            const description = displayItem.weather[0].description;
            const iconCode = displayItem.weather[0].icon;
            const iconUrl = `https://openweathermap.org/img/wn/${iconCode}.png`;
            
            const forecastItem = document.createElement('div');
            forecastItem.classList.add('forecast-item');
            forecastItem.innerHTML = `
                <h3>${date}</h3>
                <img src="${iconUrl}" alt="${description}">
                <p>${description.charAt(0).toUpperCase() + description.slice(1)}</p>
                <p class="temp-min-max">
                    <span class="temp-max">${Math.round(dayData.max)}°C</span> / 
                    <span class="temp-min">${Math.round(dayData.min)}°C</span>
                </p>
            `;
            forecastContainer.appendChild(forecastItem);
            count++;
        }
    }
    
    forecastWeatherDiv.appendChild(forecastContainer);
}