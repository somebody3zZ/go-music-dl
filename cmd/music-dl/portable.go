//go:build portable

package main

import (
	"os"

	"github.com/guohuiyuan/go-music-dl/internal/portable"
)

// prepareRuntime turns a bare double-click into the web UI: with no arguments
// the portable build launches "web" (which also opens the browser) instead of
// the TUI. Any explicit argument or subcommand keeps the normal behaviour.
func prepareRuntime() {
	if len(os.Args) == 1 {
		os.Args = append(os.Args, "web")
	}
	portable.Prepare()
}
