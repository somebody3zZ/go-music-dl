//go:build !portable

package main

// prepareRuntime is a no-op in the regular build: no arguments still starts
// the TUI, and nothing is extracted or embedded.
func prepareRuntime() {}
