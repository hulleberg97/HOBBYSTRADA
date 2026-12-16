#!/bin/bash
# Legger de trygge testdataene midlertidig inn, slik at et lokalt bygg viser de samme annonsene hver gang.
# Kjør fra roten av prosjektet. Rydd ALLTID opp med fjern-testdata.sh før commit.
set -e
cd "$(git rev-parse --show-toplevel)"
mkdir -p public/ds-baseline
cp docs/design-system/baseline/testdata/bilder/*.jpg public/ds-baseline/
cp docs/design-system/baseline/testdata/listings.json src/data/listings.json
echo "Testdata lagt inn. Bygg med: npm run build && PORT=3718 npx next start -p 3718"
