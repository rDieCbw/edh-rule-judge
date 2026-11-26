#!/usr/bin/env node
/**
 * Generate docs/reference/frontend/** from production TypeScript sources.
 * Uses the TypeScript compiler API — every function/method/const-fn is listed.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const FRONTEND_ROOT = path.join(REPO_ROOT, 'frontend');
const OUT_ROOT = path.join(REPO_ROOT, 'docs/reference/frontend');
const MANIFEST_PATH = path.join(REPO_ROOT, 'docs/reference/MANIFEST.json');

const require = createRequire(path.join(FRONTEND_ROOT, 'package.json'));
const ts = require('typescript');

const CHECK_ONLY = process.argv.includes('--check');

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function relPosix(from, to) {
  return path.relative(from, to).split(path.sep).join('/');
}

function isProductionTs(fileName) {
  const norm = fileName.split(path.sep).join('/');
  if (!norm.endsWith('.ts')) return false;
  if (norm.endsWith('.spec.ts')) return false;
  if (norm.endsWith('/test.ts')) return false;
  return norm.includes('/frontend/src/') || norm.includes('frontend/src/');
}

function typeText(checker, node) {
  if (!node) return 'unknown';
  try {
    const t = checker.getTypeAtLocation(node);
    return checker.typeToString(t);
  } catch {
    return node.getText?.() ?? 'unknown';
  }
}

function paramDocs(checker, params) {
  return params.map((p) => {
    const name = p.name?.getText?.() ?? 'arg';
    const optional = Boolean(p.questionToken) || Boolean(p.initializer);
    let typeStr = 'unknown';
    if (p.type) {
      typeStr = p.type.getText();
    } else {
      typeStr = typeText(checker, p);
    }
    const def = p.initializer ? ` default=${p.initializer.getText()}` : '';
    const opt = optional ? ' (optional)' : '';
    return { name, typeStr, note: `${opt}${def}`.trim() };
  });
}

function returnDocs(checker, node, signature) {
  if (node.type) return node.type.getText();
  if (signature) {
    try {
      return checker.typeToString(signature.getReturnType());
    } catch {
      /* fall through */
    }
  }
  return 'unknown';
}

function collectCallsInNode(node) {
  const calls = new Set();
  function visit(n) {
    if (ts.isCallExpression(n)) {
      const expr = n.expression;
      if (ts.isIdentifier(expr)) {
        calls.add(`${expr.text}()`);
      } else if (ts.isPropertyAccessExpression(expr)) {
        calls.add(`${expr.getText()}()`);
      } else if (ts.isElementAccessExpression(expr)) {
        calls.add(`${expr.getText()}()`);
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(node);
  return [...calls].sort();
}

function modifiersOf(node) {
  if (!ts.canHaveModifiers(node)) return [];
  return ts.getModifiers(node) ?? [];
}

function isExported(node, parent) {
  const mods = modifiersOf(node);
  if (mods.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return true;
  if (
    parent &&
    ts.isVariableStatement(parent) &&
    modifiersOf(parent).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
  ) {
    return true;
  }
  return false;
}

function visibilityOf(node) {
  const mods = modifiersOf(node);
  if (mods.some((m) => m.kind === ts.SyntaxKind.PrivateKeyword)) return 'private';
  if (mods.some((m) => m.kind === ts.SyntaxKind.ProtectedKeyword)) return 'protected';
  if (mods.some((m) => m.kind === ts.SyntaxKind.PublicKeyword)) return 'public';
  return 'public';
}

/**
 * @typedef {{
 *   name: string,
 *   kind: string,
 *   line: number,
 *   exported: boolean,
 *   visibility: string,
 *   parameters: {name:string,typeStr:string,note:string}[],
 *   returns: string,
 *   calls: string[],
 *   decorators: string[],
 *   parentClass?: string,
 * }} SymbolDoc
 */

function extractFromSourceFile(sf, checker) {
  /** @type {SymbolDoc[]} */
  const symbols = [];
  const fileText = sf.getFullText();

  function addSymbol(doc) {
    symbols.push(doc);
  }

  function decoratorsOf(node) {
    const decs = ts.canHaveDecorators(node) ? ts.getDecorators(node) : undefined;
    if (!decs?.length) return [];
    return decs.map((d) => d.getText());
  }

  function handleFunctionLike(node, name, kind, parentClass, parentStmt) {
    const sig = checker.getSignatureFromNode?.(node) ??
      (checker.getSignaturesOfType
        ? undefined
        : undefined);
    let signature = null;
    try {
      const sym = checker.getSymbolAtLocation(node.name ?? node);
      if (sym) {
        const type = checker.getTypeOfSymbolAtLocation(sym, node);
        signature = type.getCallSignatures()?.[0] ?? null;
      }
    } catch {
      signature = null;
    }

    const body = ts.isFunctionLike(node) ? node.body : undefined;
    const calls = body ? collectCallsInNode(body) : [];

    addSymbol({
      name,
      kind,
      line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
      exported: isExported(node, parentStmt),
      visibility: visibilityOf(node),
      parameters: paramDocs(checker, node.parameters ?? []),
      returns: returnDocs(checker, node, signature),
      calls,
      decorators: decoratorsOf(node),
      parentClass,
    });
  }

  function visit(node, parentClass, parentStmt) {
    if (ts.isFunctionDeclaration(node) && node.name) {
      handleFunctionLike(node, node.name.text, 'function', parentClass, parentStmt);
    } else if (ts.isClassDeclaration(node) && node.name) {
      const className = node.name.text;
      addSymbol({
        name: className,
        kind: 'class',
        line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
        exported: isExported(node, parentStmt),
        visibility: 'public',
        parameters: [],
        returns: '—',
        calls: [],
        decorators: decoratorsOf(node),
      });
      for (const member of node.members) {
        if (ts.isConstructorDeclaration(member)) {
          handleFunctionLike(member, 'constructor', 'constructor', className, node);
        } else if (ts.isMethodDeclaration(member) && member.name) {
          const mName = member.name.getText();
          handleFunctionLike(member, mName, 'method', className, node);
        } else if (ts.isGetAccessorDeclaration(member) && member.name) {
          handleFunctionLike(member, `get ${member.name.getText()}`, 'getter', className, node);
        } else if (ts.isSetAccessorDeclaration(member) && member.name) {
          handleFunctionLike(member, `set ${member.name.getText()}`, 'setter', className, node);
        } else if (
          ts.isPropertyDeclaration(member) &&
          member.initializer &&
          (ts.isArrowFunction(member.initializer) ||
            ts.isFunctionExpression(member.initializer))
        ) {
          const pName = member.name?.getText?.() ?? 'property';
          handleFunctionLike(
            member.initializer,
            pName,
            'const-fn',
            className,
            member,
          );
        }
      }
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (
          decl.initializer &&
          (ts.isArrowFunction(decl.initializer) ||
            ts.isFunctionExpression(decl.initializer))
        ) {
          const name = decl.name.getText();
          handleFunctionLike(
            decl.initializer,
            name,
            'const-fn',
            parentClass,
            node,
          );
        }
      }
    } else if (ts.isInterfaceDeclaration(node) && node.name) {
      addSymbol({
        name: node.name.text,
        kind: 'interface',
        line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
        exported: isExported(node, parentStmt),
        visibility: 'public',
        parameters: [],
        returns: '—',
        calls: [],
        decorators: [],
      });
      for (const member of node.members) {
        if (ts.isMethodSignature(member) && member.name) {
          addSymbol({
            name: member.name.getText(),
            kind: 'method-signature',
            line: sf.getLineAndCharacterOfPosition(member.getStart(sf)).line + 1,
            exported: false,
            visibility: 'public',
            parameters: paramDocs(checker, [...(member.parameters ?? [])]),
            returns: member.type ? member.type.getText() : 'unknown',
            calls: [],
            decorators: [],
            parentClass: node.name.text,
          });
        } else if (ts.isCallSignatureDeclaration(member)) {
          addSymbol({
            name: '(call)',
            kind: 'call-signature',
            line: sf.getLineAndCharacterOfPosition(member.getStart(sf)).line + 1,
            exported: false,
            visibility: 'public',
            parameters: paramDocs(checker, [...(member.parameters ?? [])]),
            returns: member.type ? member.type.getText() : 'unknown',
            calls: [],
            decorators: [],
            parentClass: node.name.text,
          });
        } else if (ts.isPropertySignature(member) && member.name) {
          addSymbol({
            name: member.name.getText(),
            kind: 'property-signature',
            line: sf.getLineAndCharacterOfPosition(member.getStart(sf)).line + 1,
            exported: false,
            visibility: 'public',
            parameters: [],
            returns: member.type ? member.type.getText() : 'unknown',
            calls: [],
            decorators: [],
            parentClass: node.name.text,
          });
        }
      }
    } else if (ts.isTypeAliasDeclaration(node) && node.name) {
      addSymbol({
        name: node.name.text,
        kind: 'type-alias',
        line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
        exported: isExported(node, parentStmt),
        visibility: 'public',
        parameters: [],
        returns: node.type ? node.type.getText() : 'unknown',
        calls: [],
        decorators: [],
      });
    } else if (ts.isEnumDeclaration(node) && node.name) {
      addSymbol({
        name: node.name.text,
        kind: 'enum',
        line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
        exported: isExported(node, parentStmt),
        visibility: 'public',
        parameters: [],
        returns: '—',
        calls: [],
        decorators: [],
      });
    }

    ts.forEachChild(node, (child) => visit(child, parentClass, node));
  }

  visit(sf, undefined, undefined);
  void fileText;
  return symbols;
}

function renderSymbol(sym, repoRelFile) {
  const lines = [];
  const title = sym.parentClass ? `${sym.parentClass}.${sym.name}` : sym.name;
  lines.push(`### \`${title}\``);
  lines.push(`- **Kind:** ${sym.kind}`);
  lines.push(`- **File:** \`${repoRelFile}:${sym.line}\``);
  lines.push(`- **Export:** ${sym.exported ? 'yes' : 'no'}`);
  lines.push(`- **Visibility:** ${sym.visibility}`);
  if (sym.decorators?.length) {
    lines.push(`- **Decorators:** ${sym.decorators.map((d) => `\`${d}\``).join(', ')}`);
  }
  if (sym.parameters.length) {
    lines.push('- **Parameters:**');
    for (const p of sym.parameters) {
      const note = p.note ? ` — ${p.note}` : '';
      lines.push(`  - \`${p.name}\`: \`${p.typeStr}\`${note}`);
    }
  } else if (['function', 'method', 'constructor', 'const-fn', 'getter', 'setter', 'method-signature', 'call-signature'].includes(sym.kind)) {
    lines.push('- **Parameters:** *(none)*');
  }
  if (sym.kind !== 'class' && sym.kind !== 'enum' && sym.kind !== 'interface') {
    lines.push(`- **Returns:** \`${sym.returns}\``);
  }
  if (sym.calls.length) {
    lines.push(`- **Calls:** ${sym.calls.map((c) => `\`${c}\``).join(', ')}`);
  } else if (['function', 'method', 'constructor', 'const-fn'].includes(sym.kind)) {
    lines.push('- **Calls:** *(none in body)*');
  }
  lines.push('- **Called by:** see module reverse index / flow diagrams');
  lines.push('');
  return lines.join('\n');
}

function buildReverseIndex(symbols) {
  /** @type {Map<string, string[]>} */
  const calledBy = new Map();
  for (const sym of symbols) {
    const caller = sym.parentClass ? `${sym.parentClass}.${sym.name}` : sym.name;
    for (const call of sym.calls) {
      const base = call.replace(/\(\)$/, '').split('.').pop();
      if (!base) continue;
      const list = calledBy.get(base) ?? [];
      list.push(caller);
      calledBy.set(base, list);
    }
  }
  return calledBy;
}

function renderFileMarkdown(repoRelFile, symbols) {
  const reverse = buildReverseIndex(symbols);
  const lines = [];
  lines.push(`# \`${repoRelFile}\``);
  lines.push('');
  lines.push(`Generated API reference. Symbols: **${symbols.length}**.`);
  lines.push('');
  lines.push('## Reverse call index (same-file)');
  lines.push('');
  if (reverse.size === 0) {
    lines.push('*(no intra-file calls recorded)*');
    lines.push('');
  } else {
    for (const [callee, callers] of [...reverse.entries()].sort((a, b) =>
      a[0].localeCompare(b[0]),
    )) {
      const uniq = [...new Set(callers)].sort();
      lines.push(`- \`${callee}\` ← ${uniq.map((c) => `\`${c}\``).join(', ')}`);
    }
    lines.push('');
  }
  lines.push('## Symbols');
  lines.push('');
  for (const sym of symbols) {
    const baseName = sym.name.replace(/^get |^set /, '');
    const callers = reverse.get(baseName) ?? reverse.get(sym.name);
    let block = renderSymbol(sym, repoRelFile);
    if (callers?.length) {
      block = block.replace(
        '- **Called by:** see module reverse index / flow diagrams',
        `- **Called by:** ${[...new Set(callers)].map((c) => `\`${c}\``).join(', ')}`,
      );
    }
    lines.push(block);
  }
  return lines.join('\n');
}

function main() {
  const configPath = path.join(FRONTEND_ROOT, 'tsconfig.app.json');
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  if (configFile.error) {
    console.error(ts.formatDiagnostic(configFile.error, {
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => FRONTEND_ROOT,
      getNewLine: () => '\n',
    }));
    process.exit(1);
  }

  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    FRONTEND_ROOT,
  );

  const program = ts.createProgram({
    rootNames: parsed.fileNames,
    options: parsed.options,
  });
  const checker = program.getTypeChecker();

  const sourceFiles = program
    .getSourceFiles()
    .filter((sf) => !sf.isDeclarationFile && isProductionTs(sf.fileName));

  /** @type {{path:string,sha256:string,side:string}[]} */
  const manifestEntries = [];
  /** @type {{path:string,symbolCount:number}[]} */
  const indexRows = [];

  const outFiles = new Map();

  for (const sf of sourceFiles) {
    const abs = path.resolve(sf.fileName);
    const repoRel = relPosix(REPO_ROOT, abs);
    const srcRel = relPosix(path.join(FRONTEND_ROOT, 'src'), abs);
    const symbols = extractFromSourceFile(sf, checker);
    const md = renderFileMarkdown(repoRel, symbols);
    const outPath = path.join(OUT_ROOT, `${srcRel}.md`);
    outFiles.set(outPath, md);
    manifestEntries.push({
      path: repoRel,
      sha256: sha256File(abs),
      side: 'frontend',
    });
    indexRows.push({ path: repoRel, symbolCount: symbols.length });
  }

  indexRows.sort((a, b) => a.path.localeCompare(b.path));
  manifestEntries.sort((a, b) => a.path.localeCompare(b.path));

  const indexMd = [
    '# Frontend API reference',
    '',
    `Production TypeScript modules under \`frontend/src\` (specs excluded). **${indexRows.length}** files.`,
    '',
    '| File | Symbols |',
    '|------|---------|',
    ...indexRows.map((r) => {
      const underSrc = r.path.replace(/^frontend\/src\//, '');
      return `| [${r.path}](./${underSrc}.md) | ${r.symbolCount} |`;
    }),
    '',
  ].join('\n');

  if (CHECK_ONLY) {
    let existing = { files: [] };
    if (fs.existsSync(MANIFEST_PATH)) {
      existing = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    }
    const prev = new Map(
      (existing.files ?? [])
        .filter((e) => e.side === 'frontend')
        .map((e) => [e.path, e.sha256]),
    );
    let stale = false;
    for (const e of manifestEntries) {
      if (prev.get(e.path) !== e.sha256) {
        console.error(`STALE frontend: ${e.path}`);
        stale = true;
      }
    }
    for (const key of prev.keys()) {
      if (!manifestEntries.some((e) => e.path === key)) {
        console.error(`MISSING from scan (removed?): ${key}`);
        stale = true;
      }
    }
    if (stale) process.exit(2);
    console.log(`OK frontend check (${manifestEntries.length} files)`);
    return;
  }

  // Clean previous generated md (keep directory)
  if (fs.existsSync(OUT_ROOT)) {
    for (const entry of fs.readdirSync(OUT_ROOT, { recursive: true })) {
      const full = path.join(OUT_ROOT, entry);
      if (fs.statSync(full).isFile() && full.endsWith('.md')) {
        fs.unlinkSync(full);
      }
    }
  }

  for (const [outPath, md] of outFiles) {
    ensureDir(path.dirname(outPath));
    fs.writeFileSync(outPath, md, 'utf8');
  }
  ensureDir(OUT_ROOT);
  fs.writeFileSync(path.join(OUT_ROOT, 'INDEX.md'), indexMd, 'utf8');

  // Merge manifest with backend entries if present
  let existing = { generatedAt: null, files: [] };
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {
      existing = { generatedAt: null, files: [] };
    }
  }
  const kept = (existing.files ?? []).filter((e) => e.side !== 'frontend');
  const merged = {
    generatedAt: new Date().toISOString(),
    files: [...kept, ...manifestEntries].sort((a, b) =>
      a.path.localeCompare(b.path),
    ),
  };
  ensureDir(path.dirname(MANIFEST_PATH));
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');

  console.log(
    `Generated frontend API docs: ${indexRows.length} files → ${relPosix(REPO_ROOT, OUT_ROOT)}`,
  );
}

main();
