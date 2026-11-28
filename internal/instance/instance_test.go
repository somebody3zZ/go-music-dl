package instance

import (
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"
)

func TestAcquireIsExclusivePerDataDirectory(t *testing.T) {
	if runtime.GOOS != "windows" {
		t.Skip("互斥实现只在 Windows 生效")
	}

	dbPath := filepath.Join(t.TempDir(), "settings.db")
	first, err := Acquire(dbPath)
	if err != nil {
		t.Fatalf("first acquire: %v", err)
	}

	if second, err := Acquire(dbPath); err == nil {
		_ = second.Release()
		t.Fatal("second acquire should fail while the first lock is held")
	} else if !strings.Contains(err.Error(), "占用") {
		t.Fatalf("second acquire error = %v, want 占用", err)
	}

	content, err := os.ReadFile(LockPath(dbPath))
	if err != nil {
		t.Fatalf("read lock file: %v", err)
	}
	if got := strings.TrimSpace(string(content)); got != strconv.Itoa(os.Getpid()) {
		t.Fatalf("lock file holder = %q, want pid %d", got, os.Getpid())
	}

	if err := first.Release(); err != nil {
		t.Fatalf("release: %v", err)
	}
	if err := first.Release(); err != nil {
		t.Fatalf("second release should be a no-op: %v", err)
	}

	third, err := Acquire(dbPath)
	if err != nil {
		t.Fatalf("acquire after release: %v", err)
	}
	if err := third.Release(); err != nil {
		t.Fatalf("release third: %v", err)
	}
}

func TestLockPathFollowsConfigDatabase(t *testing.T) {
	if got := LockPath("D:/data/settings.db"); got != filepath.Clean("D:/data/settings.db")+".lock" {
		t.Fatalf("LockPath = %q", got)
	}
	if got := LockPath(""); !strings.HasSuffix(got, "settings.db.lock") {
		t.Fatalf("LockPath(empty) = %q", got)
	}
}
