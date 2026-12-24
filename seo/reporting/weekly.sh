#!/bin/sh
# CLI only, outside the web root. Environment and private directory supplied by the owner.
set -eu
umask 077
: "${THREEDA_PRIVATE:?missing data directory}"
cd "$(dirname "$0")"
php_bin=${PHP_BIN:-php}
today=$("$php_bin" -r 'date_default_timezone_set("America/Los_Angeles");echo date("Y-m-d",strtotime("-4 days"));')
previous=$("$php_bin" -r 'date_default_timezone_set("America/Los_Angeles");echo date("Y-m-d",strtotime($argv[1]." -28 days"));' "$today")
"$php_bin" report.php sync "$today" 56
for end in "$previous" "$today"; do
    dest="$THREEDA_PRIVATE/summary-$end.csv"
    "$php_bin" report.php report "$end" 28 > "$dest.part"
    mv "$dest.part" "$dest"
done
