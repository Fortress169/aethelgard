# viele.sh AUSGABE VON BIS – Expeditionen auf 4 Kerne verteilt
cd "$(dirname "$0")"; O=$1; for k in 0 1 2 3; do S=$(seq $(($2+k)) 4 $3 | paste -sd,); [ -n "$S" ] && SEEDS=$S timeout ${TMO:-170} node lauf.js > $O.$k 2>&1 & done; wait; cat $O.[0-3] > $O; rm -f $O.[0-3]
