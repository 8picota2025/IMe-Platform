#!/usr/bin/env bash
# Sondeo de códigos HTTP por User-Agent en rutas públicas.
# Google-Extended no es un rastreador: es una regla de robots.txt y Google pide con Googlebot.
# El User-Agent va simulado desde esta máquina: no prueba que la IP real del bot pase el CDN.
# No cambia el servidor. No abre /admin con un UA de confianza: solo informa el código.
# Uso: scripts/probe-ai-crawlers.sh [--warn-only] [https://i-me.com.co]
# Sin --warn-only sale distinto de cero si un UA de la lista recibe 429 o 403
# en HTML público. --warn-only solo informa (el 429 de Hostinger sigue abierto).
set -u

WARN_ONLY=0
HOST="https://i-me.com.co"
for arg in "$@"; do
  if [[ "$arg" == "--warn-only" ]]; then
    WARN_ONLY=1
  else
    HOST="${arg%/}"
  fi
done

declare -a AGENTS=(
  'GPTBot|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)'
  'ChatGPT-User|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ChatGPT-User/1.0; +https://openai.com/bot)'
  'OAI-SearchBot|Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36; compatible; OAI-SearchBot/1.4; +https://openai.com/searchbot)'
  'ClaudeBot|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +https://www.anthropic.com/claudebot)'
  'Claude-SearchBot|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)'
  'Claude-User|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)'
  'Perplexity-User|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)'
  'PerplexityBot|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)'
  'Google-Extended|Mozilla/5.0 (compatible; Google-Extended)'
  'Googlebot|Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
  'Bingbot|Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'
  'Applebot|Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 (Applebot/0.1)'
  'Applebot-Extended|Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 (Applebot-Extended/0.1)'
  'meta-externalagent|meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)'
)

declare -a PATHS=(
  '/robots.txt'
  '/llms.txt'
  '/llms-full.txt'
  '/es/'
  '/en/'
  '/es/catalogo/'
  '/es/familias/monitores/'
  '/es/conocimiento/'
  '/es/nosotros/'
  '/es/productos/lampara-cielitica-ref-led-x36-ilumitec/'
  '/admin'
)

declare -a HTML_PATHS=(
  '/es/'
  '/en/'
  '/es/catalogo/'
  '/es/familias/monitores/'
  '/es/conocimiento/'
  '/es/nosotros/'
  '/es/productos/lampara-cielitica-ref-led-x36-ilumitec/'
)

fail=0

is_html_path() {
  local path="$1"
  local item
  for item in "${HTML_PATHS[@]}"; do
    if [[ "$item" == "$path" ]]; then
      return 0
    fi
  done
  return 1
}

printf '%-22s %-55s %6s %8s\n' 'UA' 'Ruta' 'HTTP' 'Bytes'
for entry in "${AGENTS[@]}"; do
  name="${entry%%|*}"
  ua="${entry#*|}"
  for path in "${PATHS[@]}"; do
    tmp="$(mktemp)"
    code="$(curl -sS -o "$tmp" -w '%{http_code}' -A "$ua" --max-time 25 "${HOST}${path}" || echo 'ERR')"
    bytes="$(wc -c < "$tmp" | tr -d ' ')"
    rm -f "$tmp"
    printf '%-22s %-55s %6s %8s\n' "$name" "$path" "$code" "$bytes"
    if is_html_path "$path" && [[ "$code" == "429" || "$code" == "403" ]]; then
      fail=1
    fi
    sleep 2
  done
  code="$(curl -sS -o /dev/null -w '%{http_code}' -A "$ua" -H 'Accept: text/markdown' --max-time 25 "${HOST}/es/nosotros/" || echo 'ERR')"
  printf '%-22s %-55s %6s %8s\n' "$name" '/es/nosotros/ Accept:text/markdown' "$code" '-'
  if [[ "$code" == "429" || "$code" == "403" ]]; then
    fail=1
  fi
  sleep 2
done

if [[ "$fail" -ne 0 && "$WARN_ONLY" -eq 0 ]]; then
  echo 'probe: 429/403 en HTML público. Hostinger sigue limitando algunos UA. Use --warn-only para no fallar.'
  exit 1
fi
if [[ "$fail" -ne 0 ]]; then
  echo 'probe: 429/403 informado (--warn-only).'
fi
