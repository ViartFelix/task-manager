import { PluginKind, declareValuePlugin } from '@stryker-mutator/api/plugin';

const IGNORE_REASON =
  "We do not want to mutate 'console.*' methods, as they are only for debugging. See ADR 648.";

/**
 * Tells whether an AST node is a `console.<method>(...)` call.
 * Covers both `console.log(x)` and `console['warn'](x)`.
 */
function isConsoleCall(node) {
  return (
    node?.type === 'CallExpression' &&
    node.callee.type === 'MemberExpression' &&
    node.callee.object.type === 'Identifier' &&
    node.callee.object.name === 'console'
  );
}

/**
 * Tells whether a statement is a standalone `console.*` call, e.g. `console.log(x);`.
 */
function isConsoleStatement(node) {
  return node.type === 'ExpressionStatement' && isConsoleCall(node.expression);
}

/**
 * Stryker ignorer: an ignored node hides every mutant it contains (itself and its children).
 * Mutants placed on a *parent* node are not affected, hence cases 2 and 3 below.
 */
export const strykerPlugins = [
  declareValuePlugin(PluginKind.Ignore, 'console', {
    shouldIgnore(path) {
      const { node } = path;

      // Case 1: the call itself, wherever it appears.
      // E.g. `console.log('a')`, `cond && console.log(x)`.
      // Hides mutants on the arguments (strings, operators, etc.).
      if (isConsoleCall(node)) {
        return IGNORE_REASON;
      }

      // Case 2: an arrow function whose body is directly a console call.
      // E.g. `() => console.log(x)`.
      // Otherwise the ArrowFunction mutator would produce `() => undefined` on the arrow itself.
      if (node.type === 'ArrowFunctionExpression' && isConsoleCall(node.body)) {
        return IGNORE_REASON;
      }

      // Case 3: a block that contains only console calls.
      // E.g. `() => { console.log(x); }` or `if (debug) { console.warn(y); }`.
      // Otherwise the BlockStatement mutator would produce `{}` on the block.
      // Empty blocks are excluded (`every` would return true on an empty array).
      if (node.type === 'BlockStatement' && node.body.length > 0 && node.body.every(isConsoleStatement)) {
        return IGNORE_REASON;
      }

      return undefined;
    },
  }),
];
