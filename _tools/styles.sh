#!/bin/sh
# Run from the repository root when adding Tailwind classes.
set -eu
npx --yes tailwindcss@3.4.17 --content './src/**/*.svelte' --minify -o static/css/utilities.css
