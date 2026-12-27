# ElectThemNOW

A realtime election results platform: results aggregation with a React and D3 map frontend and a Python backend.

## What it does
- React frontend with D3 maps for viewing election results
- Python backend that serves the results data
- Scraper component that collects results data
- Admin app for managing the platform
- Docker compose setup that runs the services together locally

## Who it is for
People following U.S. election results who want them shown on an interactive map. This is a civic project.

## Status
In development. Not deployed yet, so there is no live demo.

## Tech stack
React, TypeScript, and Tailwind frontend with D3 maps. Python backend with Postgres and Redis through docker compose (plain Postgres, no PostGIS yet). An admin app and a scraper are included, and the repo is an npm workspaces monorepo.

## Getting started
Start the local services with docker compose:

```sh
docker compose up -d
```
