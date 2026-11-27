//go:build portable

package portable

import (
	_ "embed"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// The bundled ffmpeg is staged by build-portable.cmd before the build and is
// never committed (see .gitignore).
//
//go:embed assets/ffmpeg.exe
var ffmpegBinary []byte

// License documents shipped inside the exe and released next to it so that a
// single-file distribution still carries its notices.
//
//go:embed assets/LICENSE
var licenseText []byte

//go:embed assets/SOURCE.txt
var sourceText []byte

//go:embed assets/THIRD-PARTY-NOTICES.txt
var noticesText []byte

const ffmpegEnvName = "MUSIC_DL_FFMPEG"

// Prepare makes the portable build self-contained:
//
//   - when the system temp directory is not writable it falls back to
//     <exe dir>\data\tmp;
//   - it releases the embedded license documents to <exe dir>\data\licenses;
//   - it points MUSIC_DL_FFMPEG at a usable ffmpeg (environment override,
//     an ffmpeg.exe next to the binary, or the embedded copy extracted to
//     <exe dir>\data\tmp\ffmpeg.exe).
//
// It is best-effort: a failure never prevents the application from starting.
// Help and version invocations are left untouched so that asking for --help
// does not unpack a 130 MB binary.
func Prepare() {
	if isInfoOnlyInvocation(os.Args[1:]) {
		return
	}

	exeDir := executableDir()
	ensureLocalTempDir(exeDir)

	if err := releaseLicenses(exeDir); err != nil {
		fmt.Fprintf(os.Stderr, "portable: release license files: %v\n", err)
	}
	if err := installFFmpeg(exeDir); err != nil {
		fmt.Fprintf(os.Stderr, "portable: use embedded ffmpeg: %v\n", err)
	}
}

// isInfoOnlyInvocation reports whether the command only prints help, version,
// or shell completion. Those paths never need ffmpeg or the notice files.
func isInfoOnlyInvocation(args []string) bool {
	for _, arg := range args {
		switch arg {
		case "-h", "--help", "help", "-v", "--version", "completion":
			return true
		}
		if strings.HasPrefix(arg, "--help=") || strings.HasPrefix(arg, "--version=") {
			return true
		}
	}
	return false
}

// executableDir returns the directory that contains the running executable.
func executableDir() string {
	exe, err := os.Executable()
	if err != nil {
		if wd, wdErr := os.Getwd(); wdErr == nil {
			return wd
		}
		return "."
	}
	if resolved, resolveErr := filepath.EvalSymlinks(exe); resolveErr == nil {
		exe = resolved
	}
	return filepath.Dir(exe)
}

// ensureLocalTempDir checks that os.TempDir is writable and otherwise points
// TEMP/TMP at <exe dir>\data\tmp so that the process and its children (ffmpeg,
// download queue) keep working on locked-down machines.
func ensureLocalTempDir(exeDir string) {
	if dirWritable(os.TempDir()) {
		return
	}

	local := filepath.Join(exeDir, "data", "tmp")
	if err := os.MkdirAll(local, 0o755); err != nil {
		fmt.Fprintf(os.Stderr, "portable: system temp is not writable and %s cannot be created: %v\n", local, err)
		return
	}
	if !dirWritable(local) {
		fmt.Fprintf(os.Stderr, "portable: system temp is not writable and %s is not writable either\n", local)
		return
	}

	_ = os.Setenv("TEMP", local)
	_ = os.Setenv("TMP", local)
	fmt.Printf("Portable: system temp is not writable, using %s\n", local)
}

func dirWritable(dir string) bool {
	if strings.TrimSpace(dir) == "" {
		return false
	}
	file, err := os.CreateTemp(dir, "music-dl-temp-*.tmp")
	if err != nil {
		return false
	}
	name := file.Name()
	_ = file.Close()
	_ = os.Remove(name)
	return true
}

// releaseLicenses writes the embedded notices once, skipping files that are
// already present with the expected size.
func releaseLicenses(exeDir string) error {
	dir := filepath.Join(exeDir, "data", "licenses")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}

	files := []struct {
		name string
		data []byte
	}{
		{"LICENSE", licenseText},
		{"SOURCE.txt", sourceText},
		{"THIRD-PARTY-NOTICES.txt", noticesText},
	}
	for _, file := range files {
		if err := writeIfChanged(filepath.Join(dir, file.name), file.data); err != nil {
			return err
		}
	}
	return nil
}

func writeIfChanged(path string, data []byte) error {
	if info, err := os.Stat(path); err == nil && info.Size() == int64(len(data)) {
		return nil
	}
	return os.WriteFile(path, data, 0o644)
}

// installFFmpeg resolves MUSIC_DL_FFMPEG without overriding an explicit user
// setting: environment first, then an ffmpeg.exe sitting next to the exe, and
// finally the embedded copy extracted under the application data directory.
func installFFmpeg(exeDir string) error {
	if strings.TrimSpace(os.Getenv(ffmpegEnvName)) != "" {
		return nil
	}

	beside := filepath.Join(exeDir, "ffmpeg.exe")
	if info, err := os.Stat(beside); err == nil && !info.IsDir() {
		return os.Setenv(ffmpegEnvName, beside)
	}

	target := filepath.Join(exeDir, "data", "tmp", "ffmpeg.exe")
	if info, err := os.Stat(target); err == nil && info.Size() == int64(len(ffmpegBinary)) {
		return os.Setenv(ffmpegEnvName, target)
	}

	if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
		return err
	}
	fmt.Printf("Portable: extracting bundled ffmpeg to %s (first run)...\n", target)
	if err := writeExecutable(target, ffmpegBinary); err != nil {
		return err
	}
	return os.Setenv(ffmpegEnvName, target)
}

// writeExecutable writes through a temporary file so a crashed or concurrent
// first run never leaves a truncated ffmpeg.exe behind.
func writeExecutable(target string, data []byte) error {
	partial := target + ".partial"
	_ = os.Remove(partial)
	if err := os.WriteFile(partial, data, 0o755); err != nil {
		return err
	}
	_ = os.Remove(target)
	if err := os.Rename(partial, target); err != nil {
		_ = os.Remove(partial)
		return err
	}
	return nil
}
