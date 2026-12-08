# API pública de I-ME

API REST de solo lectura del catálogo más una solicitud de cotización. Expone
lo mismo que ya se ve en [i-me.com.co](https://i-me.com.co). Spec:
[`api-publica.openapi.yaml`](./api-publica.openapi.yaml).

Estado: **en rama, sin desplegar**. El despliegue exige OK literal de Shoky.

## Qué responde

| Método | Ruta | Qué devuelve |
| --- | --- | --- |
| GET | `/health` | Que el servicio responde |
| GET | `/catalog` | Productos activos: nombre, descripción, imagen, familia, disponibilidad, precio público de la web, estado INVIMA |
| GET | `/product/:id` | La misma ficha, por slug o UUID |
| POST | `/quote-request` | Registra una solicitud de cotización. No devuelve precio |
| GET | `/invima/status/:registro` | Estado INVIMA ya verificado y publicado. No consulta el portal de INVIMA |

## Qué no responde

Ningún campo de: precio de proveedor, precio base, costeo, margen, RFQ,
negociación, proveedor, stock numérico, clientes internos, pipeline comercial,
credenciales. Si la respuesta llegara a incluir uno de esos nombres, la función
la descarta y responde error.

El único precio posible es `precio_publico_cop`: el de la web, en COP, con IVA.
`null` quiere decir que el producto se cotiza. No es una cotización formal.

## Límites

100 solicitudes por hora y por IP. Al pasarse: HTTP 429 y `Retry-After: 3600`.
Si el límite no se puede comprobar, la función no atiende (falla cerrad`).

## Solicitud de cotización

Entra a `solicitudes_cotizacion` con `origen = api_publica` y avisa a ventas
por el mismo correo interno que el formulario de la web. Exige
`consentimiento_datos: true` (Ley 1581 de 2012).

```json
{
  "nombre": "Ana Ejemplo",
  "email": "ana@example.com",
  "telefono": "+57 300 000 0000",
  "productos": ["silla-de-ruedas-ejemplo"],
  "mensaje": "Entrega en Medellín",
  "consentimiento_datos": true
}
```

## INVIMA

`GET /invima/status/:registro` lee `invima_estado`, `invima_rs` e
`invima_vigencia` de productos activos. No devuelve titular ni fuente interna.
Un 404 dice que I-ME no publica un producto con ese número: no afirma ni niega
que el registro exista ante INVIMA.

## Despliegue (no ejecutar sin OK de Shoky)

```bash
supabase functions deploy api-publica --project-ref nnfbucwiasuggyfoyydo
```

Para apagarla: `supabase functions delete api-publica --project-ref nnfbucwiasuggyfoyydo`.
No toca `mcp-cliente` ni `mcp-comercio`.
