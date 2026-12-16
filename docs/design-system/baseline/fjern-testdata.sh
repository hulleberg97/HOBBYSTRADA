#!/bin/bash
# Fjerner testdataene igjen. Etterpå skal «git status» ikke vise src/data eller public/ds-baseline.
set -e
cd "$(git rev-parse --show-toplevel)"
git checkout src/data/listings.json
rm -rf public/ds-baseline
git status --short src/data public | head -5
echo "Testdata fjernet."
