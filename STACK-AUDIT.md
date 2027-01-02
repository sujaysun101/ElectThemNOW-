# STACK-AUDIT: `ElectThemNOW-`

**Audited:** `2027-01-02` | **Default Branch:** `main`

| Workstream | Current State (Verified) | Gaps / Action |
|---|---|---|
| **Frontend** | React + D3 map frontend + side-by-side zero-TS Go `html/template` dashboard (`services/web-go/`) | Keep source timestamps visible |
| **Backend / API** | Python backend + Go 1.23 election-results dashboard & stale-feed flag | Deploy Go/Python service to Railway |
| **Database** | PostgreSQL schema | Wire Aiven `portfolio-pg` (`free-1-1gb`) |
| **Auth** | Timing-safe API key lookup + prod `SECRET_KEY` guard | Keep public reads rate-limited |
| **Cloud / Hosting** | Secret-free `docker-compose.yml`, `.env.example`, Terraform `infra/main.tf`, Prometheus, `k6_smoke.js` | Wire live scrape |
| **AI / ML** | Inline `ml/` (neutral feed staleness & outlier anomaly detector) | Never predict winners as fact |
| **Hardware / Firmware** | Not applicable | Data aggregation platform |
| **CI / CD & Tests** | `.github/workflows/ci.yml` (`go vet` + `go test`) + pytest (**8/8**) | Passing |
| **Repo Hygiene** | Hardcoded compose secrets removed (`5a90f0a`), `.env.example` empty | Clean |
