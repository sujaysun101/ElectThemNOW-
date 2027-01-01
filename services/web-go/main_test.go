package main

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestComputeSharesAndStaleFlag(t *testing.T) {
	r, err := computeShares("NY", "New York", 75.0, 600, 400, 450)
	if err != nil {
		t.Fatal(err)
	}
	if r.ShareAPct != 60.0 || r.ShareBPct != 40.0 || !r.StaleFeed {
		t.Fatalf("unexpected result: %+v", r)
	}
	if _, err := computeShares("NY", "New York", 101, 0, 0, 0); err == nil {
		t.Fatal("expected error for reporting > 100")
	}

	rec := httptest.NewRecorder()
	newMux().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "ElectThemNOW") {
		t.Fatalf("expected 200 dashboard html, got %d", rec.Code)
	}
}
