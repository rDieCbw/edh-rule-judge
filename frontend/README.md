# Frontend (Magic AI)

Angular app for the local Magic AI judge chat.

## Ports

| How you run | Browser URL |
|-------------|-------------|
| Docker Compose (`compose.yaml`) | http://127.0.0.1:4201 |
| Local `ng serve` / `npm start` | http://localhost:4200 |

Compose maps host `4201` → container `4200`. Prefer Compose for the full stack (proxy `/api` → backend).

## Development

```bash
npm start
```

## Build

```bash
ng build
```

Artifacts go under `dist/`.

## Unit tests

```bash
ng test
```
