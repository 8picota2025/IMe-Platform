# Runbook: crawlers de IA en i-me.com.co (Hostinger / LiteSpeed)

Fecha: 26-11-2026. El 429 a `GPTBot/1.2` y a `meta-externalagent` **no está en el repo**.

Actualización 10-12-2026: GPTBot y `meta-externalagent` siguen recibiendo HTTP 429 en el HTML público. Sigue siendo un límite de la plataforma Hostinger/LiteSpeed, no una regla del repositorio. Hace falta el ticket a Hostinger. `scripts/probe-ai-crawlers.sh --warn-only` informa el código sin fallar el script; sin esa bandera el script sale distinto de cero si un UA de la lista recibe 429 o 403 en HTML público.

Actualización 25-12-2026. Sustituye lo que se dice más abajo sobre el origen del 429 y sobre hPanel:

- Con el User-Agent simulado desde una sola máquina, 200 en `robots.txt`, portada, familia, ficha y `llms.txt` para OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Bingbot, Applebot y Googlebot. **429** para GPTBot (todo menos `robots.txt`) y para `meta-externalagent` (el HTML). No prueba que la IP real de cada bot pase.
- La respuesta 429 trae `server: hcdn` y `x-hcdn-request-id`, sin `x-hcdn-upstream-rt`: la emite el CDN de Hostinger, no el sitio.
- GPTBot reúne contenido para entrenar modelos. La búsqueda de ChatGPT usa OAI-SearchBot (<https://developers.openai.com/api/docs/bots>), que no recibe 429 en esta prueba.
- Hostinger sí documenta un control por bot: **Performance → CDN → AI Audit**, o **Analytics → AI traffic → AI crawlers → Manage crawlers**, con un interruptor «Block» (<https://www.hostinger.com/support/how-to-allow-or-block-ai-crawlers-on-your-hostinger-website/>). También dice que un bot bloqueado ahí recibe 403 y que los límites de ritmo (429) solo los cambia soporte (<https://www.hostinger.com/support/?p=16168>). Orden: mirar que GPTBot y `meta-externalagent` no estén bloqueados y, si siguen en 429, abrir el ticket con el `x-hcdn-request-id` de una respuesta reciente.
- IndexNow: hasta esta fecha todos los despliegues lo ejecutaron en dry-run. Desde este cambio el despliegue de producción avisa solo de las URLs nuevas, retiradas o con otro `lastmod`. Se apaga con la variable de repositorio `INDEXNOW_SEND=0`.

## Qué se comprobó en el código

- `public/robots.txt` tiene un solo grupo `User-agent: *`. No hay `Disallow` de GPTBot, ChatGPT, OpenAI, ClaudeBot, PerplexityBot, Google-Extended, Googlebot, Bingbot, Applebot ni `meta-externalagent`. `/_astro/` no está bloqueado. Admin, comercial, mkt y pagos siguen en `Disallow`.
- `public/.htaccess` no tiene `RewriteCond` por `HTTP_USER_AGENT` ni reglas de ModSecurity. No se añade un allow por User-Agent: el acceso a `/admin` no debe depender del UA.
- El `curl` del 26-11 a `https://i-me.com.co/es/` con UA de GPTBot respondió **HTTP 429**, `server: LiteSpeed`, `platform: hostinger`, cuerpo vacío. `robots.txt` y `llms.txt` respondieron 200 en la prueba del encargo.

El 429 es un límite de la plataforma Hostinger/LiteSpeed (hcdn). No hay un ajuste por dominio en hPanel para exceptuar User-Agent. No se desactiva el WAF desde el repo y no se abre `/admin` por el nombre del bot.

## Qué puede hacer Shoky

La vía es un ticket a Hostinger o el CDN, pidiendo que GPTBot y `meta-externalagent` dejen de recibir 429 en el HTML público de `i-me.com.co`. No existe un interruptor en el panel del dominio para esa lista.

User-Agent a mencionar en el ticket: `GPTBot`, `ChatGPT-User`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Googlebot`, `Bingbot`, `Applebot`, `Applebot-Extended` y `meta-externalagent`. `/admin`, `/comercial`, `/mkt` y los pagos siguen con auth y con `Disallow` en `robots.txt`.

## Cómo comprobarlo después del OK

```bash
scripts/probe-ai-crawlers.sh https://i-me.com.co
```

Aceptación en producción (después del ticket o del CDN, no de un ajuste de hPanel):

```bash
curl -sS -D - -o /tmp/gptbot-es.html -A 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)' https://i-me.com.co/es/
```

Se espera **200** y un cuerpo no vacío en `/es/`, `/es/catalogo/`, una ficha 200 y un artículo de conocimiento. Lo mismo con `meta-externalagent/1.1`. `/admin` no debe quedar más abierto que hoy (401/403/redirect a login, no un 200 de panel).

Esta PR no ejecuta el cambio en Hostinger ni el ping de IndexNow contra producción.
