package web

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

// 静态资源没有内容指纹，必须要求浏览器协商缓存，否则重新编译后还会用旧文件。
func TestEmbeddedStaticAssetsRequireRevalidation(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.GET("/style.css", func(c *gin.Context) {
		serveEmbeddedAsset(c, "templates/static/css/style.css")
	})
	router.GET("/app.js", func(c *gin.Context) {
		serveEmbeddedAsset(c, "templates/static/js/app.js")
	})

	for _, path := range []string{"/style.css", "/app.js"} {
		recorder := httptest.NewRecorder()
		router.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, path, nil))
		if recorder.Code != http.StatusOK {
			t.Fatalf("%s status = %d", path, recorder.Code)
		}
		if got := recorder.Header().Get("Cache-Control"); got != "no-cache" {
			t.Fatalf("%s Cache-Control = %q, want no-cache", path, got)
		}
		if strings.TrimSpace(recorder.Body.String()) == "" {
			t.Fatalf("%s body is empty", path)
		}
	}
}
