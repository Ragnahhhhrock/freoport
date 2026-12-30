#!/bin/sh
# Tries the Worker on this computer with a scratch database: sh test.sh   (needs npx wrangler)
cd "$(dirname "$0")";S=$(mktemp -d);npx --yes wrangler dev --local --port 8799 --persist-to "$S" >"$S/log" 2>&1 & P=$!;U=http://localhost:8799/api;O='origin: https://freoport.com'
for i in $(seq 60);do curl -s $U/scores >/dev/null&&break;sleep 1;done
tok(){ curl -s -XPOST -H "$O" $U/start|sed 's/.*"token":"\([^"]*\)".*/\1/';};post(){ curl -s -w ' %{http_code}\n' -XPOST -H "$O" -d "$1" $U/scores;}
echo "empty:";curl -s $U/scores;echo;echo "other site (403):";curl -s -w ' %{http_code}\n' -XPOST -H 'origin: https://example.com' $U/start
A=$(tok);B=$(tok);C=$(tok);echo "too quick (422):";post "{\"token\":\"$A\",\"name\":\"Mal\",\"score\":900,\"found\":5}"
sleep 21;echo "saved (200):";post "{\"token\":\"$A\",\"name\":\"Mal\",\"score\":900,\"found\":5}";echo "again (409):";post "{\"token\":\"$A\",\"name\":\"Mal\",\"score\":900,\"found\":5}"
echo "impossible (400):";post "{\"token\":\"$B\",\"name\":\"X\",\"score\":1001,\"found\":5}";echo "rude (400):";post "{\"token\":\"$B\",\"name\":\"f.u.c.k\",\"score\":500,\"found\":5}"
echo "markup stripped, second (200):";post "{\"token\":\"$B\",\"name\":\"<b>Jo</b>\",\"score\":900,\"found\":5}";echo "junk (400):";post "nope";echo "invented token (409):";post "{\"token\":\"x\",\"name\":\"Jo\",\"score\":900,\"found\":5}"
kill $P;pkill -f 'wrangler.*--port 8799'
