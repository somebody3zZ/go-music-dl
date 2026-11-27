package web

import (
	"strings"
	"testing"
)

func TestFormatSearchSourceErrorsUsesRequestedOrderAndSkipsLocal(t *testing.T) {
	got := formatSearchSourceErrors(
		[]string{"netease", "local", "qq", "netease"},
		map[string]string{
			"qq":      "qq timeout",
			"netease": "netease unavailable",
			"local":   "local scan failed",
		},
	)
	want := "部分平台搜索失败: 网易云音乐: netease unavailable；QQ音乐: qq timeout"
	if got != want {
		t.Fatalf("formatSearchSourceErrors() = %q, want %q", got, want)
	}
}

func TestFormatSearchSourceErrorsSingleAndTruncated(t *testing.T) {
	got := formatSearchSourceErrors(
		[]string{"netease"},
		map[string]string{"netease": strings.Repeat("x", 300)},
	)
	if !strings.HasPrefix(got, "搜索失败: 网易云音乐: ") {
		t.Fatalf("formatSearchSourceErrors() = %q", got)
	}
	if !strings.HasSuffix(got, "…") {
		t.Fatalf("formatSearchSourceErrors() did not truncate: %q", got)
	}
	if len([]rune(got)) > 240 {
		t.Fatalf("formatSearchSourceErrors() result is too long: %d", len([]rune(got)))
	}
}

func TestFormatSearchSourceErrorsEmpty(t *testing.T) {
	if got := formatSearchSourceErrors([]string{"netease"}, nil); got != "" {
		t.Fatalf("formatSearchSourceErrors() = %q, want empty", got)
	}
}
