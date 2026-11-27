#!/bin/bash
# Genera y sube los Excel de descargas.oep-chile.com.
#   publish.sh actualizado        -> reemplaza la línea "Bases actualizadas"
#   publish.sh informe 2026-t3    -> agrega las bases congeladas de un informe (se niega si ya existen; FORCE=1 para rehacer)
#   DRY=1 publish.sh ...          -> solo genera los archivos locales
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"
HERE="$(cd "$(dirname "$0")" && pwd)"
PERMISCOPIO="$HERE/../../OPE WEB v2/permiscopio-next"
OUT="$HOME/.cache/oep-descargas"          # fuera del repo: estos archivos nunca deben ir a GitHub
BUCKET=oep-descargas
WRANGLER=(npx --yes wrangler@4.138.0)
LINE="${1:?uso: publish.sh actualizado | informe <slug>}"
SLUG="${2:-}"
PREFIX=$([ "$LINE" = informe ] && echo "informe/${SLUG:?falta slug}" || echo actualizado)
mkdir -p "$OUT"

# Manifest actual (antes de generar, para negarse rápido si el informe ya está publicado)
if [ -z "${DRY:-}" ]; then
  "${WRANGLER[@]}" r2 object get "$BUCKET/manifest.json" --file "$OUT/manifest.json" --remote >/dev/null 2>&1 || echo '[]' > "$OUT/manifest.json"
  if [ "$LINE" = informe ] && [ -z "${FORCE:-}" ] && grep -q "\"$PREFIX/" "$OUT/manifest.json"; then
    echo "El $PREFIX ya está publicado y es inmutable. Usa FORCE=1 solo para corregir un error." >&2; exit 1
  fi
fi

if [ "$LINE" = actualizado ]; then
  (cd "$PERMISCOPIO" && node -e 'import("./src/catalog.js").then(m=>process.stdout.write(JSON.stringify(m.METRICS)))') > "$OUT/catalog.json"
  uv run -q --with pandas --with openpyxl python "$HERE/build_xlsx.py" actualizado "$OUT" "$OUT/catalog.json"
else
  uv run -q --with pandas --with openpyxl python "$HERE/build_xlsx.py" informe "$SLUG" "$OUT"
fi
[ -n "${DRY:-}" ] && { echo "DRY: archivos en $OUT/$PREFIX"; exit 0; }

for f in "$OUT/$PREFIX"/*.xlsx; do
  "${WRANGLER[@]}" r2 object put "$BUCKET/$PREFIX/$(basename "$f")" --file "$f" --remote \
    --content-type application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
done

# El manifest se sube al final: si algo falla antes, la página sigue mostrando la versión anterior completa.
node -e '
const fs = require("fs"); const [m, e, prefix] = process.argv.slice(1);
const keep = JSON.parse(fs.readFileSync(m)).filter((x) => !x.key.startsWith(prefix + "/"));
fs.writeFileSync(m, JSON.stringify([...keep, ...JSON.parse(fs.readFileSync(e))], null, 1));
' "$OUT/manifest.json" "$OUT/$PREFIX/entries.json" "$PREFIX"
"${WRANGLER[@]}" r2 object put "$BUCKET/manifest.json" --file "$OUT/manifest.json" --remote --content-type application/json
echo "Publicado $PREFIX en https://descargas.oep-chile.com"
