package web

import (
	"regexp"
	"strconv"
	"testing"
)

// 列表工具弹层曾经被歌曲卡片整块盖住：表头后加的 backdrop-filter 会创建层叠
// 上下文，把 .song-list-tools 的 z-index 关在表头内部；表头自身不参与排位时
// 会整体排在 .song-card(z-index:5) 下面，弹层自然就看不见了。
// 这个用例守住「表头层级必须高于卡片」这个前提。
func TestListHeaderStackingBeatsSongCards(t *testing.T) {
	css := readEmbeddedTemplate(t, "templates/static/css/style.css")

	header := firstCSSRule(t, css, ".list-header")
	card := firstCSSRule(t, css, ".song-card")

	if !regexp.MustCompile(`position:\s*(relative|absolute|fixed)\s*;`).MatchString(header) {
		t.Fatalf(".list-header 必须是定位元素才能让 z-index 生效，got: %s", header)
	}
	headerZ, ok := cssZIndex(header)
	if !ok {
		t.Fatalf(".list-header 缺少 z-index，got: %s", header)
	}
	cardZ, ok := cssZIndex(card)
	if !ok {
		t.Fatalf(".song-card 缺少 z-index，got: %s", card)
	}
	if headerZ <= cardZ {
		t.Fatalf(
			".list-header z-index=%d 必须高于 .song-card z-index=%d，否则列表工具弹层会被歌曲卡片遮住",
			headerZ, cardZ,
		)
	}
}

// firstCSSRule 返回某个选择器第一个声明的花括号内容（本文件只用于顶层简单规则）。
func firstCSSRule(t *testing.T, css, selector string) string {
	t.Helper()
	pattern := regexp.MustCompile(`(?s)(?:^|\n)\s*` + regexp.QuoteMeta(selector) + `\s*\{([^}]*)\}`)
	match := pattern.FindStringSubmatch(css)
	if match == nil {
		t.Fatalf("style.css 找不到 %s 规则", selector)
	}
	return match[1]
}

func cssZIndex(body string) (int, bool) {
	match := regexp.MustCompile(`z-index:\s*(-?\d+)\s*;`).FindStringSubmatch(body)
	if match == nil {
		return 0, false
	}
	value, err := strconv.Atoi(match[1])
	if err != nil {
		return 0, false
	}
	return value, true
}
