// Builds src/demo/schema.json (route table + response shapes) from generated-api.ts.
// The demo mock server uses it to answer every endpoint without a backend.
import fs from 'node:fs';
import ts from 'typescript';

const FILE = 'generated-api.ts';
const program = ts.createProgram([FILE], {
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  noResolve: true,
  target: ts.ScriptTarget.ESNext,
});
const checker = program.getTypeChecker();
const source = program.getSourceFile(FILE);

const defs = {};
const routes = [];

const isNullish = (t) => t.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void);

function walk(type, depth = 0) {
  if (depth > 12) return null;

  if (type.isUnion()) {
    const parts = type.types.filter((t) => !isNullish(t));
    if (!parts.length) return null;
    if (parts.every((t) => t.flags & ts.TypeFlags.BooleanLiteral)) return 'b';
    if (parts.every((t) => t.isStringLiteral() || t.isNumberLiteral())) {
      return { e: parts.map((t) => t.value) };
    }
    return walk(parts.find((t) => t.flags & ts.TypeFlags.Object) ?? parts[0], depth);
  }

  if (type.isStringLiteral() || type.isNumberLiteral()) return { e: [type.value] };
  if (type.flags & ts.TypeFlags.String) return 's';
  if (type.flags & ts.TypeFlags.Number) return 'n';
  if (type.flags & (ts.TypeFlags.Boolean | ts.TypeFlags.BooleanLiteral)) return 'b';
  if (checker.isArrayType(type)) return { a: walk(checker.getTypeArguments(type)[0], depth + 1) };
  if (!(type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection))) return null;

  const symbol = type.aliasSymbol ?? type.symbol;
  const name = symbol?.name;
  if (name === 'Blob' || name === 'File') return 'blob';

  const named = name && !name.startsWith('__');
  if (named && name in defs) return { r: name };
  if (named) defs[name] = null; // placeholder, breaks cycles

  const props = checker.getPropertiesOfType(type);
  let node;
  if (props.length) {
    node = { o: {} };
    props.forEach((prop) => {
      node.o[prop.name] = walk(checker.getTypeOfSymbolAtLocation(prop, source), depth + 1);
    });
  } else {
    const index = checker.getIndexTypeOfType(type, ts.IndexKind.String);
    node = { m: index ? walk(index, depth + 1) : null };
  }

  if (!named) return node;
  defs[name] = node;
  return { r: name };
}

function visit(node) {
  if (
    ts.isCallExpression(node) &&
    node.expression.getText(source) === 'axiosInstance' &&
    node.arguments.length
  ) {
    const config = node.arguments[0].getText(source);
    const url = config.match(/url:\s*[`'"]([^`'"]+)[`'"]/)?.[1];
    const method = config.match(/method:\s*'(\w+)'/)?.[1];
    const typeNode = node.typeArguments?.[0];
    if (url && method) {
      routes.push({
        m: method,
        p: url.replace(/\$\{(\w+)[^}]*\}/g, ':$1'),
        s: typeNode ? walk(checker.getTypeFromTypeNode(typeNode)) : null,
      });
    }
  }
  ts.forEachChild(node, visit);
}

visit(source);

const unique = [...new Map(routes.map((r) => [`${r.m} ${r.p}`, r])).values()];
fs.writeFileSync('src/demo/schema.json', JSON.stringify({ routes: unique, defs }));
console.log(`${unique.length} routes, ${Object.keys(defs).length} types`);
