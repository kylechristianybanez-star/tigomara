export interface CalcResult {
  ok: boolean;
  value?: number;
  formatted?: string;
  errorCode?: 'calc_empty' | 'calc_invalid' | 'calc_div_zero' | 'calc_overflow' | 'calc_unbalanced_parens';
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' }
  | { type: 'percent' }
  | { type: 'lparen' }
  | { type: 'rparen' };

const MAX_CALC_VALUE = 1e12;

function tokenize(raw: string): { tokens?: Token[]; error?: CalcResult['errorCode'] } {
  const s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/₱/g, '')
    .replace(/\s+/g, '');

  if (!s) return { error: 'calc_empty' };

  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        if (s[i] === '.') dotCount++;
        if (dotCount > 1) return { error: 'calc_invalid' };
        numStr += s[i++];
      }
      if (numStr === '.') return { error: 'calc_invalid' };
      const val = Number(numStr);
      if (!Number.isFinite(val)) return { error: 'calc_overflow' };
      tokens.push({ type: 'num', value: val });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '%') {
      tokens.push({ type: 'percent' });
      i++;
      continue;
    }
    if (ch === '(') {
      // Support implicit multiplication like 2(3+4)
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'num' || prev.type === 'rparen' || prev.type === 'percent')) {
        tokens.push({ type: 'op', value: '*' });
      }
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    return { error: 'calc_invalid' };
  }

  return { tokens };
}

/**
 * Safe recursive-descent expression parser (NEVER uses eval() or Function()).
 * Handles precedence, parentheses, unary +/-, decimals, and finance percentages:
 *   - `500 + 12%` => 560
 *   - `200 - 10%` => 180
 *   - `100 * 15%` => 15
 *   - `50%` => 0.5
 */
export function evaluateExpression(raw: string): CalcResult {
  const lex = tokenize(raw);
  if (lex.error || !lex.tokens) return { ok: false, errorCode: lex.error ?? 'calc_invalid' };
  const tokens = lex.tokens;

  // Validate parentheses balance up front
  let depth = 0;
  for (const t of tokens) {
    if (t.type === 'lparen') depth++;
    else if (t.type === 'rparen') {
      depth--;
      if (depth < 0) return { ok: false, errorCode: 'calc_unbalanced_parens' };
    }
  }
  if (depth !== 0) return { ok: false, errorCode: 'calc_unbalanced_parens' };

  let pos = 0;
  let error: CalcResult['errorCode'] | undefined;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token | undefined => tokens[pos++];

  function parseExpression(): number {
    let left = parseTerm();
    while (!error) {
      const tok = peek();
      if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const rightTokStart = pos;
        const rightVal = parseTerm();
        if (error) return 0;
        // Check if right operand was a standalone trailing percent (e.g. 500 + 12%)
        const isDirectPercent =
          tokens[pos - 1]?.type === 'percent' &&
          tokens.slice(rightTokStart, pos - 1).every((t) => t.type === 'num' || (t.type === 'op' && t.value === '-'));
        const adjustment = isDirectPercent ? left * rightVal : rightVal;
        left = tok.value === '+' ? left + adjustment : left - adjustment;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (!error) {
      const tok = peek();
      if (tok?.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        consume();
        const right = parseUnary();
        if (error) return 0;
        if (tok.value === '*') {
          left = left * right;
        } else {
          if (Math.abs(right) < 1e-12) {
            error = 'calc_div_zero';
            return 0;
          }
          left = left / right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const tok = peek();
    if (tok?.type === 'op' && tok.value === '+') {
      consume();
      return parseUnary();
    }
    if (tok?.type === 'op' && tok.value === '-') {
      consume();
      return -parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let value = parsePrimary();
    while (!error && peek()?.type === 'percent') {
      consume();
      value = value / 100;
    }
    return value;
  }

  function parsePrimary(): number {
    const tok = consume();
    if (!tok) {
      error = 'calc_invalid';
      return 0;
    }
    if (tok.type === 'num') {
      return tok.value;
    }
    if (tok.type === 'lparen') {
      const inner = parseExpression();
      const close = consume();
      if (!close || close.type !== 'rparen') {
        error = 'calc_unbalanced_parens';
        return 0;
      }
      return inner;
    }
    error = 'calc_invalid';
    return 0;
  }

  const result = parseExpression();
  if (error) return { ok: false, errorCode: error };
  if (pos !== tokens.length) return { ok: false, errorCode: 'calc_invalid' };
  if (!Number.isFinite(result) || Number.isNaN(result)) return { ok: false, errorCode: 'calc_overflow' };
  if (Math.abs(result) > MAX_CALC_VALUE) return { ok: false, errorCode: 'calc_overflow' };

  const rounded = Math.round(result * 1_000_000) / 1_000_000;
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  const formatted = Number.isInteger(normalized)
    ? String(normalized)
    : normalized.toFixed(6).replace(/\.?0+$/, '');

  return { ok: true, value: normalized, formatted };
}
