//go:build !windows

package instance

import "os"

// 本项目只发 Windows 版本；其他平台编译时退化为不互斥，保证能构建。
func lockFile(file *os.File) error { return nil }

func unlockFile(file *os.File) error { return nil }
