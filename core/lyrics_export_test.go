package core

import "testing"

func TestStandardLRCForExport(t *testing.T) {
	raw := "\uFEFF[ti:test]\r\n" +
		"[00:01.00]你[00:01.50]好[00:02.00]\n" +
		"[00:01.00]hello[00:02.00]\r" +
		"[00:03.00][00:10.00]世界[00:04.00]"
	want := "[ti:test]\r\n" +
		"[00:01.00]你好\r\n" +
		"[00:01.00]hello\r\n" +
		"[00:03.00][00:10.00]世界\r\n"

	if got := StandardLRCForExport(raw); got != want {
		t.Fatalf("StandardLRCForExport() mismatch\ngot:  %q\nwant: %q", got, want)
	}
}
