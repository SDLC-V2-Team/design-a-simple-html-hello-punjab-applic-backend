# Hello Punjab Server

A minimal static HTTP server that serves a single HTML page displaying **"Hello Punjab"**.

This project follows the [ADR-001](ADR-001) decision to use a plain HTML file with inline CSS, served by a lightweight Node.js server with zero external dependencies.

## Quick Start

### Local Development

1. Ensure you have Node.js >= 14 installed.
2. Clone the repository and navigate to the root.
3. Run the server:

```bash
npm start
```

4. Open [http://localhost:8080](http://localhost:8080) in your browser.

### With Docker

```bash
docker build -t hello-punjab-server .
docker run -p 8080:8080 hello-punjab-server
```

## Architecture

- `index.html` — The only static file served, styled with inline CSS.
- `server.js` — Node.js HTTP server (using `http` and `fs` modules) that serves `index.html` on the root route and handles error responses.
- `package.json` — Project metadata and `start` script.
- `Dockerfile` — Container definition based on `node:20-alpine`.

## Deployment

The server can be deployed to any platform that supports Node.js or Docker containers (e.g., Heroku, DigitalOcean App Platform, AWS ECS, Google Cloud Run, etc.). Since it is stateless, it can also be placed behind a CDN.
