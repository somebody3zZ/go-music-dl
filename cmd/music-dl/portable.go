//go:build portable

package main

import (
	"os"

	"github.com/guohuiyuan/go-music-dl/internal/portable"
	"github.com/spf13/cobra"
)

// prepareRuntime turns a bare double-click into the web UI: with no arguments
// the portable build launches "web" (which also opens the browser) instead of
// the TUI. Any explicit argument or subcommand keeps the normal behaviour.
//
// It also disables cobra's "mousetrap": by default cobra detects a launch from
// explorer.exe and replaces everything with a "This is a command line tool"
// splash, which would make a double-click exit immediately. Emptying the help
// text turns that off (see cobra.MousetrapHelpText).
func prepareRuntime() {
	cobra.MousetrapHelpText = ""
	if len(os.Args) == 1 {
		os.Args = append(os.Args, "web")
	}
	portable.Prepare()
}
