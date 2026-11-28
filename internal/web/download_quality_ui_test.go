package web

import (
	"strings"
	"testing"
)

// 下载按钮点开后必须先让用户挑音质，选中的音质要一路带到下载队列。
func TestDownloadQualityMenuWiresClickAndQueueQuality(t *testing.T) {
	js := readEmbeddedTemplate(t, "templates/static/js/app.js")
	for _, want := range []string{
		`const DOWNLOAD_QUALITY_MENU_ID = "download-quality-menu";`,
		`async function openDownloadQualityMenu(link)`,
		`async function chooseDownloadQuality(quality)`,
		`function withQualityParam(url, quality)`,
		`function defaultQualityForSource(source)`,
		`void openDownloadQualityMenu(link);`,
		`quality !== defaultQualityForSource(source) ? quality : ""`,
		`"extra", "quality"].map(key => [key, params.get(key) || ""])`,
		`button.dataset.quality = option.value;`,
		`button.disabled = !usable;`,
		`当前账号不可用`,
	} {
		if !strings.Contains(js, want) {
			t.Fatalf("app.js missing download quality token %q", want)
		}
	}

	css := readEmbeddedTemplate(t, "templates/static/css/style.css")
	for _, want := range []string{
		`.download-quality-menu {`,
		`.download-quality-item:disabled`,
		`html[data-theme="dark"] .download-quality-item {`,
	} {
		if !strings.Contains(css, want) {
			t.Fatalf("style.css missing download quality rule %q", want)
		}
	}
}
