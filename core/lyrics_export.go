package core

import (
	"regexp"
	"strings"
)

var (
	lrcTimingTokenRe     = regexp.MustCompile(`\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]`)
	lrcTimingLineStartRe = regexp.MustCompile(`^(?:\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\])+`)
	lrcMetadataLineRe    = regexp.MustCompile(`^\[[A-Za-z][A-Za-z0-9_-]*:[^\]]*\]$`)
)

// StandardLRCForExport converts provider-specific karaoke timing into a
// conservative line-based LRC suitable for local music players. It preserves
// metadata, translations, valid repeated leading timestamps, and line order.
func StandardLRCForExport(raw string) string {
	raw = strings.TrimPrefix(raw, "\uFEFF")
	if strings.TrimSpace(raw) == "" {
		return ""
	}

	raw = strings.ReplaceAll(raw, "\r\n", "\n")
	raw = strings.ReplaceAll(raw, "\r", "\n")
	lines := make([]string, 0, strings.Count(raw, "\n")+1)
	for _, rawLine := range strings.Split(raw, "\n") {
		line := strings.TrimSpace(rawLine)
		if line == "" {
			continue
		}
		if lrcMetadataLineRe.MatchString(line) {
			lines = append(lines, line)
			continue
		}

		start := lrcTimingLineStartRe.FindString(line)
		if start == "" {
			// Keep non-timestamped text rather than silently discarding content.
			lines = append(lines, line)
			continue
		}
		text := lrcTimingTokenRe.ReplaceAllString(line[len(start):], "")
		text = strings.TrimSpace(text)
		lines = append(lines, start+text)
	}
	if len(lines) == 0 {
		return ""
	}
	return strings.Join(lines, "\r\n") + "\r\n"
}

func appendDownloadWarning(current, next string) string {
	current = strings.TrimSpace(current)
	next = strings.TrimSpace(next)
	if current == "" {
		return next
	}
	if next == "" {
		return current
	}
	return current + "; " + next
}
