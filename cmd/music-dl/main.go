package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/guohuiyuan/go-music-dl/core"
	"github.com/guohuiyuan/go-music-dl/internal/instance"
)

func main() {
	if !isInfoOnlyInvocation(os.Args[1:]) {
		lock, err := instance.Acquire(core.ConfigDBPath())
		if err != nil {
			fmt.Fprintf(os.Stderr, "music-dl 启动失败：%v\n", err)
			fmt.Fprintln(os.Stderr, "请先关闭另一个 music-dl 窗口；或设置 MUSIC_DL_CONFIG_DB 指向独立的数据目录后再启动。")
			os.Exit(1)
		}
		defer func() { _ = lock.Release() }()
	}

	prepareRuntime()
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}

// isInfoOnlyInvocation 让 --help / --version 在已有实例运行时也能用，
// 不会被数据目录锁挡住。
func isInfoOnlyInvocation(args []string) bool {
	for _, arg := range args {
		switch strings.TrimSpace(arg) {
		case "-h", "--help", "help", "-v", "--version":
			return true
		}
	}
	return false
}
