cd /tmp/claude-0/s/817063962806/scratchpad/b; export NODE_PATH=$(npm root -g) LOI=${LOI:-alle} HARD=4 FORMS=12; while pgrep -f "bash kal.sh" >/dev/null; do sleep 3; done
rm -f $1.s.*; for s in $2; do echo $s; done | xargs -P 4 -I{} bash -c 'SEEDS={} timeout 1500 node wi.js > '$1'.s.{} 2>&1'; cat $1.s.* > $1; rm -f $1.s.*; date; grep -c '^{' $1
