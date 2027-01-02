# WebMCP: How to Make Your Website Usable by AI Agents

**In short:** WebMCP lets a page tell an AI agent which actions it supports, so the agent does not have to guess from a screenshot. Add a few attributes to an existing HTML form, or register tools in JavaScript. It is still a trial and will change, so add the form attributes now, keep JavaScript tools behind feature detection, and do not depend on it yet.

AI agents already browse websites for people. They search for products, fill in forms and compare prices. The problem is how they do it. Most agents look at a screenshot or the accessibility tree, guess which button does what, click, wait, and look again. It is slow, it breaks every time you change your layout, and when it goes wrong the user blames your site.

WebMCP is the web platform's answer to this. Instead of making the agent guess, your page tells it directly: "here are the actions I support, here is the input each one needs, and here is the function to call." If you have used the Model Context Protocol (MCP) to give an AI assistant access to a backend, the idea will feel familiar. The difference is that WebMCP tools live in the page itself and run in the user's browser, with the user's session.

I am adding WebMCP to Seamline, a custom tailoring storefront I work on, so this post uses a store as the running example. The same ideas apply to any site with search, forms or a checkout.

## Where WebMCP stands today

WebMCP is a proposal from the W3C Web Machine Learning Community Group, with Chrome leading the implementation. Chrome released an early preview behind a flag in Chrome 146, and an origin trial runs from Chrome 149. Chrome's public plan lists Chrome 157 as the target for shipping on desktop and Android, but that can still move.

The API has already changed during the preview, which matters if you copy code from older blog posts. Early examples call `navigator.modelContext`. Chrome's current documentation uses `document.modelContext`, and several details such as unregistering and events have changed too. Everything in this post follows the current Chrome documentation. Expect more changes before it ships.

To try it locally today:

1. Open `chrome://flags/#enable-webmcp-testing` in Chrome.
2. Set it to **Enabled** and relaunch.

For a public site, register for the origin trial and add the token to your pages.

## Two ways to expose tools

WebMCP gives you two APIs. Use whichever fits each feature.

- **Declarative:** add a few attributes to an existing HTML form. The browser builds the tool definition from the form fields. This is the fastest way to start and needs almost no JavaScript.
- **Imperative:** register tools with JavaScript, with a name, a description, a JSON Schema for the input and a function to run. Use it for anything that is not a simple form, like search with filters, reading state or updating a cart.

## The declarative API: turn a form into a tool

Take a contact or support form. Two attributes on the `<form>` element make it a tool:

```html
<form toolname="requestTailoringConsultation"
      tooldescription="Book a free consultation with a tailor for a custom suit, shirt or shalwar kameez."
      action="/consultation" method="post">

  <label for="name">Your name</label>
  <input id="name" name="name" required>

  <label for="phone">Phone</label>
  <input id="phone" name="phone" type="tel" required>

  <select name="garment" required
          toolparamdescription="The type of garment the customer wants made.">
    <option value="suit">Two-piece suit</option>
    <option value="shirt">Dress shirt</option>
    <option value="kameez">Shalwar kameez</option>
  </select>

  <button type="submit">Book consultation</button>
</form>
```

That is it. The browser turns each field into a parameter in a JSON Schema. For the description of each parameter it uses `toolparamdescription` if you set it, then the field's `<label>`, then `aria-description`. This is one more reason to label your forms properly: good labels are now good agent instructions too.

When an agent calls the tool, the browser brings the form into focus and fills the fields, and the form stays visible to the user. By default the agent fills the form and the user presses submit. Add `toolautosubmit` to the form if you want the agent to submit it directly. For a booking or a payment I would leave it off, so the human makes the final click.

Browsers without WebMCP ignore these attributes, so there is no risk in adding them today.

### Knowing when an agent submitted the form

The submit event now has an `agentInvoked` flag. You can use it to return a structured answer to the agent instead of a full page reload:

```javascript
const form = document.querySelector("form[toolname]");

form.addEventListener("submit", (event) => {
  if (!event.agentInvoked) return; // normal human submit, nothing changes

  event.preventDefault();
  event.respondWith(
    fetch("/api/consultation", { method: "POST", body: new FormData(form) })
      .then((res) => res.ok
        ? "Consultation booked. The tailor will call within one working day."
        : "Booking failed. Ask the user to try again or call the shop.")
  );
});
```

You must call `preventDefault()` before `respondWith()`. The string you return is what the model reads, so write it as a short, clear answer, not as HTML.

There are also two events on `document.modelContext`, `toolactivated` and `toolcancel`, which tell you when an agent starts using a form tool or the user cancels it. I use them to show a small banner so the user knows an agent is filling the form.

## The imperative API: tools in JavaScript

Most useful store actions are not plain forms. Product search with filters is a good example. Here is a tool for it:

```javascript
if ("modelContext" in document) {
  await document.modelContext.registerTool({
    name: "search_products",
    description:
      "Search the shop's ready-to-wear products and accessories. " +
      "Returns name, price in PKR, available sizes and the product URL.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the customer is looking for, e.g. 'black kurta' or 'leather belt'." },
        category: { type: "string", enum: ["kurta", "shalwar-kameez", "shirts", "belts", "ties", "fragrances"] },
        maxPrice: { type: "number", description: "Maximum price in PKR." },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true },
    execute: async ({ query, category, maxPrice }) => {
      const params = new URLSearchParams({ q: query });
      if (category) params.set("category", category);
      if (maxPrice) params.set("maxPrice", String(maxPrice));

      const res = await fetch(`/api/products/search?${params}`);
      const items = await res.json();
      return JSON.stringify(items.slice(0, 10).map((p) => ({
        name: p.name, price: p.price, sizes: p.sizes, url: p.url,
      })));
    },
  });
}
```

A few details here are worth explaining.

**Feature detection.** Wrap registration in a check so nothing breaks in browsers without WebMCP. Chrome's documentation does not show an official check yet, so I test for `modelContext` on `document`, which is where the API lives now.

**The fetch call uses your existing API.** The tool runs in the page, with the user's cookies and session. You do not build a second API for agents. You also do not hand an agent any new credentials, which is one of the big advantages over a separate server-side MCP endpoint.

**Return less data than you have.** I limit results to ten and only include the fields an agent needs to answer. Every extra field costs the model tokens and gives it more chances to get confused.

**Annotations.** `readOnlyHint: true` tells the agent this tool does not change anything, so it can call it freely. Chrome documents four hints: `readOnlyHint`, `untrustedContentHint` for output that contains data you do not control (such as customer reviews), `consequentialHint` for actions that are significant or cannot be undone, and `debugging` for developer-only tools.

### A tool that changes state

Adding to the cart changes state, so I mark it clearly and keep the input strict:

```javascript
await document.modelContext.registerTool({
  name: "add_to_cart",
  description: "Add a product to the customer's cart. Use the product id returned by search_products.",
  inputSchema: {
    type: "object",
    properties: {
      productId: { type: "string" },
      size: { type: "string", description: "One of the sizes listed for the product." },
      quantity: { type: "integer", minimum: 1, maximum: 10, default: 1 },
    },
    required: ["productId", "size"],
  },
  execute: async ({ productId, size, quantity = 1 }) => {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, size, quantity }),
    });
    if (!res.ok) return `Could not add to cart: ${await res.text()}`;
    refreshCartBadge(); // keep the visible UI in sync
    return `Added ${quantity} x ${productId} (size ${size}) to the cart.`;
  },
});
```

Two things matter here. First, the `minimum` and `maximum` on quantity are a cheap safety net against an agent ordering 500 items by mistake. Your server must still validate everything, because the schema is a hint to the agent, not a security boundary. Second, I update the visible cart badge. The user is watching the page, and the page should always show what the agent did.

Placing the order is where I would use `consequentialHint: true`, or simply not expose it as a tool at all and let the agent bring the user to the checkout page.

### Registering and removing tools with the page

Tools should match what the user can do on the current page. Register them when a view appears and remove them when it goes away. The current API uses an `AbortSignal` for this. In a React or Next.js app, a small hook keeps it tidy:

```javascript
"use client";
import { useEffect } from "react";

export function useWebMcpTool(tool) {
  useEffect(() => {
    if (!("modelContext" in document)) return;
    const controller = new AbortController();
    document.modelContext.registerTool(tool, { signal: controller.signal });
    return () => controller.abort(); // unregister on unmount
  }, [tool.name]);
}
```

On a product page I register `add_to_cart` for that product and a `get_size_chart` tool. On the search page I register `search_products`. An agent sees only the actions that make sense where the user is.

## Security: what I check before exposing a tool

Giving agents a clean way to act on your site is good. Giving them a clean way to do damage is not. This is my checklist:

- **Same rules as your UI.** A tool should never be able to do something the logged-in user could not do by clicking. Reuse the same API endpoints and the same server-side authorization.
- **Validate on the server.** Treat tool input exactly like form input from the internet, because that is what it is.
- **Be careful with untrusted text.** Product reviews, user names and messages can contain instructions aimed at the agent. Mark tools that return such content with `untrustedContentHint`, and keep that content out of tools that also perform actions.
- **Keep consequential actions human.** Payments, deleting data and sending messages should end with the user pressing the button.
- **Know where tools can run.** WebMCP only works in origin-isolated documents, and the `tools` permissions policy blocks it in cross-origin iframes by default. A third-party widget cannot register tools on your page unless you add `allow="tools"` to its iframe. Do not add that without a reason.

## How to test it

Chrome DevTools can show your registered tools and how the browser parsed their JSON Schema, which catches most mistakes quickly. Chrome's team also published an inspector extension that lists the tools on a page and lets you call them by hand. I test every tool three ways: call it directly with valid input, call it with bad input, and let a real agent try a full task like "find a black kurta under 5,000 rupees and add a medium to my cart".

The third test is the useful one. It shows whether your names and descriptions are clear enough. If the agent picks the wrong tool or sends the wrong fields, the fix is almost always a better description, not more code.

## Should you add it now?

WebMCP is still a trial, and the API will change again before it ships. My advice:

- **Add the declarative attributes to your main forms now.** It costs minutes, browsers that do not support it ignore it, and well-labelled forms help accessibility anyway.
- **Build imperative tools behind feature detection** for your two or three most important tasks, such as search and add to cart, and keep them in one module so API changes are easy to follow.
- **Do not build anything that depends on it yet.** Agents will keep using screenshots and the accessibility tree for most sites for a while, so your normal UI and accessibility work still matter most.

Search engines taught us to structure pages for crawlers. Agents are the next visitor type, and WebMCP is the first serious attempt to give them a proper front door. Sites that are easy for agents to use will get more of their traffic, the same way fast, well-structured sites got more search traffic.
