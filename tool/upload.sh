#!/usr/bin/env bash
# Uploads the built site to the webspace at do.de over FTPS: only what changed,
# and checks afterwards that the web serves exactly what was built.
#
#   tool/upload.sh <built folder> <https://site> [--keep <dir>]...
#
# The server (ProFTPD) does not shorten a file it overwrites: a shorter new
# version keeps the tail of the old one. On 2026-12-30 that left half a line at
# the end of the .htaccess, and every page answered 500. So no file is ever
# overwritten here: lftp's mirror removes the old file before it sends the new
# one (never give it --overwrite), and the manifest is removed before its put.
#
# .deploy-manifest on the server lists SHA-256 and path of every file. What
# differs goes up, what is no longer built is deleted. The new manifest goes up
# last, after the check: a broken upload is repeated in full by the next run.
# Without a manifest everything goes up and nothing is deleted. A folder named
# with --keep stays online when this build comes without it.
#
# Access: SITE_FTP_SERVER, SITE_FTP_USERNAME, SITE_FTP_PASSWORD.
set -euo pipefail

src=${1:?built folder}
site=${2:?address of the site}
shift 2
keep=()
while [ $# -gt 0 ]; do
  case "$1" in
    --keep) keep+=("${2:?folder}"); shift 2 ;;
    *) echo "upload: unknown option $1" >&2; exit 2 ;;
  esac
done
[ -s "$src/index.html" ] || { echo "upload: no site in $src" >&2; exit 2; }
export LFTP_PASSWORD=${SITE_FTP_PASSWORD:?}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

ftp() {
  {
    cat <<'SET'
set cmd:fail-exit true
set net:max-retries 3
set net:timeout 30
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ftp:ssl-protect-list true
set ssl:verify-certificate true
set ftp:list-options -a
SET
    # Only for the test against a server on this machine.
    printf '%s\n' "${UPLOAD_TEST_SETTINGS:-}"
    printf 'open --env-password -u %q %q\n' "${SITE_FTP_USERNAME:?}" "${SITE_FTP_SERVER:?}"
    cat
  } >"$work/script"
  lftp -f "$work/script"
}

(cd "$src" && find . -type f ! -name .deploy-manifest -print0 | xargs -0 shasum -a 256) >"$work/local"

# Whether there is a manifest the listing decides: a failed download alone does
# not say so.
ftp <<<'cls -1a' >"$work/list"
tr -d '\r' <"$work/list" | sed 's|^\./||' >"$work/names"
if grep -qxF .deploy-manifest "$work/names"; then
  ftp <<<"get .deploy-manifest -o $work/remote"
else
  : >"$work/remote"
  echo "::warning::No .deploy-manifest on the server: everything goes up, nothing is deleted."
fi

: >"$work/kept"
for dir in ${keep[@]+"${keep[@]}"}; do
  if [ ! -e "$src/$dir" ]; then
    grep -F "  ./$dir/" "$work/remote" >>"$work/kept" || true
    echo "keeping $dir/ as published"
  fi
done

# Byte order for sort and comm only: lftp needs the UTF-8 locale for the names.
sort() { LC_ALL=C command sort "$@"; }
comm() { LC_ALL=C command comm "$@"; }
paths() { sed 's/^[0-9a-f]*  //'; }
comm -23 <(sort "$work/local") <(sort "$work/remote") | paths | sort >"$work/put"
comm -23 <(paths <"$work/remote" | sort) <(cat "$work/local" "$work/kept" | paths | sort) >"$work/gone"
cat "$work/local" "$work/kept" | sort -k2 >"$work/manifest"
echo "$(wc -l <"$work/put") to upload, $(wc -l <"$work/gone") to delete, $(wc -l <"$work/local") files built"

# Only what changed, in its folders.
mkdir "$work/changed"
while read -r f; do
  mkdir -p "$work/changed/$(dirname "$f")"
  cp "$src/$f" "$work/changed/$f"
done <"$work/put"

if [ -s "$work/put" ]; then
  ftp <<<"mirror --reverse --transfer-all --no-perms --parallel=3 --verbose=1 $work/changed/ ./"
fi
if [ -s "$work/gone" ]; then
  while read -r f; do printf 'rm -f %q\n' "$f"; done <"$work/gone" | ftp
fi

# What the web serves against the build, byte for byte.
check() {
  local f=${1#./} url
  url=$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$f")
  curl -sS --fail --retry 3 --retry-all-errors --max-time 60 "$site/$url" 2>/dev/null | cmp -s - "$src/$f" || echo "$f"
}
export -f check
export src site
# Apache never serves its .ht files; a broken one shows in every other file.
grep -v '/\.' "$work/put" >"$work/check" || true
echo ./index.html >>"$work/check"
sort -u "$work/check" | tr '\n' '\0' | xargs -0 -P 8 -I {} bash -c 'check "$1"' _ {} >"$work/wrong"
if [ -s "$work/wrong" ]; then
  echo "::error::$(wc -l <"$work/wrong") files are not online as built:" >&2
  head -50 "$work/wrong" >&2
  exit 1
fi

{
  echo 'rm -f .deploy-manifest'
  echo "put $work/manifest -o .deploy-manifest"
} | ftp
echo "Online as built: $site"
