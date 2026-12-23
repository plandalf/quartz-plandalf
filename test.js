import assert from "node:assert/strict";
import { Plandalf } from "./index.js";
import vm from "node:vm";
const plugin = Plandalf();
function parse(value) {
  const node = { type: "code", lang: "plandalf", value: JSON.stringify(value) };
  plugin.markdownPlugins()[0]()(node, { path: "note.md" });
  return node.data;
}
for (const host of ["plandalf.dev", "x.plandalf.dev.evil", 'x.plandalf.dev"'])
  assert.throws(() => Plandalf({ host }), /quartz.config/);
for (const arg of [
  {},
  { slug: '"bad' },
  { slug: "x", timer: "<x>" },
  { slug: "x", mode: ["live"] },
])
  assert.throws(() => parse({ type: "BuyButton", ...arg }), /note.md/);
const button = parse({
  type: "BuyButton",
  slug: "https://example.org/c/x/?a=b",
  label: "<script>",
}).hChildren[0];
assert.equal(button.properties["data-plandalf-present"], "x");
assert.equal(button.children[0].type, "text");
assert.equal(
  parse({ type: "DeadlineTimer", slug: "x" }).hProperties[
    "data-plandalf-frame"
  ],
  "inline",
);
assert.equal(
  parse({ type: "Checkout", slug: "x" }).hProperties["data-plandalf-mount"],
  "x",
);
let node,
  existing = [],
  script,
  removed = 0;
const events = {};
const document = {
  addEventListener: (k, f) => (events[k] = f),
  querySelector: (s) => (s.startsWith("script") ? script : node),
  querySelectorAll: () => [node],
  createElement: () => ({}),
  body: { querySelectorAll: () => existing },
  head: {
    appendChild: (s) => {
      assert.ok(!script);
      script = s;
    },
  },
};
vm.runInNewContext(plugin.externalResources().js[0].script, {
  document,
  window: { plandalf: { from: () => ({ unmount: () => removed++ }) } },
});
assert.ok(!script);
node = { remove: () => (node = null) };
events.nav();
events.nav();
assert.ok(script.async);
events.prenav();
assert.equal(removed, 1);
assert.equal(node, null);

// An element reused by navigation is replaced, a newly added one is left alone.
let replaced = 0;
const host = () => ({
  cloneNode: () => ({}),
  replaceWith: () => replaced++,
  remove() {},
});
const reused = host();
existing = [reused];
node = host();
events.prenav();
node = reused;
events.nav();
assert.equal(replaced, 1);
node = host();
events.nav();
assert.equal(replaced, 1);
