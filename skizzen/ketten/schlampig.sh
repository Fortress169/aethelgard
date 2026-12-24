# schlampig.sh DATEI "SEEDS": hastig gepackt (kaum gesucht, nicht nachgebessert)
STEPS=${STEPS:-500} TRIES=1 CLIMB=0 FORMS=16 bash run.sh "$1" "${2:-1 2 3 4}" | awk '$2>0{n[$1]++;s[$1]+=log($2)} END{for(k in n){printf "%s %.2f (%d)\n",k,exp(s[k]/n[k]),n[k];a+=s[k]/n[k];m++} printf "Mittel %.2f\n",exp(a/m)}' | sort
