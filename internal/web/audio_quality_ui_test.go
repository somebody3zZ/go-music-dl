package web

import (
	"strings"
	"testing"
)

func TestCookieSaveSelectsHighestQualityAndKeepsSettingsOpen(t *testing.T) {
	js := readEmbeddedTemplate(t, "templates/static/js/app.js")
	for _, want := range []string{
		`function syncSavedCookieBaselines(cookies = {})`,
		`input.dataset.savedCookie = value;`,
		`syncSavedCookieBaselines(cookies || {});`,
		`function changedCookieAudioQualitySources(cookies = {})`,
		`function applyHighestAvailableAudioQualityDefaults(preferred, sources)`,
		`audioQualityOptions[source]?.[0]?.value`,
	} {
		if !strings.Contains(js, want) {
			t.Fatalf("app.js missing changed-cookie quality token %q", want)
		}
	}

	start := strings.Index(js, "async function saveCookies()")
	end := strings.Index(js, `window.addEventListener("scroll"`)
	if start < 0 || end <= start {
		t.Fatal("could not isolate saveCookies implementation")
	}
	saveCookiesJS := js[start:end]
	for _, want := range []string{
		`const changedCookieSources = changedCookieAudioQualitySources(data);`,
		`applyHighestAvailableAudioQualityDefaults(`,
		`syncSavedCookieBaselines(data);`,
		`showToast(`,
		`"设置已保存"`,
	} {
		if !strings.Contains(saveCookiesJS, want) {
			t.Fatalf("saveCookies missing successful-save token %q", want)
		}
	}
	for _, unwanted := range []string{
		`alert("保存成功")`,
		`closeSystemConfig()`,
	} {
		if strings.Contains(saveCookiesJS, unwanted) {
			t.Fatalf("saveCookies must keep settings open after saving, found %q", unwanted)
		}
	}
}

// 探测结果可能低于用户已选档位（例如网易云匿名探测拿不到 320），
// 默认音质必须「只升不降」，且设置页不能把探测不到的档位禁掉。
func TestAudioQualityDefaultsOnlyUpgradeAndStaySelectable(t *testing.T) {
	js := readEmbeddedTemplate(t, "templates/static/js/app.js")
	for _, want := range []string{
		`function audioQualityRank(value)`,
		`if (audioQualityRank(highest) > audioQualityRank(current)) {`,
		`const current = normalizeAudioQuality(`,
		`const choiceValues = new Set(choices.map((option) => option.value));`,
		`const selectedValue = choiceValues.has(requested)`,
		`choice.classList.toggle("is-unverified", !available);`,
		`input.disabled = false;`,
		`当前 Cookie 未探测到`,
		`function updateAudioQualityWarning(source)`,
		`仍会按该档位尝试；若不可用会自动向下回退`,
		`input.addEventListener("change", () => {`,
	} {
		if !strings.Contains(js, want) {
			t.Fatalf("app.js missing quality-upgrade token %q", want)
		}
	}
	for _, unwanted := range []string{
		`input.disabled = !available;`,
		`灰色档位表示当前 Cookie 不可用`,
	} {
		if strings.Contains(js, unwanted) {
			t.Fatalf("app.js still contains old quality-gating token %q", unwanted)
		}
	}

	css := readEmbeddedTemplate(t, "templates/static/css/style.css")
	for _, want := range []string{
		`.audio-quality-choice.is-unverified span {`,
		`.audio-quality-choice.is-unverified input:checked + span {`,
		`content: "✓";`,
		`background: var(--primary-deep);`,
		`.audio-quality-warning {`,
		`html[data-theme="dark"] .audio-quality-warning {`,
	} {
		if !strings.Contains(css, want) {
			t.Fatalf("style.css missing quality selection style %q", want)
		}
	}
}
