#!/bin/bash

# # !!! ALWAYS USE THIS SCRIPT FOR FINISHING NEW BRANCH !!!
#
# This script finish your work cycle: when you did task,
# pushed it to server, someone reviewed it and merge, and now you
# don't need this branch on your local repo.
#
# In general this script clear your local repo:
# - prune non-exist branched (git fetch --prune)
# - delete your work branch which was reviewed and merged into
# `main` branch
#
# But also it has "prevent machanisms" from doing what you don't won't:
# - delete main branch
# - delete work branch with unmerged changed (script will ask for your sure)
# And has clear messages
#
# How to use:
# - go to your work branch
# - run this script (there aren't argument)

REMEMBER_CURRENT_FEAT_BRANCH=$(git rev-parse --abbrev-ref HEAD)

if [[ "$REMEMBER_CURRENT_FEAT_BRANCH" == "main" ]]; then
  echo "Error: You are trying to finish \`main\` branch !!! "
  echo "If you really want to finish your work branch: switch to it:"
  echo "    git switch <your-work-branch>"
  exit 1
fi

git fetch -p
git switch main &> /dev/null
git pull

if git branch -d "$REMEMBER_CURRENT_FEAT_BRANCH" &> /dev/null; then
  exit 0
else
  echo "Error: There are unmerged changes in '$REMEMBER_CURRENT_FEAT_BRANCH'."

  read -p "Are you sure you want to FORCE delete it? (y/n): " confirm
  confirm=$(echo "$confirm" | tr '[:upper:]' '[:lower:]')

  if [[ "$confirm" == "y" || "$confirm" == "yes" ]]; then
    git branch -D "$REMEMBER_CURRENT_FEAT_BRANCH"
  else
    echo "Operation cancelled. You can switch back to the branch and merge it."
    exit 0
  fi
fi