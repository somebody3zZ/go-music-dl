// Package portable implements runtime setup for the single-file portable build.
//
// Everything in this package is compiled only with the "portable" build tag.
// The regular build (go build ./cmd/music-dl) does not include any of it, so
// the normal binary carries no embedded ffmpeg and keeps the TUI as its
// no-argument default.
package portable
