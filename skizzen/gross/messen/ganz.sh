#!/bin/bash
# ganz.sh STUFE SEED AUSGABE
cd /tmp/claude-0/s/817063962806/scratchpad
export NODE_PATH=$(npm root -g)
timeout 620 node ganz.js "$1" "$2" "${4:-30}" 560 > "$3" 2>&1
