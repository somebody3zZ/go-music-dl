//go:build windows

package instance

import (
	"os"

	"golang.org/x/sys/windows"
)

// 锁加在文件第 1024 字节处，而不是第 0 字节：这样其他进程仍能读取开头的
// PID 文本（Windows 的文件锁会阻止别人读被锁的那一段）。
const lockOffset = 1024

func lockOverlapped() *windows.Overlapped {
	return &windows.Overlapped{Offset: lockOffset}
}

// lockFile 用 Windows 文件锁做进程间互斥：同一进程再开一个句柄也会被拒绝，
// 进程异常退出时锁会随句柄关闭自动释放，不会留下死锁文件。
func lockFile(file *os.File) error {
	return windows.LockFileEx(
		windows.Handle(file.Fd()),
		windows.LOCKFILE_EXCLUSIVE_LOCK|windows.LOCKFILE_FAIL_IMMEDIATELY,
		0,
		1,
		0,
		lockOverlapped(),
	)
}

func unlockFile(file *os.File) error {
	return windows.UnlockFileEx(
		windows.Handle(file.Fd()),
		0,
		1,
		0,
		lockOverlapped(),
	)
}
