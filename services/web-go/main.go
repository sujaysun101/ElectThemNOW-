package main

import (
	"fmt"
	"html/template"
	"log"
	"math"
	"net/http"
	"os"
	"time"
)

type StateResult struct {
	Code       string
	Name       string
	Reporting  float64
	VotesA     int64
	VotesB     int64
	ShareAPct  float64
	ShareBPct  float64
	StaleFeed  bool
}

var pageTmpl = template.Must(template.New("results").Parse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>ElectThemNOW — Live Results (Go Frontend)</title>
  <style>
    body { font-family: ui-sans-serif, system-ui, sans-serif; max-width: 820px; margin: 2rem auto; padding: 0 1.25rem; background: #f8fafc; color: #0f172a; }
    .row { background: #fff; border: 1px solid #e2e8f0; padding: .9rem 1.1rem; margin: .7rem 0; }
    .stale { color: #b45309; font-size: .82rem; font-weight: 600; }
    .bar { display: flex; height: 10px; background: #e2e8f0; margin-top: .4rem; overflow: hidden; }
    .a { background: #2563eb; } .b { background: #dc2626; }
  </style>
</head>
<body>
  <h1>ElectThemNOW</h1>
  <p>Zero-TS Go HTML dashboard for realtime election results.</p>
  {{range .}}
    <section class="row">
      <strong>{{.Name}} ({{.Code}})</strong> — {{printf "%.1f" .Reporting}}% reporting
      {{if .StaleFeed}}<div class="stale">Feed stale — verify upstream timestamp</div>{{end}}
      <div class="bar"><div class="a" style="width:{{printf "%.1f" .ShareAPct}}%"></div><div class="b" style="width:{{printf "%.1f" .ShareBPct}}%"></div></div>
      <small>A: {{printf "%.1f" .ShareAPct}}% ({{.VotesA}}) &middot; B: {{printf "%.1f" .ShareBPct}}% ({{.VotesB}})</small>
    </section>
  {{end}}
</body>
</html>`))

func computeShares(code, name string, reporting float64, votesA, votesB int64, ageSec int64) (StateResult, error) {
	if votesA < 0 || votesB < 0 || reporting < 0 || reporting > 100 {
		return StateResult{}, fmt.Errorf("invalid election figures for %s", code)
	}
	total := votesA + votesB
	var sa, sb float64
	if total > 0 {
		sa = math.Round((float64(votesA)/float64(total))*1000) / 10
		sb = math.Round((float64(votesB)/float64(total))*1000) / 10
	}
	return StateResult{
		Code: code, Name: name, Reporting: reporting,
		VotesA: votesA, VotesB: votesB, ShareAPct: sa, ShareBPct: sb,
		StaleFeed: ageSec > 300,
	}, nil
}

func newMux() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"status":"ok","service":"electthemnow-web-go"}`))
	})
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		// Empty slice by default (no fabricated live election numbers).
		_ = pageTmpl.Execute(w, []StateResult{})
	})
	return mux
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8099"
	}
	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           newMux(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
	}
	log.Printf("electthemnow-web-go listening on :%s", port)
	log.Fatal(srv.ListenAndServe())
}
