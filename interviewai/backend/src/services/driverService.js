/**
 * Turns a candidate's function into a complete program that can be sent to
 * Judge0. A problem describes its function once (see `signature` on Problem):
 *
 *   { name: 'twoSum', params: [{ name: 'nums', type: 'int[]' }, ...], returns: 'int[]' }
 *
 * The generated program calls the function once per test case and prints one
 * marked line per result. All cases go in a single program, so a submission
 * costs one Judge0 call instead of one per test case.
 */
const ApiError = require('../utils/ApiError');

const TYPES = {
  int: { cpp: 'int', java: 'int' },
  bool: { cpp: 'bool', java: 'boolean' },
  string: { cpp: 'string', java: 'String' },
  'int[]': { cpp: 'vector<int>', java: 'int[]' },
  'string[]': { cpp: 'vector<string>', java: 'String[]' },
  'int[][]': { cpp: 'vector<vector<int>>', java: 'int[][]' },
  list: { cpp: 'ListNode*', java: 'ListNode' },
  'list[]': { cpp: 'vector<ListNode*>', java: 'ListNode[]' },
  // Written level by level, with null for a missing child: [3,9,20,null,null,15,7]
  tree: { cpp: 'TreeNode*', java: 'TreeNode' },
};
const LANGUAGES = ['python', 'javascript', 'cpp', 'java'];
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

// mergeKLists -> merge_k_lists
const toSnakeCase = (name) =>
  name.replace(/([A-Z])([A-Z][a-z])/g, '$1_$2').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

function assertSignature(signature) {
  const valid =
    signature &&
    IDENTIFIER.test(signature.name || '') &&
    TYPES[signature.returns] &&
    signature.params?.length > 0 &&
    signature.params.every((p) => IDENTIFIER.test(p.name || '') && TYPES[p.type]);
  if (!valid) {
    throw new ApiError(400, 'This problem cannot be run yet: its function signature is missing or invalid.');
  }
}

/** One line of input per parameter. Strings are written without quotes. */
function parseInput(signature, input) {
  const lines = input.split('\n');
  if (lines.length < signature.params.length) {
    throw new ApiError(500, 'A test case for this problem has too few input lines.');
  }
  return signature.params.map((p, i) => {
    if (p.type === 'string') return lines[i];
    try {
      return JSON.parse(lines[i]);
    } catch (err) {
      throw new ApiError(500, 'A test case for this problem has invalid input.');
    }
  });
}

// --- Literals for the compiled languages ---

function cppLiteral(type, v) {
  if (type === 'string') return `string(${JSON.stringify(v)})`;
  if (type === 'list') return `makeList({${v.join(',')}})`;
  if (type === 'tree') return `makeTree("${v.map(String).join(' ')}")`;
  if (type.endsWith('[]')) {
    const inner = type.slice(0, -2);
    return `${TYPES[type].cpp}{${v.map((x) => cppLiteral(inner, x)).join(',')}}`;
  }
  return String(v);
}

function javaLiteral(type, v) {
  if (type === 'string') return JSON.stringify(v);
  if (type === 'list') return `Main.makeList(new int[]{${v.join(',')}})`;
  if (type === 'tree') return `Main.makeTree("${v.map(String).join(' ')}")`;
  if (type.endsWith('[]')) {
    const inner = type.slice(0, -2);
    return `new ${TYPES[type].java}{${v.map((x) => javaLiteral(inner, x)).join(',')}}`;
  }
  return String(v);
}

// --- Program builders ---

function buildPython({ signature, cases, code, marker }) {
  const isList = signature.params.map((p) => p.type);
  return `import json, sys
from typing import *
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
${code}

def __arg(kind, v):
    if kind == 'list':
        head = None
        for x in reversed(v):
            head = ListNode(x, head)
        return head
    if kind == 'list[]':
        return [__arg('list', x) for x in v]
    if kind == 'tree':
        nodes = [None if x is None else TreeNode(x) for x in v]
        rest = iter(nodes[1:])
        for node in nodes:
            if node is not None:
                node.left = next(rest, None)
                node.right = next(rest, None)
        return nodes[0] if nodes else None
    return v
def __result(v):
    if ${signature.returns === 'tree' ? 'True' : 'False'}:
        out, level = [], [v]
        for node in level:
            out.append(None if node is None else node.val)
            if node is not None:
                level += [node.left, node.right]
        while out and out[-1] is None:
            out.pop()
        return out
    if ${signature.returns === 'list' ? 'True' : 'False'}:
        out = []
        while v is not None:
            out.append(v.val)
            v = v.next
        return out
    return v
def __target():
    g = globals()
    for n in (${JSON.stringify(toSnakeCase(signature.name))}, ${JSON.stringify(signature.name)}):
        if n in g:
            return g[n]
    return getattr(Solution(), ${JSON.stringify(signature.name)})
for __i, __case in enumerate(json.loads(${JSON.stringify(JSON.stringify(cases))})):
    try:
        __a = [__arg(k, v) for k, v in zip(json.loads(${JSON.stringify(JSON.stringify(isList))}), __case)]
        __r = json.dumps(__result(__target()(*__a)))
        print("\\n${marker}" + str(__i) + ":ok:" + __r, flush=True)
    except Exception as e:
        print("\\n${marker}" + str(__i) + ":error:" + (type(e).__name__ + ": " + str(e)).replace("\\n", " "), flush=True)
`;
}

function buildJavascript({ signature, cases, code, marker }) {
  const types = signature.params.map((p) => p.type);
  return `class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
class TreeNode {
  constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
${code}
;(function () {
  const arg = (kind, v) => {
    if (kind === 'list') return v.reduceRight((next, x) => new ListNode(x, next), null);
    if (kind === 'list[]') return v.map((x) => arg('list', x));
    if (kind === 'tree') {
      const nodes = v.map((x) => (x === null ? null : new TreeNode(x)));
      let next = 1;
      for (const node of nodes) {
        if (!node) continue;
        node.left = nodes[next++] || null;
        node.right = nodes[next++] || null;
      }
      return nodes[0] || null;
    }
    return v;
  };
  const result = (v) => {
    if (${signature.returns === 'tree'}) {
      const level = [v];
      const values = [];
      for (const node of level) {
        values.push(node ? node.val : null);
        if (node) level.push(node.left, node.right);
      }
      while (values.length && values[values.length - 1] === null) values.pop();
      return values;
    }
    if (!${signature.returns === 'list'}) return v === undefined ? null : v;
    const out = [];
    for (let n = v; n; n = n.next) out.push(n.val);
    return out;
  };
  const types = ${JSON.stringify(types)};
  ${JSON.stringify(cases)}.forEach((values, i) => {
    try {
      const args = values.map((v, k) => arg(types[k], v));
      const r = typeof ${signature.name} === 'function' ? ${signature.name}(...args) : new Solution().${signature.name}(...args);
      console.log('\\n${marker}' + i + ':ok:' + JSON.stringify(result(r)));
    } catch (e) {
      console.log('\\n${marker}' + i + ':error:' + String(e).replace(/\\n/g, ' '));
    }
  });
})();
`;
}

function buildCpp({ signature, cases, code, marker }) {
  const inClass = /\b(class|struct)\s+Solution\b/.test(code);
  const calls = cases
    .map((values, i) => {
      const decls = values.map((v, k) => `auto a${k} = ${cppLiteral(signature.params[k].type, v)};`).join(' ');
      const args = values.map((_, k) => `a${k}`).join(', ');
      return `  try { ${decls} ${inClass ? 'Solution s; ' : ''}auto r = ${inClass ? 's.' : ''}${signature.name}(${args}); cout << "\\n${marker}${i}:ok:"; put(r); cout << endl; }
  catch (const exception& e) { cout << "\\n${marker}${i}:error:" << e.what() << endl; }`;
    })
    .join('\n');
  return `#include <algorithm>
#include <climits>
#include <cmath>
#include <deque>
#include <functional>
#include <iostream>
#include <map>
#include <numeric>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;
struct ListNode {
  int val; ListNode* next;
  ListNode() : val(0), next(nullptr) {}
  ListNode(int x) : val(x), next(nullptr) {}
  ListNode(int x, ListNode* n) : val(x), next(n) {}
};
struct TreeNode {
  int val; TreeNode* left; TreeNode* right;
  TreeNode() : val(0), left(nullptr), right(nullptr) {}
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
  TreeNode(int x, TreeNode* l, TreeNode* r) : val(x), left(l), right(r) {}
};
${code}

namespace driver {
ListNode* makeList(const vector<int>& v) {
  ListNode* head = nullptr;
  for (int i = (int)v.size() - 1; i >= 0; i--) head = new ListNode(v[i], head);
  return head;
}
TreeNode* makeTree(const string& text) {
  vector<TreeNode*> nodes;
  stringstream in(text);
  for (string x; in >> x;) nodes.push_back(x == "null" ? nullptr : new TreeNode(stoi(x)));
  size_t next = 1;
  for (TreeNode* node : nodes) {
    if (!node) continue;
    if (next < nodes.size()) node->left = nodes[next++];
    if (next < nodes.size()) node->right = nodes[next++];
  }
  return nodes.empty() ? nullptr : nodes[0];
}
void put(int v) { cout << v; }
void put(bool v) { cout << (v ? "true" : "false"); }
void put(const string& s) {
  cout << '"';
  for (char c : s) { if (c == '"' || c == '\\\\') cout << '\\\\'; cout << c; }
  cout << '"';
}
void put(ListNode* n) {
  cout << '[';
  for (bool first = true; n; n = n->next, first = false) { if (!first) cout << ','; cout << n->val; }
  cout << ']';
}
void put(TreeNode* root) {
  vector<TreeNode*> level{root};
  for (size_t i = 0; i < level.size(); i++) {
    TreeNode* node = level[i];
    if (node) { level.push_back(node->left); level.push_back(node->right); }
  }
  while (!level.empty() && !level.back()) level.pop_back();
  cout << '[';
  for (size_t i = 0; i < level.size(); i++) {
    if (i) cout << ',';
    if (level[i]) cout << level[i]->val; else cout << "null";
  }
  cout << ']';
}
template <class T> void put(const vector<T>& v) {
  cout << '[';
  for (size_t i = 0; i < v.size(); i++) { if (i) cout << ','; T x = v[i]; put(x); }
  cout << ']';
}
void run() {
${calls}
}
}
int main() { driver::run(); return 0; }
`;
}

function buildJava({ signature, cases, code, marker }) {
  // Imports have to come first in the file, so lift them out of the candidate's code.
  const imports = code.match(/^\s*import\s+[\w.*\s]+;/gm) || [];
  let body = code.replace(/^\s*import\s+[\w.*\s]+;/gm, '');
  body = /\bclass\s+Solution\b/.test(body)
    ? body.replace(/\bpublic\s+(final\s+)?class\s+Solution\b/, 'class Solution')
    : `class Solution {\n${body}\n}`;
  const calls = cases
    .map((values, i) => {
      const args = values.map((v, k) => javaLiteral(signature.params[k].type, v)).join(', ');
      return `    try { System.out.println("\\n${marker}${i}:ok:" + json(new Solution().${signature.name}(${args}))); }
    catch (Exception e) { System.out.println("\\n${marker}${i}:error:" + String.valueOf(e).replace("\\n", " ")); }`;
    })
    .join('\n');
  return `import java.util.*;
${imports.join('\n')}
class ListNode {
  int val; ListNode next;
  ListNode() {}
  ListNode(int val) { this.val = val; }
  ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
class TreeNode {
  int val; TreeNode left; TreeNode right;
  TreeNode() {}
  TreeNode(int val) { this.val = val; }
  TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
${body}
public class Main {
  static ListNode makeList(int[] v) {
    ListNode head = null;
    for (int i = v.length - 1; i >= 0; i--) head = new ListNode(v[i], head);
    return head;
  }
  static TreeNode makeTree(String text) {
    if (text.isEmpty()) return null;
    List<TreeNode> nodes = new ArrayList<>();
    for (String x : text.split(" ")) nodes.add(x.equals("null") ? null : new TreeNode(Integer.parseInt(x)));
    int next = 1;
    for (TreeNode node : nodes) {
      if (node == null) continue;
      if (next < nodes.size()) node.left = nodes.get(next++);
      if (next < nodes.size()) node.right = nodes.get(next++);
    }
    return nodes.get(0);
  }
  static String json(Object o) {
    if (o instanceof String) return "\\"" + ((String) o).replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\"";
    List<String> parts = new ArrayList<>();
    if (o instanceof ListNode) { for (ListNode n = (ListNode) o; n != null; n = n.next) parts.add("" + n.val); }
    else if (o instanceof TreeNode) {
      List<TreeNode> level = new ArrayList<>();
      level.add((TreeNode) o);
      for (int i = 0; i < level.size(); i++) {
        TreeNode n = level.get(i);
        parts.add(n == null ? "null" : "" + n.val);
        if (n != null) { level.add(n.left); level.add(n.right); }
      }
      while (parts.get(parts.size() - 1).equals("null")) parts.remove(parts.size() - 1);
    }
    else if (o instanceof int[]) { for (int x : (int[]) o) parts.add("" + x); }
    else if (o instanceof Object[]) { for (Object x : (Object[]) o) parts.add(json(x)); }
    else if (o == null) return ${['list', 'tree'].includes(signature.returns) ? '"[]"' : '"null"'};
    else return String.valueOf(o);
    return "[" + String.join(",", parts) + "]";
  }
  public static void main(String[] args) {
${calls}
  }
}
`;
}

const BUILDERS = { python: buildPython, javascript: buildJavascript, cpp: buildCpp, java: buildJava };

function buildProgram({ language, signature, inputs, code, marker }) {
  if (!BUILDERS[language]) throw new ApiError(400, `Unsupported language: ${language}`);
  assertSignature(signature);
  const cases = inputs.map((input) => parseInput(signature, input));
  return BUILDERS[language]({ signature, cases, code, marker });
}

/** Empty function in each language, shown in the editor when a problem opens. */
function buildStarterCode(signature) {
  assertSignature(signature);
  const names = signature.params.map((p) => p.name).join(', ');
  const typed = (lang) =>
    signature.params
      .map((p) => {
        const ref = lang === 'cpp' && (p.type.endsWith('[]') || p.type === 'string') ? '&' : '';
        return `${TYPES[p.type][lang]}${ref} ${p.name}`;
      })
      .join(', ');
  return {
    python: `def ${toSnakeCase(signature.name)}(${names}):\n    pass\n`,
    javascript: `function ${signature.name}(${names}) {\n  \n}\n`,
    cpp: `${TYPES[signature.returns].cpp} ${signature.name}(${typed('cpp')}) {\n    \n}\n`,
    java: `public ${TYPES[signature.returns].java} ${signature.name}(${typed('java')}) {\n    \n}\n`,
  };
}

module.exports = { buildProgram, buildStarterCode, assertSignature, LANGUAGES, TYPES };
