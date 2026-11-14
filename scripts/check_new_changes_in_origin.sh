#!/bin/bash

# This script checks incoming changes from origin and warn you about it.
#
# How to use: run this script. If new chaged come, you there will be a big warngin.
#
# Note: this script DON'T MERGE OR REBASE CHANGES INTO MAIN ON RUN. It only warn your to
# do something with it.

git fetch origin main --quiet

LOCAL=$(git rev-parse main)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" != "$REMOTE" ]; then
    echo -e "!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"
    echo -e " \033[5;41;37mWARNING\033[0m: There are new commits in \`main\` branch  "
    echo -e "           Check and/or deal with them.           "
    echo -e "!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"
fi