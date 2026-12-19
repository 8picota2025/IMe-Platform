/**
 * Detecta llamadas overlay() inseguras en SQL de migraciones.
 * En PostgreSQL, overlay(... placing ... from n) sin FOR usa
 * count = length(newsubstring) y borra caracteres en lugar de insertar.
 */

export type OverlayCall = {
  snippet: string;
  hasForClause: boolean;
  form: 'sql' | 'function';
};

export function stripSqlComments(sql: string): string {
  let out = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i]!;
    const next = sql[i + 1];

    if (ch === "'") {
      out += ch;
      i += 1;
      while (i < sql.length) {
        out += sql[i]!;
        if (sql[i] === "'" && sql[i + 1] === "'") {
          out += sql[i + 1]!;
          i += 2;
          continue;
        }
        if (sql[i] === "'") {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    if (ch === '-' && next === '-') {
      i += 2;
      while (i < sql.length && sql[i] !== '\n') i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i += 1;
      i += 2;
      out += ' ';
      continue;
    }

    out += ch;
    i += 1;
  }
  return out;
}

function extractParenBody(sql: string, openIndex: number): { body: string; end: number } | null {
  let depth = 0;
  let i = openIndex;
  let body = '';
  while (i < sql.length) {
    const ch = sql[i]!;
    if (ch === "'") {
      body += ch;
      i += 1;
      while (i < sql.length) {
        body += sql[i]!;
        if (sql[i] === "'" && sql[i + 1] === "'") {
          body += sql[i + 1]!;
          i += 2;
          continue;
        }
        if (sql[i] === "'") {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === '(') {
      depth += 1;
      if (depth > 1) body += ch;
      i += 1;
      continue;
    }
    if (ch === ')') {
      depth -= 1;
      if (depth === 0) return { body, end: i };
      body += ch;
      i += 1;
      continue;
    }
    if (depth >= 1) body += ch;
    i += 1;
  }
  return null;
}

function topLevelCommaCount(body: string): number {
  let depth = 0;
  let commas = 0;
  let i = 0;
  while (i < body.length) {
    const ch = body[i]!;
    if (ch === "'") {
      i += 1;
      while (i < body.length) {
        if (body[i] === "'" && body[i + 1] === "'") {
          i += 2;
          continue;
        }
        if (body[i] === "'") {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    else if (ch === ',' && depth === 0) commas += 1;
    i += 1;
  }
  return commas;
}

function skipSqlString(sql: string, start: number): number {
  let i = start + 1;
  while (i < sql.length) {
    if (sql[i] === "'" && sql[i + 1] === "'") {
      i += 2;
      continue;
    }
    if (sql[i] === "'") return i + 1;
    i += 1;
  }
  return sql.length;
}

function isIdentChar(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z0-9_]/.test(ch);
}

function overlayOpenParen(sql: string, start: number): number | null {
  if (sql.slice(start, start + 7).toLowerCase() !== 'overlay') return null;
  if (isIdentChar(sql[start - 1]) || isIdentChar(sql[start + 7])) return null;
  let i = start + 7;
  while (i < sql.length && /\s/.test(sql[i]!)) i += 1;
  return sql[i] === '(' ? i : null;
}

export function findOverlayCalls(sql: string): OverlayCall[] {
  const stripped = stripSqlComments(sql);
  const calls: OverlayCall[] = [];
  let i = 0;
  while (i < stripped.length) {
    if (stripped[i] === "'") {
      i = skipSqlString(stripped, i);
      continue;
    }
    const openIndex = overlayOpenParen(stripped, i);
    if (openIndex === null) {
      i += 1;
      continue;
    }
    const extracted = extractParenBody(stripped, openIndex);
    if (!extracted) {
      calls.push({
        snippet: stripped.slice(i, i + 80),
        hasForClause: false,
        form: 'sql',
      });
      break;
    }
    const body = extracted.body;
    const sqlForm = /\bplacing\b/i.test(body) && /\bfrom\b/i.test(body);
    const hasForClause = sqlForm ? /\bfor\b/i.test(body) : topLevelCommaCount(body) >= 3;
    calls.push({
      snippet: `overlay(${body})`.replace(/\s+/g, ' ').trim(),
      hasForClause,
      form: sqlForm ? 'sql' : 'function',
    });
    i = extracted.end + 1;
  }
  return calls;
}

export function unsafeOverlayCalls(sql: string): OverlayCall[] {
  return findOverlayCalls(sql).filter(call => !call.hasForClause);
}

/** Semántica de overlay() de PostgreSQL: FROM es 1-based; sin FOR, count = length(placing). */
export function pgOverlay(
  source: string,
  placing: string,
  from: number,
  count: number = placing.length
): string {
  const start = Math.max(from, 1) - 1;
  return source.slice(0, start) + placing + source.slice(start + Math.max(count, 0));
}

export function insertAfterMarker(source: string, marker: string, placing: string): string {
  const at = source.indexOf(marker);
  if (at < 0) return source;
  return pgOverlay(source, placing, at + marker.length + 1, 0);
}
