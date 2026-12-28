# Japam108

Three parts: `backend/` (Node, Express, PostgreSQL), `frontend/` (the admin panel, React + Vite) and `mobile/` (the React Native app).

## Libraries and tools added for features

New libraries are listed here when they are first used. The full list of dependencies is in each folder's `package.json`.

| Library / tool | Where | Used for |
|---|---|---|
| [astronomy-engine](https://github.com/cosinekitty/astronomy) (npm) | `backend/src/services/panchangam.js` | Positions of the Sun and Moon, sunrise, sunset, moonrise and moonset. The daily Panchangam (tithi, nakshatra, yoga, karana, Tamil date) is calculated from these, with the Lahiri ayanamsa. |
| [astronomy-engine](https://github.com/cosinekitty/astronomy) (npm) | `mobile/src/services/offline/panchangamMath.ts` | The same Panchangam calculation, run on the phone so it works with no internet. |
| [GeoNames](https://www.geonames.org/) `cities15000` (CC BY 4.0, data) | `backend/scripts/build-cities-data.js` → `backend/seeders/data/cities.json` | List of about 34,000 world cities with their time zones, used to name the nearest city and find the time zone. Credit GeoNames. Rebuild with `npm run build:cities`. |
| [jpeg-js](https://github.com/jpeg-js/jpeg-js) (npm) | `backend/src/services/subcategoryImage.js` | Decoding and encoding the pictures made for subcategories (red-gold frame style). |
| `pdftotext` from [Poppler](https://poppler.freedesktop.org/) (command-line tool) | `backend/scripts/build-bhajans-data.js` | Reading the lyrics out of the ayyappasamaaj.org PDFs. Only needed when rebuilding `seeders/data/bhajans.json`, not on the server. |
| [DeepSeek API](https://api-docs.deepseek.com/) (web service) | `backend/scripts/build-bhajans-data.js`, `backend/src/services/aiContent.js` | Transliterating bhajan lyrics into other scripts and writing meanings (build script); finding and writing library entries (admin "Generate with AI"). Key is in Settings or `DEEPSEEK_API_KEY`. |
| [Wikimedia Commons](https://commons.wikimedia.org/) (web service) | `backend/src/services/subcategoryImage.js` | Openly licensed photos for subcategory pictures. Credits are in `backend/assets/subcategories/CREDITS.md`. |

## Offline use

The app ships with a copy of all public content in `mobile/src/assets/offline/` and takes newer content from `GET /api/offline/bundle` when it has internet.

Before building a release, deploy the backend, then rebuild that copy from the live server so its ids match:

```
cd backend
npm run build:offline -- --url https://<host>/japam108
```
