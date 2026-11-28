// Package instance 保证同一个数据目录只被一个 music-dl 进程使用。
//
// 下载队列是「单 worker + SQLite」的实现，两个进程共用同一个
// data\settings.db 时会互相抢任务，表现为任务莫名变成 skipped。
// 这里用配置库旁边的锁文件做互斥，第二个实例直接拒绝启动。
package instance

import (
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

// Lock 是数据目录的独占锁。Release 之后可以再次 Acquire。
type Lock struct {
	path string
	file *os.File
}

// Acquire 对配置库所在目录加独占锁。dbPath 通常是 core.ConfigDBPath()，
// 锁文件是 `<dbPath>.lock`，里面会写入当前进程 PID 便于排查。
func Acquire(dbPath string) (*Lock, error) {
	lockPath := LockPath(dbPath)
	if err := os.MkdirAll(filepath.Dir(lockPath), 0o755); err != nil {
		return nil, err
	}

	file, err := os.OpenFile(lockPath, os.O_CREATE|os.O_RDWR, 0o600)
	if err != nil {
		return nil, err
	}
	if err := lockFile(file); err != nil {
		holder := readHolder(file)
		_ = file.Close()
		if holder != "" {
			return nil, fmt.Errorf("数据目录已被 PID %s 的实例占用", holder)
		}
		return nil, fmt.Errorf("数据目录已被另一个实例占用")
	}

	_ = file.Truncate(0)
	_, _ = file.WriteAt([]byte(strconv.Itoa(os.Getpid())), 0)
	return &Lock{path: lockPath, file: file}, nil
}

// LockPath 返回某个配置库对应的锁文件路径。
func LockPath(dbPath string) string {
	cleaned := strings.TrimSpace(dbPath)
	if cleaned == "" {
		cleaned = filepath.Join("data", "settings.db")
	}
	return filepath.Clean(cleaned) + ".lock"
}

// Release 释放锁。重复调用是安全的。
func (l *Lock) Release() error {
	if l == nil || l.file == nil {
		return nil
	}
	unlockErr := unlockFile(l.file)
	closeErr := l.file.Close()
	l.file = nil
	if unlockErr != nil {
		return unlockErr
	}
	return closeErr
}

func readHolder(file *os.File) string {
	buf := make([]byte, 32)
	n, err := file.ReadAt(buf, 0)
	if err != nil && n == 0 {
		return ""
	}
	return strings.TrimSpace(string(buf[:n]))
}
