import { settings, element } from "./markup.js";

function client(src, always) {
  const selector = "[data-quartz-plandalf]";
  let previous = new WeakSet();
  // Remove hosts before micromorph can reuse them with different attributes.
  document.addEventListener("prenav", () => {
    previous = new WeakSet(document.body.querySelectorAll("*"));
    for (const node of document.querySelectorAll(selector)) {
      const handle = window.plandalf?.from?.(node);
      if (handle?.unmount) handle.unmount();
      else if (handle?.destroy) handle.destroy();
      else handle?.close?.();
      node.remove();
    }
  });
  function load() {
    if (
      !(always || document.querySelector(selector)) ||
      document.querySelector('script[src="' + src + '"]')
    )
      return;
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }
  document.addEventListener("nav", () => {
    // Micromorph turns existing elements into hosts by changing attributes.
    // The SDK only notices added elements, so put a fresh copy in place.
    for (const node of document.querySelectorAll(selector))
      if (previous.has(node)) node.replaceWith(node.cloneNode(true));
    load();
  });
  load();
}

function transform(node, file, config) {
  if (node.type === "code" && node.lang === "plandalf") {
    try {
      const { type, ...options } = JSON.parse(node.value);
      if (!["BuyButton", "DeadlineTimer", "Checkout"].includes(type))
        throw Error("Choose BuyButton, Checkout or DeadlineTimer");
      const [tagName, properties, label, align] = element(
        type,
        options,
        config,
        file,
      );
      properties["data-quartz-plandalf"] = "1";
      const data = { hName: "div", hProperties: properties, hChildren: [] };
      if (label) {
        data.hProperties = { style: "margin:1em 0;text-align:" + align };
        properties.style =
          "float:none;width:auto;background:#12645d;color:white;padding:.7em 1.3em;border:0;border-radius:4px;cursor:pointer";
        data.hChildren.push({
          type: "element",
          tagName,
          properties,
          children: [{ type: "text", value: label }],
        });
      }
      Object.assign(node, { type: "paragraph", children: [], data });
    } catch (error) {
      throw Error(file + " " + error.message);
    }
  }
  for (const child of node.children || []) transform(child, file, config);
}
export function Plandalf(options) {
  const config = settings(options, "quartz.config.yaml");
  return {
    name: "Plandalf",
    markdownPlugins: () => [
      () => (tree, file) => transform(tree, file.path, config),
    ],
    externalResources: () => ({
      js: [
        {
          loadTime: "afterDOMReady",
          contentType: "inline",
          moduleType: "module",
          script:
            "(" +
            client.toString() +
            ")(" +
            JSON.stringify(config.src) +
            "," +
            config.loadOnEveryPage +
            ")",
        },
      ],
    }),
  };
}
