package core

import (
	"encoding/json"
	"os"
	"path/filepath"
	"reflect"
	"sync"
	"testing"
)

func resetConfigStateForTest() {
	if configDB != nil {
		if sqlDB, err := configDB.DB(); err == nil {
			_ = sqlDB.Close()
		}
	}
	configDB = nil
	configInitErr = nil
	configInit = sync.Once{}

	CM.mu.Lock()
	CM.cookies = make(map[string]string)
	CM.mu.Unlock()
}

func TestCookieManagerMigratesLegacyJSONAndPersistsToSQLite(t *testing.T) {
	baseDir := t.TempDir()
	t.Setenv("MUSIC_DL_CONFIG_DB", filepath.Join(baseDir, "data", "settings.db"))
	t.Setenv("MUSIC_DL_COOKIE_FILE", filepath.Join(baseDir, "data", "cookies.json"))
	resetConfigStateForTest()
	t.Cleanup(resetConfigStateForTest)

	if err := os.MkdirAll(filepath.Join(baseDir, "data"), 0755); err != nil {
		t.Fatalf("mkdir data: %v", err)
	}

	legacy := map[string]string{
		"netease": "foo=bar",
		"qq":      "uin=123",
	}
	raw, err := json.Marshal(legacy)
	if err != nil {
		t.Fatalf("marshal legacy cookies: %v", err)
	}
	if err := os.WriteFile(filepath.Join(baseDir, "data", "cookies.json"), raw, 0644); err != nil {
		t.Fatalf("write legacy cookies: %v", err)
	}

	CM.Load()
	if got := CM.GetAll(); !reflect.DeepEqual(got, legacy) {
		t.Fatalf("loaded cookies mismatch\ngot:  %#v\nwant: %#v", got, legacy)
	}

	CM.SetAll(map[string]string{
		"netease": "foo=updated",
		"qq":      "",
		"qq_wx":   "token=456",
	})
	CM.Save()

	resetConfigStateForTest()
	CM.Load()

	want := map[string]string{
		"netease": "foo=updated",
		"qq_wx":   "token=456",
	}
	if got := CM.GetAll(); !reflect.DeepEqual(got, want) {
		t.Fatalf("reloaded cookies mismatch\ngot:  %#v\nwant: %#v", got, want)
	}

	if _, err := os.Stat(filepath.Join(baseDir, "data", "settings.db")); err != nil {
		t.Fatalf("expected sqlite db to exist: %v", err)
	}
}

func TestWebSettingsDefaultAndPersist(t *testing.T) {
	baseDir := t.TempDir()
	t.Setenv("MUSIC_DL_CONFIG_DB", filepath.Join(baseDir, "data", "settings.db"))
	t.Setenv("MUSIC_DL_COOKIE_FILE", filepath.Join(baseDir, "data", "cookies.json"))
	resetConfigStateForTest()
	t.Cleanup(resetConfigStateForTest)

	defaults := GetWebSettings()
	if !defaults.EmbedDownload {
		t.Fatalf("default EmbedDownload should be true")
	}
	if defaults.DownloadToLocal {
		t.Fatalf("default DownloadToLocal should be false")
	}
	if defaults.DownloadLyricsToLocal {
		t.Fatalf("default DownloadLyricsToLocal should be false")
	}
	if defaults.DownloadDir != normalizeWebDownloadDir(DefaultWebDownloadDir) {
		t.Fatalf("default DownloadDir mismatch: got %q want %q", defaults.DownloadDir, normalizeWebDownloadDir(DefaultWebDownloadDir))
	}
	if defaults.DownloadFilenameTemplate != DefaultDownloadFilenameTemplate {
		t.Fatalf("default DownloadFilenameTemplate mismatch: got %q want %q", defaults.DownloadFilenameTemplate, DefaultDownloadFilenameTemplate)
	}
	if defaults.DefaultAudioQuality != DefaultAudioQuality {
		t.Fatalf("default DefaultAudioQuality mismatch: got %q want %q", defaults.DefaultAudioQuality, DefaultAudioQuality)
	}
	if defaults.WebDAVEnabled {
		t.Fatalf("default WebDAVEnabled should be false")
	}
	if defaults.WebDAVURL != "" {
		t.Fatalf("default WebDAVURL should be empty")
	}
	if defaults.WebDAVDir != DefaultWebDAVDir {
		t.Fatalf("default WebDAVDir mismatch: got %q want %q", defaults.WebDAVDir, DefaultWebDAVDir)
	}
	if defaults.WebPageSize != DefaultWebPageSize {
		t.Fatalf("default WebPageSize mismatch: got %d want %d", defaults.WebPageSize, DefaultWebPageSize)
	}
	if defaults.CliPageSize != DefaultCLIPageSize {
		t.Fatalf("default CliPageSize mismatch: got %d want %d", defaults.CliPageSize, DefaultCLIPageSize)
	}
	if defaults.CliPageSize != 20 {
		t.Fatalf("default CliPageSize should be 20: got %d", defaults.CliPageSize)
	}
	if defaults.DownloadConcurrency != DefaultWebConcurrency {
		t.Fatalf("default DownloadConcurrency mismatch: got %d want %d", defaults.DownloadConcurrency, DefaultWebConcurrency)
	}
	if defaults.DownloadTipDuration != DefaultDownloadTipDuration {
		t.Fatalf("default DownloadTipDuration mismatch: got %d want %d", defaults.DownloadTipDuration, DefaultDownloadTipDuration)
	}
	if !defaults.AutoCheckUpdate {
		t.Fatalf("default AutoCheckUpdate should be true")
	}
	if !defaults.AutoSwitchInvalidSources {
		t.Fatalf("default AutoSwitchInvalidSources should be true")
	}
	if defaults.FilterVersionKeywords || defaults.FilterShortTracks {
		t.Fatalf("default search filters should be disabled: %#v", defaults)
	}
	if defaults.VersionFilterKeywords != "Live, Remix, Demo" {
		t.Fatalf("default VersionFilterKeywords mismatch: %q", defaults.VersionFilterKeywords)
	}
	if !defaults.NormalizeChineseVariants {
		t.Fatal("default NormalizeChineseVariants should be true")
	}
	if defaults.UpdateRepoURL != DefaultUpdateRepoURL {
		t.Fatalf("default UpdateRepoURL mismatch: got %q want %q", defaults.UpdateRepoURL, DefaultUpdateRepoURL)
	}
	if defaults.GithubProxyEnabled {
		t.Fatalf("default GithubProxyEnabled should be false")
	}
	if defaults.GithubProxyURL != DefaultGithubProxyURL {
		t.Fatalf("default GithubProxyURL mismatch: got %q want %q", defaults.GithubProxyURL, DefaultGithubProxyURL)
	}
	if defaults.VgChangeCover {
		t.Fatalf("default VgChangeCover should be false")
	}
	if defaults.VgChangeAudio {
		t.Fatalf("default VgChangeAudio should be false")
	}
	if defaults.VgChangeLyric {
		t.Fatalf("default VgChangeLyric should be false")
	}
	if defaults.VgExportVideo {
		t.Fatalf("default VgExportVideo should be false")
	}

	if err := SaveWebSettings(WebSettings{
		EmbedDownload:            true,
		DownloadToLocal:          true,
		DownloadLyricsToLocal:    true,
		DownloadDir:              "",
		DownloadFilenameTemplate: "{artist} - {name}.{ext}",
		WebDAVEnabled:            true,
		WebDAVURL:                "http://127.0.0.1:18080/dav",
		WebDAVUsername:           "test",
		WebDAVPassword:           "123456",
		WebDAVDir:                "music",
		WebPageSize:              100,
		CliPageSize:              120,
		DownloadConcurrency:      5,
		DownloadTipDuration:      15,
		DefaultAudioQuality:      "MASTER",
		AutoCheckUpdate:          false,
		AutoSwitchInvalidSources: false,
		FilterVersionKeywords:    true,
		VersionFilterKeywords:    "Live; Demo",
		FilterShortTracks:        true,
		NormalizeChineseVariants: true,
		UpdateRepoURL:            "https://github.com/example/fork",
		GithubProxyEnabled:       true,
		GithubProxyURL:           "https://gh-proxy.com/",
		VgChangeCover:            true,
		VgChangeAudio:            true,
		VgChangeLyric:            true,
		VgExportVideo:            true,
	}); err != nil {
		t.Fatalf("save web settings: %v", err)
	}

	got := GetWebSettings()
	want := WebSettings{
		EmbedDownload:            true,
		DownloadToLocal:          true,
		DownloadLyricsToLocal:    true,
		DownloadDir:              normalizeWebDownloadDir(DefaultWebDownloadDir),
		DownloadFilenameTemplate: "{artist} - {name}.{ext}",
		WebDAVEnabled:            true,
		WebDAVURL:                "http://127.0.0.1:18080/dav",
		WebDAVUsername:           "test",
		WebDAVPassword:           "123456",
		WebDAVDir:                "music",
		WebPageSize:              100,
		CliPageSize:              120,
		DownloadConcurrency:      5,
		DownloadTipDuration:      15,
		DefaultAudioQuality:      "master",
		AudioQualityDefaults:     defaultAudioQualityDefaults(),
		AutoCheckUpdate:          false,
		AutoSwitchInvalidSources: false,
		FilterVersionKeywords:    true,
		VersionFilterKeywords:    "Live; Demo",
		FilterShortTracks:        true,
		NormalizeChineseVariants: true,
		UpdateRepoURL:            "https://github.com/example/fork",
		GithubProxyEnabled:       true,
		GithubProxyURL:           "https://gh-proxy.com/",
		VgChangeCover:            true,
		VgChangeAudio:            true,
		VgChangeLyric:            true,
		VgExportVideo:            true,
		ThemeMode:                DefaultThemeMode,
		AccentColor:              DefaultAccentColor,
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("saved settings mismatch\ngot:  %#v\nwant: %#v", got, want)
	}

	customDir := filepath.Join("downloads", "custom")
	if err := SaveWebSettings(WebSettings{
		DownloadDir: customDir,
	}); err != nil {
		t.Fatalf("save custom download dir: %v", err)
	}

	got = GetWebSettings()
	if got.DownloadDir != normalizeWebDownloadDir(customDir) {
		t.Fatalf("custom download dir mismatch: got %q want %q", got.DownloadDir, normalizeWebDownloadDir(customDir))
	}
	if got.DownloadFilenameTemplate != DefaultDownloadFilenameTemplate {
		t.Fatalf("custom save should fallback DownloadFilenameTemplate to default: got %q want %q", got.DownloadFilenameTemplate, DefaultDownloadFilenameTemplate)
	}
	if got.DownloadLyricsToLocal {
		t.Fatalf("custom save should fallback DownloadLyricsToLocal to default false: %#v", got)
	}
	if got.WebPageSize != DefaultWebPageSize {
		t.Fatalf("custom save should fallback WebPageSize to default: got %d want %d", got.WebPageSize, DefaultWebPageSize)
	}
	if got.CliPageSize != DefaultCLIPageSize {
		t.Fatalf("custom save should fallback CliPageSize to default: got %d want %d", got.CliPageSize, DefaultCLIPageSize)
	}
	if got.DownloadConcurrency != DefaultWebConcurrency {
		t.Fatalf("custom save should fallback DownloadConcurrency to default: got %d want %d", got.DownloadConcurrency, DefaultWebConcurrency)
	}
	if got.DefaultAudioQuality != DefaultAudioQuality {
		t.Fatalf("custom save should fallback DefaultAudioQuality to default: got %q want %q", got.DefaultAudioQuality, DefaultAudioQuality)
	}
	if got.DownloadTipDuration != DefaultDownloadTipDuration {
		t.Fatalf("custom save should fallback DownloadTipDuration to default: got %d want %d", got.DownloadTipDuration, DefaultDownloadTipDuration)
	}
	if got.AutoCheckUpdate {
		t.Fatalf("custom save should keep AutoCheckUpdate false when omitted: %#v", got)
	}
	if got.AutoSwitchInvalidSources {
		t.Fatalf("custom save should keep AutoSwitchInvalidSources false when omitted: %#v", got)
	}
	if got.UpdateRepoURL != DefaultUpdateRepoURL {
		t.Fatalf("custom save should fallback UpdateRepoURL to default: got %q want %q", got.UpdateRepoURL, DefaultUpdateRepoURL)
	}
	if got.GithubProxyEnabled {
		t.Fatalf("custom save should fallback GithubProxyEnabled to default false: %#v", got)
	}
	if got.GithubProxyURL != DefaultGithubProxyURL {
		t.Fatalf("custom save should fallback GithubProxyURL to default: got %q want %q", got.GithubProxyURL, DefaultGithubProxyURL)
	}
	if got.VgChangeCover || got.VgChangeAudio || got.VgChangeLyric || got.VgExportVideo {
		t.Fatalf("custom save should fallback video generator settings to default false: %#v", got)
	}

	absoluteDir := filepath.Join(baseDir, "downloads", "absolute")
	if err := SaveWebSettings(WebSettings{
		DownloadDir: absoluteDir,
	}); err != nil {
		t.Fatalf("save absolute download dir: %v", err)
	}

	got = GetWebSettings()
	if got.DownloadDir != filepath.Clean(absoluteDir) {
		t.Fatalf("absolute download dir mismatch: got %q want %q", got.DownloadDir, filepath.Clean(absoluteDir))
	}
}

func TestWebSettingsLegacyPayloadUsesCurrentSwitchDefaults(t *testing.T) {
	baseDir := t.TempDir()
	t.Setenv("MUSIC_DL_CONFIG_DB", filepath.Join(baseDir, "data", "settings.db"))
	t.Setenv("MUSIC_DL_COOKIE_FILE", filepath.Join(baseDir, "data", "cookies.json"))
	resetConfigStateForTest()
	t.Cleanup(resetConfigStateForTest)

	legacySettings := map[string]any{
		"downloadDir":     DefaultWebDownloadDir,
		"autoCheckUpdate": true,
	}
	data, err := json.Marshal(legacySettings)
	if err != nil {
		t.Fatalf("marshal legacy settings: %v", err)
	}
	if err := ensureConfigDB(); err != nil {
		t.Fatalf("ensure config db: %v", err)
	}
	if err := configDB.Save(&configKV{Key: webSettingsKey, Value: string(data)}).Error; err != nil {
		t.Fatalf("save legacy settings: %v", err)
	}

	got := GetWebSettings()
	if !got.AutoSwitchInvalidSources {
		t.Fatalf("legacy settings should default AutoSwitchInvalidSources to true: %#v", got)
	}
	if got.DownloadLyricsToLocal {
		t.Fatalf("legacy settings should default DownloadLyricsToLocal to false: %#v", got)
	}
	if got.ThemeMode != DefaultThemeMode || got.AccentColor != DefaultAccentColor {
		t.Fatalf("legacy settings should receive appearance defaults: %#v", got)
	}
	if got.DefaultAudioQuality != DefaultAudioQuality {
		t.Fatalf("legacy settings should receive audio quality default: %#v", got)
	}
}

func TestDefaultAudioQualityNormalization(t *testing.T) {
	tests := []struct {
		input string
		want  string
	}{
		{input: "", want: DefaultAudioQuality},
		{input: "320k", want: "high"},
		{input: "FLAC", want: "lossless"},
		{input: "auto", want: "auto"},
		{input: "invalid", want: DefaultAudioQuality},
	}
	for _, test := range tests {
		if got := normalizeDefaultAudioQuality(test.input); got != test.want {
			t.Fatalf("normalizeDefaultAudioQuality(%q) = %q, want %q", test.input, got, test.want)
		}
	}
}

func TestDefaultAudioQualityIncludesEveryQualitySource(t *testing.T) {
	defaults := defaultAudioQualityDefaults()
	for _, source := range audioQualitySourceNames {
		if _, ok := defaults[source]; !ok {
			t.Fatalf("default audio quality is missing source %q", source)
		}
	}
}

func TestWebSettingsAppearanceNormalizationAndPersist(t *testing.T) {
	baseDir := t.TempDir()
	t.Setenv("MUSIC_DL_CONFIG_DB", filepath.Join(baseDir, "data", "settings.db"))
	t.Setenv("MUSIC_DL_COOKIE_FILE", filepath.Join(baseDir, "data", "cookies.json"))
	resetConfigStateForTest()
	t.Cleanup(resetConfigStateForTest)

	normalized := normalizeWebSettings(WebSettings{
		ThemeMode:   "SYSTEM",
		AccentColor: " #AABBCC ",
	})
	if normalized.ThemeMode != "system" || normalized.AccentColor != "#aabbcc" {
		t.Fatalf("appearance normalization mismatch: %#v", normalized)
	}

	invalid := normalizeWebSettings(WebSettings{
		ThemeMode:   "sepia",
		AccentColor: "red;display:none",
	})
	if invalid.ThemeMode != DefaultThemeMode || invalid.AccentColor != DefaultAccentColor {
		t.Fatalf("invalid appearance should fall back to defaults: %#v", invalid)
	}

	if err := SaveWebSettings(normalized); err != nil {
		t.Fatalf("save appearance settings: %v", err)
	}
	got := GetWebSettings()
	if got.ThemeMode != "system" || got.AccentColor != "#aabbcc" {
		t.Fatalf("saved appearance mismatch: %#v", got)
	}
}

func TestWebSettingsPreservesWebDAVPasswordWhenOmitted(t *testing.T) {
	baseDir := t.TempDir()
	t.Setenv("MUSIC_DL_CONFIG_DB", filepath.Join(baseDir, "data", "settings.db"))
	t.Setenv("MUSIC_DL_COOKIE_FILE", filepath.Join(baseDir, "data", "cookies.json"))
	resetConfigStateForTest()
	t.Cleanup(resetConfigStateForTest)

	if err := SaveWebSettings(WebSettings{
		WebDAVEnabled:  true,
		WebDAVURL:      "http://127.0.0.1:18080/dav",
		WebDAVUsername: "test",
		WebDAVPassword: "secret",
		WebDAVDir:      "music",
	}); err != nil {
		t.Fatalf("save initial webdav settings: %v", err)
	}

	if err := SaveWebSettings(WebSettings{
		WebDAVEnabled: true,
		WebDAVURL:     "http://127.0.0.1:18080/dav",
	}); err != nil {
		t.Fatalf("save webdav settings without password: %v", err)
	}

	got := GetWebSettings()
	if got.WebDAVPassword != "secret" {
		t.Fatalf("WebDAVPassword should be preserved when omitted: got %q", got.WebDAVPassword)
	}
}

func TestWebAuthSettingsDefaultAndPersist(t *testing.T) {
	baseDir := t.TempDir()
	t.Setenv("MUSIC_DL_CONFIG_DB", filepath.Join(baseDir, "data", "settings.db"))
	t.Setenv("MUSIC_DL_COOKIE_FILE", filepath.Join(baseDir, "data", "cookies.json"))
	resetConfigStateForTest()
	t.Cleanup(resetConfigStateForTest)

	defaults, err := GetWebAuthSettings()
	if err != nil {
		t.Fatalf("get default auth settings: %v", err)
	}
	if defaults.Username != DefaultWebAuthUsername {
		t.Fatalf("default Username = %q, want %q", defaults.Username, DefaultWebAuthUsername)
	}
	if defaults.PasswordHash != "" {
		t.Fatalf("default PasswordHash should be empty")
	}
	if defaults.SessionSecret != "" {
		t.Fatalf("default SessionSecret should be empty")
	}

	want := WebAuthSettings{
		Username:      "owner",
		PasswordHash:  "bcrypt-hash",
		SessionSecret: "session-secret",
	}
	if err := SaveWebAuthSettings(want); err != nil {
		t.Fatalf("save auth settings: %v", err)
	}

	got, err := GetWebAuthSettings()
	if err != nil {
		t.Fatalf("get saved auth settings: %v", err)
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("saved auth settings mismatch\ngot:  %#v\nwant: %#v", got, want)
	}

	if err := SaveWebAuthSettings(WebAuthSettings{}); err != nil {
		t.Fatalf("save empty auth settings: %v", err)
	}
	got, err = GetWebAuthSettings()
	if err != nil {
		t.Fatalf("get normalized auth settings: %v", err)
	}
	if got.Username != DefaultWebAuthUsername {
		t.Fatalf("normalized Username = %q, want %q", got.Username, DefaultWebAuthUsername)
	}
}
