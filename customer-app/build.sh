#!/bin/sh
# Wraps app.html (the page body) into a standalone index.html you can open or host anywhere.
cd "$(dirname "$0")"
{ printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#14543A">\n</head>\n<body>\n'; cat app.html; printf '\n</body>\n</html>\n'; } > index.html
