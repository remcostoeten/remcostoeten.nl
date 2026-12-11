#!/usr/bin/env bash
set -euo pipefail

TOOL_DIR="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
CLI="$TOOL_DIR/bin/perf-baseline.mjs"

usage() {
	cat <<'EOF'
Usage: perf.sh <command> [project-dir] [extra perf-baseline flags]

Commands
  before    Build, start the server, measure baseline "before", stop the server
  after     Same for "after", then compare with "before" when it exists
  compare   Compare "before" and "after"
  dry       Show the routes and the plan without measuring

project-dir defaults to the current folder.

Examples
  perf.sh before
  perf.sh after ~/dev/my-app
  perf.sh before . --repeat 5 --har
EOF
}

if [[ $# -lt 1 || "$1" == "-h" || "$1" == "--help" ]]; then
	usage
	exit 0
fi

command="$1"
shift

case "$command" in
	before | after | compare | dry) ;;
	*)
		echo "Unknown command: $command" >&2
		usage >&2
		exit 2
		;;
esac

project_dir="$PWD"
if [[ $# -gt 0 && "$1" != -* ]]; then
	project_dir="$1"
	shift
fi

if [[ ! -d "$project_dir" ]]; then
	echo "Project folder not found: $project_dir" >&2
	exit 2
fi
project_dir="$(cd "$project_dir" && pwd)"

if [[ ! -f "$project_dir/package.json" ]]; then
	echo "No package.json in $project_dir; is this the Next.js project?" >&2
	exit 2
fi

if ! command -v node >/dev/null 2>&1; then
	echo "node is not installed" >&2
	exit 1
fi

if [[ ! -d "$TOOL_DIR/node_modules/lighthouse" ]]; then
	echo "Installing perf-baseline dependencies in $TOOL_DIR"
	if command -v bun >/dev/null 2>&1; then
		(cd "$TOOL_DIR" && bun install)
	else
		(cd "$TOOL_DIR" && npm install)
	fi
fi

run() {
	(cd "$project_dir" && node "$CLI" --project "$project_dir" "$@")
}

measure() {
	local name="$1"
	shift
	local status=0
	run --name "$name" --build --start --screenshots "$@" || status=$?
	if [[ $status -ne 0 && $status -ne 3 ]]; then
		exit "$status"
	fi
	return "$status"
}

case "$command" in
	before)
		measure before "$@" || exit $?
		;;
	after)
		status=0
		measure after "$@" || status=$?
		if [[ -f "$project_dir/timings_refactor/before/summaries/summary.json" ]]; then
			run --dcompare before after
		else
			echo "No \"before\" baseline yet, skipping the comparison."
		fi
		exit "$status"
		;;
	compare)
		run --dcompare before after "$@"
		;;
	dry)
		run --name before --dry-run "$@"
		;;
esac
