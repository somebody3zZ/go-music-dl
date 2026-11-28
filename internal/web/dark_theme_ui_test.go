package web

import (
	"strings"
	"testing"
)

// 深色模式下搜索框聚焦曾出现「白底浅字」，搜索源选中态也被通用的
// 深色背景 !important 覆盖掉，这里守住两条规则。
func TestDarkModeSearchInputAndSourceSelection(t *testing.T) {
	css := readEmbeddedTemplate(t, "templates/static/css/style.css")

	for _, want := range []string{
		`html[data-theme="dark"] input[type="text"]:focus,`,
		`html[data-theme="dark"] input[type="password"]:focus {`,
		`background-color: #0f172a;`,
		`html[data-theme="dark"] .source-name {`,
		`html[data-theme="dark"] .source-checkbox:checked + .source-card {`,
		`background-color: rgba(var(--primary-rgb), 0.22) !important;`,
		`border-color: var(--primary-light) !important;`,
		`--surface: #0f172a;`,
		`html[data-theme="dark"] .audio-quality-choice:hover span {`,
		`html[data-theme="dark"] .audio-quality-choice input:checked + span {`,
	} {
		if !strings.Contains(css, want) {
			t.Fatalf("style.css missing dark-mode token %q", want)
		}
	}
}
