package core

import (
	"reflect"
	"testing"
)

func TestAlbumFactoriesAndSourceList(t *testing.T) {
	supported := []string{"netease", "qq"}
	for _, source := range supported {
		if fn := GetAlbumSearchFunc(source); fn == nil {
			t.Fatalf("GetAlbumSearchFunc(%q) returned nil", source)
		}
		if fn := GetAlbumDetailFunc(source); fn == nil {
			t.Fatalf("GetAlbumDetailFunc(%q) returned nil", source)
		}
		if fn := GetParseAlbumFunc(source); fn == nil {
			t.Fatalf("GetParseAlbumFunc(%q) returned nil", source)
		}
	}

	if got := GetAlbumSourceNames(); !reflect.DeepEqual(got, supported) {
		t.Fatalf("GetAlbumSourceNames() = %v, want %v", got, supported)
	}
}

func TestPlaylistFactoriesAndSourceList(t *testing.T) {
	supported := []string{"netease", "qq"}
	for _, source := range supported {
		if fn := GetPlaylistSearchFunc(source); fn == nil {
			t.Fatalf("GetPlaylistSearchFunc(%q) returned nil", source)
		}
		if fn := GetPlaylistDetailFunc(source); fn == nil {
			t.Fatalf("GetPlaylistDetailFunc(%q) returned nil", source)
		}
		if fn := GetParsePlaylistFunc(source); fn == nil {
			t.Fatalf("GetParsePlaylistFunc(%q) returned nil", source)
		}
	}

	if got := GetPlaylistSourceNames(); !reflect.DeepEqual(got, supported) {
		t.Fatalf("GetPlaylistSourceNames() = %v, want %v", got, supported)
	}
}

func TestUserPlaylistFactoriesAndSourceList(t *testing.T) {
	supported := []string{"netease", "qq"}
	for _, source := range supported {
		if fn := GetUserPlaylistsFunc(source); fn == nil {
			t.Fatalf("GetUserPlaylistsFunc(%q) returned nil", source)
		}
	}

	if got := GetUserPlaylistSourceNames(); !reflect.DeepEqual(got, supported) {
		t.Fatalf("GetUserPlaylistSourceNames() = %v, want %v", got, supported)
	}
}

func TestGetOriginalLinkSupportsAlbums(t *testing.T) {
	tests := []struct {
		source string
		id     string
		want   string
	}{
		{source: "netease", id: "123", want: "https://music.163.com/#/album?id=123"},
		{source: "qq", id: "abc", want: "https://y.qq.com/n/ryqq/albumDetail/abc"},
	}

	for _, tt := range tests {
		if got := GetOriginalLink(tt.source, tt.id, "album"); got != tt.want {
			t.Fatalf("GetOriginalLink(%q, %q, album) = %q, want %q", tt.source, tt.id, got, tt.want)
		}
	}
}

func TestGetOriginalLinkSupportsPlaylists(t *testing.T) {
	tests := []struct {
		source string
		id     string
		want   string
	}{
		{source: "netease", id: "123", want: "https://music.163.com/#/playlist?id=123"},
		{source: "qq", id: "abc", want: "https://y.qq.com/n/ryqq/playlist/abc"},
	}

	for _, tt := range tests {
		if got := GetOriginalLink(tt.source, tt.id, "playlist"); got != tt.want {
			t.Fatalf("GetOriginalLink(%q, %q, playlist) = %q, want %q", tt.source, tt.id, got, tt.want)
		}
	}
}

func TestDetectSourceSupportsKnownLinks(t *testing.T) {
	tests := []struct {
		link string
		want string
	}{
		{link: "https://music.163.com/#/song?id=123", want: "netease"},
		{link: "https://y.qq.com/n/ryqq/songDetail/abc", want: "qq"},
		{link: "https://example.com/unknown", want: ""},
	}

	for _, tt := range tests {
		if got := DetectSource(tt.link); got != tt.want {
			t.Fatalf("DetectSource(%q) = %q, want %q", tt.link, got, tt.want)
		}
	}
}
