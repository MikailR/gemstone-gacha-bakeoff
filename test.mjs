import { mkdirSync } from "node:fs";
mkdirSync(".tmp", { recursive: true });
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = "/previews/astra-3/";
const server = createServer(async (req, res) => {
  const path = req.url.slice(base.length) || "index.html";
  if (!req.url.startsWith(base) || path.includes(".."))
    return res.writeHead(404).end();
  try {
    const data = await readFile("dist/" + path);
    res.setHeader(
      "Content-Type",
      {
        html: "text/html",
        js: "text/javascript",
        css: "text/css",
        webp: "image/webp",
        woff2: "font/woff2",
      }[path.split(".").pop()] || "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4195, "127.0.0.1");
const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  await Promise.all(
    [1440, 390].map(async (width) => {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (!r.ok()) errors.push(r.url());
      });
      p.setDefaultTimeout(8000);
      await p.goto("http://127.0.0.1:4195" + base);
      const btn = (name) => p.getByRole("button", { name, exact: true }).last();
      const click = (name) => btn(name).click();
      const nav = async (name) => {
        if (width === 390) await click("Menu");
        await click(name);
      };
      async function shot(label) {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(900);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await p.screenshot({ path: ".tmp/" + label + width + ".png" });
      }
      async function rip(name) {
        await click(name);
        await btn("Hold to unseal").hover();
        await p.mouse.down();
        await p.waitForSelector(".burst");
        await p.mouse.up();
        await shot(name === "Preview Grail" ? "fire" : "light");
        await p.waitForSelector(".detail");
      }
      await shot("home");
      await rip("Open a Pack");
      await shot("pull");
      await click("Share pull");
      const download = p.waitForEvent("download");
      await click("Download pull card");
      assert((await download).suggestedFilename().endsWith(".png"));
      await click("Return to dossier");
      await click("Vault & Keep");
      await p.locator(".row").first().click();
      await click("Buyback · 85%");
      await click("Confirm sale");
      await click("Close");
      assert.match(await p.locator(".wallet").innerText(), /22,975/);
      await nav("The Salon");
      await rip("Preview Grail");
      await shot("grail");
      await click("Close");
      await rip("Open a Pack");
      await click("Request insured delivery");
      await click("Confirm request");
      await click("Close");
      await nav("Series Ledger");
      await click("Grail");
      assert.equal(await p.locator(".row").count(), 1);
      await nav("Syndicate");
      await p.locator("input").last().fill("DEMO-71");
      await click("Preview appraisal");
      await click("Submit for review");
      await p.getByText("Submission received").waitFor();
      await click("Provide Liquidity");
      await click("Review terms");
      await click("Confirm commitment");
      await p.getByText("Capital committed").waitFor();
      await shot("desk");
      assert.deepEqual(errors, []);
      console.log("Passed", width);
    }),
  );
} finally {
  await browser.close();
  server.close();
}
