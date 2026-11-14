#!/bin/bash

# !!! ALWAYS USE THIS SCRIPT FOR CREATING NEW BRANCH !!!
# Becauze it prevents creating branch from old local main
# branch and creates straight from origin/main
#
# How to use:
# ./new_feat_branch <feat-branch-name>

if [ "$#" -eq 0 ]; then
    echo "Error: Input feature branch name"
    echo './new_feat_branch <feat-branch-name>'
    exit 1
fi

git fetch origin main
git switch main &> /dev/null

LOCAL=$(git rev-parse main)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" != "$REMOTE" ]; then
    echo "Warning: Local 'main' has diverged from 'origin/main'."
    read -p "Do you want to discard local changes and reset to origin/main? [y/N]: " confirm

    if [[ "$confirm" =~ ^[Yy]$ ]]; then
        git reset --hard origin/main &> /dev/null
        echo "Local 'main' reset to origin/main."
    else
        echo "Script aborted. No new branch created."
        exit 1
    fi
fi

git pull origin main
git switch -c "$1" origin/main &> /dev/null