package core

import (
	"reflect"
	"testing"
)

func TestPlaylistCategoryFactoriesAndSourceList(t *testing.T) {
	supported := []string{"netease", "qq"}
	if got := GetPlaylistCategorySourceNames(); !reflect.DeepEqual(got, supported) {
		t.Fatalf("GetPlaylistCategorySourceNames() = %v, want %v", got, supported)
	}

	for _, source := range supported {
		if fn := GetPlaylistCategoriesFunc(source); fn == nil {
			t.Fatalf("GetPlaylistCategoriesFunc(%q) returned nil", source)
		}
		if fn := GetCategoryPlaylistsFunc(source); fn == nil {
			t.Fatalf("GetCategoryPlaylistsFunc(%q) returned nil", source)
		}
	}

	for _, source := range GetPlaylistSourceNames() {
		skip := false
		for _, item := range supported {
			if item == source {
				skip = true
				break
			}
		}
		if skip {
			continue
		}
		if fn := GetPlaylistCategoriesFunc(source); fn != nil {
			t.Fatalf("GetPlaylistCategoriesFunc(%q) = non-nil, want nil", source)
		}
		if fn := GetCategoryPlaylistsFunc(source); fn != nil {
			t.Fatalf("GetCategoryPlaylistsFunc(%q) = non-nil, want nil", source)
		}
	}
}
