type Token =
  | { kind: "number"; value: number }
  | { kind: "ident"; value: string }
  | { kind: "op"; value: "+" | "-" | "*" | "/" }
  | { kind: "paren"; value: "(" | ")" };

export type FormulaResult =
  | { ok: true; value: number; usedIdentifiers: string[] }
  | { ok: false; error: string; missingIdentifiers?: string[] };

const IDENT_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function tokenize(expr: string): Token[] | { error: string } {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ kind: "op", value: ch });
      i++;
      continue;
    }
    if (ch === "(" || ch === ")") {
      tokens.push({ kind: "paren", value: ch });
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === ".") dotCount++;
        numStr += expr[i];
        i++;
      }
      if (dotCount > 1 || numStr === ".") {
        return { error: `Invalid numeric literal "${numStr}".` };
      }
      const value = Number(numStr);
      if (!Number.isFinite(value)) {
        return { error: `Number out of range "${numStr}".` };
      }
      tokens.push({ kind: "number", value });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) {
        ident += expr[i];
        i++;
      }
      if (!IDENT_RE.test(ident)) {
        return { error: `Invalid identifier "${ident}".` };
      }
      tokens.push({ kind: "ident", value: ident });
      continue;
    }
    return { error: `Disallowed character "${ch}" in formula.` };
  }
  return tokens;
}

/**
 * Safe recursive-descent arithmetic evaluator.
 * Supports only numeric literals, whitelisted identifiers, parentheses, and + - * /.
 * Never uses eval, Function, or property access.
 */
export function evaluateSafeFormula(
  expression: string,
  inputs: Record<string, number>,
  allowedIdentifiers?: readonly string[]
): FormulaResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { ok: false, error: "Formula expression is empty." };
  }
  if (trimmed.length > 300) {
    return { ok: false, error: "Formula exceeds maximum length of 300 characters." };
  }

  const tokenized = tokenize(trimmed);
  if (!Array.isArray(tokenized)) {
    return { ok: false, error: tokenized.error };
  }
  if (tokenized.length === 0) {
    return { ok: false, error: "Formula expression is empty." };
  }

  let pos = 0;
  const used = new Set<string>();
  const missing = new Set<string>();

  const peek = (): Token | undefined => tokenized[pos];
  const consume = (): Token | undefined => tokenized[pos++];

  function parseExpression(): number {
    let left = parseTerm();
    while (true) {
      const tok = peek();
      if (tok?.kind === "op" && (tok.value === "+" || tok.value === "-")) {
        consume();
        const right = parseTerm();
        left = tok.value === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (true) {
      const tok = peek();
      if (tok?.kind === "op" && (tok.value === "*" || tok.value === "/")) {
        consume();
        const right = parseFactor();
        if (tok.value === "/") {
          if (right === 0) {
            throw new Error("Division by zero.");
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseFactor(): number {
    const tok = peek();
    if (!tok) {
      throw new Error("Unexpected end of formula.");
    }
    if (tok.kind === "op" && (tok.value === "+" || tok.value === "-")) {
      consume();
      const val = parseFactor();
      return tok.value === "-" ? -val : val;
    }
    if (tok.kind === "number") {
      consume();
      return tok.value;
    }
    if (tok.kind === "ident") {
      consume();
      if (allowedIdentifiers && !allowedIdentifiers.includes(tok.value)) {
        missing.add(tok.value);
        throw new Error(`Identifier "${tok.value}" is not whitelisted for this dataset.`);
      }
      if (!Object.prototype.hasOwnProperty.call(inputs, tok.value)) {
        missing.add(tok.value);
        throw new Error(`Missing input value for "${tok.value}".`);
      }
      const val = inputs[tok.value];
      if (typeof val !== "number" || !Number.isFinite(val)) {
        throw new Error(`Input "${tok.value}" must be a finite number.`);
      }
      used.add(tok.value);
      return val;
    }
    if (tok.kind === "paren" && tok.value === "(") {
      consume();
      const inner = parseExpression();
      const closing = consume();
      if (!closing || closing.kind !== "paren" || closing.value !== ")") {
        throw new Error('Expected closing ")".');
      }
      return inner;
    }
    throw new Error(`Unexpected token "${tok.value}".`);
  }

  try {
    const value = parseExpression();
    if (pos < tokenized.length) {
      return { ok: false, error: `Unexpected token "${tokenized[pos].value}".` };
    }
    if (!Number.isFinite(value)) {
      return { ok: false, error: "Formula result is not finite." };
    }
    return {
      ok: true,
      value: Math.round(value * 10000) / 10000,
      usedIdentifiers: Array.from(used),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid formula.",
      missingIdentifiers: missing.size > 0 ? Array.from(missing) : undefined,
    };
  }
}
