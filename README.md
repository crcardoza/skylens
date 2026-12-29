# SkyLens

Compare hourly forecasts across North Carolina.

[Live demo](https://carlosrcardoza.uk/labs/skylens/) · [Portfolio](https://carlosrcardoza.uk/#labs) · English / Español

## Try it

Compare eight North Carolina cities starting with Cary. Check current temperature, humidity, wind and the peak hourly chance of rain. The landscape follows local daylight and weather. Switching °C / °F updates the wind units too.

Responsive web app. Requests [Open-Meteo](https://open-meteo.com/) directly. Requires connectivity, uses fixed city coordinates and Eastern time.

## En español

Compara pronósticos por hora en Carolina del Norte. Cambia de Raleigh a Asheville y alterna las unidades. Verifica que 0 grados Celsius corresponden a 32 Fahrenheit.

## Run locally

Requires JDK 21. Run from the repository root.

```sh
javac --release 21 -encoding UTF-8 Labs.java
java Labs 8090
```

Open [127.0.0.1:8090](http://127.0.0.1:8090/). The server binds to loopback. The UI uses native browser JavaScript, HTML and CSS.

## Browser test

Keep the server running. In a second terminal with Node.js 20+ run

```sh
npm install --no-save playwright-core@1.60.0
npx playwright-core install chromium
node test.cjs
```

The test exercises the primary workflow and checks English, Spanish, persistence of the language preference and mobile layout. Set `CHROME` to use an installed Chromium executable.
