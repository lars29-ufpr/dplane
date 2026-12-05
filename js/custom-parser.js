// js/custom-parser.js
// Parser matemático seguro e detecção automática de parâmetros para modelos 1D e 2D

const ALLOWED_FUNCS = {
    sin: 'Math.sin',
    cos: 'Math.cos',
    tan: 'Math.tan',
    asin: 'Math.asin',
    acos: 'Math.acos',
    atan: 'Math.atan',
    sinh: 'Math.sinh',
    cosh: 'Math.cosh',
    tanh: 'Math.tanh',
    exp: 'Math.exp',
    log: 'Math.log',
    ln: 'Math.log',
    log10: 'Math.log10',
    sqrt: 'Math.sqrt',
    abs: 'Math.abs',
    floor: 'Math.floor',
    ceil: 'Math.ceil',
    round: 'Math.round',
    sign: 'Math.sign',
    min: 'Math.min',
    max: 'Math.max',
    pow: 'Math.pow',
    mod: '((a, m) => ((a % m) + m) % m)'
};

const RESERVED_CONSTS = {
    pi: 'Math.PI',
    PI: 'Math.PI',
    e: 'Math.E',
    E: 'Math.E'
};

const BLOCKED_WORDS = new Set([
    'window', 'document', 'globalThis', 'self', 'eval', 'Function',
    'constructor', 'prototype', '__proto__', 'fetch', 'XMLHttpRequest',
    'localStorage', 'sessionStorage', 'alert', 'console', 'return', 'var', 'let', 'const'
]);

/**
 * Normaliza uma expressão matemática humana para JavaScript seguro
 * e extrai os identificadores livres (parâmetros).
 */
export function parseMathExpression(rawExpr, variables = ['x']) {
    if (!rawExpr || !rawExpr.trim()) {
        throw new Error('EMPTY_EXPR');
    }

    // 1. Limpeza básica e substituição de potência ^ por **
    let expr = rawExpr
        .trim()
        .replace(/−/g, '-')
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\^/g, '**');

    // 2. Insere multiplicação implícita: 2x -> 2*x, 2(x+1) -> 2*(x+1), )x -> )*x
    expr = expr
        .replace(/(\d)([a-zA-Z_(])/g, '$1*$2')
        .replace(/\)([a-zA-Z0-9_(])/g, ')*$1');

    // 3. Varre identificadores para validar segurança e descobrir parâmetros
    const varSet = new Set(variables);
    const detectedParams = [];
    const seenParams = new Set();

    const transformed = expr.replace(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g, (token) => {
        if (BLOCKED_WORDS.has(token)) {
            throw new Error(`UNSAFE_TOKEN:${token}`);
        }
        if (varSet.has(token)) {
            return token;
        }
        if (Object.prototype.hasOwnProperty.call(ALLOWED_FUNCS, token)) {
            return ALLOWED_FUNCS[token];
        }
        if (Object.prototype.hasOwnProperty.call(RESERVED_CONSTS, token)) {
            return RESERVED_CONSTS[token];
        }
        // É um parâmetro livre definido pelo usuário (ex: r, a, b, K, mu)
        if (!seenParams.has(token)) {
            seenParams.add(token);
            detectedParams.push(token);
        }
        return `p.${token}`;
    });

    if (detectedParams.length > 6) {
        throw new Error('TOO_MANY_PARAMS');
    }

    return {
        jsExpr: transformed,
        params: detectedParams
    };
}

/**
 * Compila uma função 1D f(x, p) a partir da string do usuário
 */
export function compileCustom1D(rawExpr) {
    const { jsExpr, params } = parseMathExpression(rawExpr, ['x']);
    let fn;
    try {
        fn = new Function('x', 'p', `"use strict"; return (${jsExpr});`);
        // Teste rápido de execução com valores dummy
        const dummyP = {};
        params.forEach(k => { dummyP[k] = 1.0; });
        const testVal = fn(0.5, dummyP);
        if (typeof testVal !== 'number') {
            throw new Error('NOT_A_NUMBER');
        }
    } catch (err) {
        throw new Error(`SYNTAX_ERROR:${err.message}`);
    }
    return { fn, params, jsExpr };
}

/**
 * Compila um sistema 2D step(x, y, p) -> { x, y } a partir das duas strings
 */
export function compileCustom2D(rawExprX, rawExprY) {
    const parsedX = parseMathExpression(rawExprX, ['x', 'y']);
    const parsedY = parseMathExpression(rawExprY, ['x', 'y']);

    const mergedParams = [...parsedX.params];
    parsedY.params.forEach(p => {
        if (!mergedParams.includes(p)) mergedParams.push(p);
    });

    if (mergedParams.length > 6) {
        throw new Error('TOO_MANY_PARAMS');
    }

    let stepFn;
    try {
        stepFn = new Function(
            'x', 'y', 'p',
            `"use strict";
            const nextX = (${parsedX.jsExpr});
            const nextY = (${parsedY.jsExpr});
            return { x: nextX, y: nextY };`
        );
        const dummyP = {};
        mergedParams.forEach(k => { dummyP[k] = 0.5; });
        const res = stepFn(0.1, 0.1, dummyP);
        if (!res || typeof res.x !== 'number' || typeof res.y !== 'number') {
            throw new Error('NOT_A_NUMBER');
        }
    } catch (err) {
        throw new Error(`SYNTAX_ERROR:${err.message}`);
    }

    return {
        step: stepFn,
        params: mergedParams,
        jsExprX: parsedX.jsExpr,
        jsExprY: parsedY.jsExpr
    };
}
