package web

import (
	"strings"
	"testing"
)

// Web 端每页条数只保留 20 / 30 / 50 三档。
func TestPageSizeOptionsAreLimitedToThreeChoices(t *testing.T) {
	songList := readEmbeddedTemplate(t, "templates/partials/song_list.html")
	modal := readEmbeddedTemplate(t, "templates/partials/modals.html")
	js := readEmbeddedTemplate(t, "templates/static/js/app.js")

	for name, content := range map[string]string{
		"song_list.html": songList,
		"modals.html":    modal,
	} {
		for _, want := range []string{
			`value="20"`,
			`value="30"`,
			`value="50"`,
		} {
			if !strings.Contains(content, want) {
				t.Fatalf("%s missing page size option %q", name, want)
			}
		}
		for _, unwanted := range []string{
			`value="100"`,
			`value="200"`,
			`value="300"`,
			`value="400"`,
			`value="500"`,
		} {
			if strings.Contains(content, unwanted) {
				t.Fatalf("%s still offers page size %q", name, unwanted)
			}
		}
	}

	if !strings.Contains(js, "raw.webPageSize >= 50 ? 50") {
		t.Fatal("app.js should clamp saved page size to 20/30/50")
	}
}
