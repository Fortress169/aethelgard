# run.sh DATEI "SEEDS" – jede Zeile „Satz Name“, Werte aus kv.json (KV=…), ZOFF/HARD/CLIMB durchgereicht
cd "$(dirname "$0")"; export CLIMB=${CLIMB:-16} TRIES=${TRIES:-8} FORMS=${FORMS:-20} ZP=${ZP:-0.5} COINS=20 HARD=${HARD:-1}; [[ -z "$KV" && -f kv.json ]] && export KV="$(tr -d '\n' < kv.json)"
O=out_$$.txt; while read -r set n; do for s in ${2:-1}; do echo "$set $n $s"; done; done < "$1" | xargs -P 4 -L 1 bash -c 'SD=$2 SEL=$0 timeout 110 node weg.js 2>&1 | sed "s/^[^×]*×/$1 /"' > $O
sort $O | sed 's/· .* · / /' | cut -c1-${W:-200}; rm -f $O
