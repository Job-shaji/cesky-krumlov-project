#!/usr/bin/env bash
# Resize and compress photos to 800x533 JPG (about 100 KB) and save them in images/
# Needs ImageMagick. Usage (run from the project root):
#   ./tools/prepare-images.sh ~/Downloads/originals
# Name each original exactly like the target file, e.g. castle.jpg, old-town.png, hero.jpg
set -e
src="${1:?Give the folder that contains your original photos}"
mkdir -p images
for f in "$src"/*.jpg "$src"/*.jpeg "$src"/*.png "$src"/*.JPG "$src"/*.PNG; do
  [ -e "$f" ] || continue
  name="$(basename "${f%.*}")"
  convert "$f" -auto-orient -resize 800x533^ -gravity center -extent 800x533 -strip -quality 80 "images/${name}.jpg"
  echo "Created images/${name}.jpg"
done
