package web

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestAllowSaveLocalRequestRequiresPostAndSameOriginXHR(t *testing.T) {
	gin.SetMode(gin.TestMode)

	tests := []struct {
		name       string
		method     string
		origin     string
		xrw        string
		wantStatus int
		wantAllow  bool
	}{
		{name: "get rejected", method: http.MethodGet, xrw: "XMLHttpRequest", wantStatus: http.StatusMethodNotAllowed},
		{name: "missing xhr rejected", method: http.MethodPost, wantStatus: http.StatusForbidden},
		{name: "cross origin rejected", method: http.MethodPost, xrw: "XMLHttpRequest", origin: "https://evil.example", wantStatus: http.StatusForbidden},
		{name: "same origin allowed", method: http.MethodPost, xrw: "XMLHttpRequest", origin: "http://example.test", wantAllow: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			c, _ := gin.CreateTestContext(rec)
			req := httptest.NewRequest(tt.method, "http://example.test"+RoutePrefix+"/download?save_local=1", nil)
			if tt.origin != "" {
				req.Header.Set("Origin", tt.origin)
			}
			if tt.xrw != "" {
				req.Header.Set("X-Requested-With", tt.xrw)
			}
			c.Request = req

			gotAllow := allowSaveLocalRequest(c)
			if gotAllow != tt.wantAllow {
				t.Fatalf("allowSaveLocalRequest = %v, want %v", gotAllow, tt.wantAllow)
			}
			if !tt.wantAllow && rec.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d", rec.Code, tt.wantStatus)
			}
		})
	}
}
