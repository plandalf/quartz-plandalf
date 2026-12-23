# Plandalf for Quartz

Add Checkouts and Deadline timers to Quartz notes. The SDK stays loaded during client navigation.

Setup guide with screenshots: https://plandalf.com/docs/frameworks/quartz

Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

The browser loads `https://<host>/js/plandalf-sdk.js` asynchronously once on pages with an element, or everywhere when Load on every page is on. The SDK can request Checkout and timer data. No API key or server calls to Plandalf are needed. Remove any separate SDK tag.

Use your shop's own host for Deadline timers. The default is admin.plandalf.dev. Use only subdomains of plandalf.dev. Load on every page defaults to off. See https://plandalf.com/docs/help/troubleshooting#csp for content security policy settings.

## Install

From the Quartz root run

    npm install https://github.com/plandalf/quartz-plandalf/releases/download/v1.0.0/plandalf-quartz-plandalf-1.0.0.tgz

Insert this entry under the existing plugins key in quartz.config.yaml and replace the host.

```yaml
  - source: "@plandalf/quartz-plandalf"
    enabled: true
    order: 5
    options:
      host: shop.plandalf.dev
      mode: live
      loadOnEveryPage: false
```

## Write a note

Use a Buy button to open a Checkout, Checkout to display it inline or DeadlineTimer to show a deadline.

~~~~markdown
```plandalf
{"type":"BuyButton","slug":"course","label":"Join now","align":"center"}
```

```plandalf
{"type":"Checkout","slug":"course"}
```

```plandalf
{"type":"DeadlineTimer","slug":"spring","frame":"bar"}
```
~~~~

- Checkout link (slug) accepts a slug or a pasted URL. The last path segment identifies the Checkout.
- Timer slug (slug on a timer, timer on a button) identifies the Deadline timer.
- Button text (label) defaults to Buy now.
- Opens as (frame) supports modal (Centred box), slideout (Panel from the side), bottom (Sheet from the bottom), fullscreen (Full screen).
- Shows as (frame on a timer) supports inline (In the page), bar (Floating bar), banner (Strip at the top of the page).
- Checkout size (size) supports standard, compact, wide, fullscreen.
- Alignment (align) supports left, center, right. CSS class (className) styles the button.
- Mode (mode) accepts live or test. Leave it out for the site default (initially live). For Test, add your site's address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account; without both the checkout is live even when you choose Test.

Run `npx quartz build`. To remove, delete the plugin entry before uninstalling the package. Replace fences to avoid showing their text.

Tested with Quartz 5.6.0 and Node 24.15.0 using npm test, a packed install, a full build and Chrome at 1280 and 390 pixels, including moving between notes without a page reload. No test payment was made. MIT licence.
