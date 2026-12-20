import fs from "node:fs";
class Elem {
  constructor(name, nt = 1) {
    this.tagName = name.toUpperCase();
    this.nodeName = this.tagName;
    this.nodeType = nt;
    this.relList = { supports: () => true };
    this.options = [];
    this.style = { setProperty() {} };
    this.childNodes = [];
    this.ownerDocument = global.document;
    this.attributes = {};
  }
  addEventListener() {}
  removeEventListener() {}
  focus() {}
  appendChild(e) {
    this.childNodes.push(e);
    e.parentNode = this;
  }
  removeChild(e) {
    this.childNodes.splice(this.childNodes.indexOf(e), 1);
  }
  insertBefore(e, f) {
    this.childNodes.splice(this.childNodes.indexOf(f), 0, e);
  }
  setAttribute(n, v) {
    this.attributes[n] = v;
  }
  removeAttribute(n) {
    delete this.attributes[n];
  }
  get textContent() {
    return (
      this.nodeValue || this.childNodes.map((el) => el.textContent).join("")
    );
  }
  set textContent(str) {
    this.childNodes = [];
    this.nodeValue = str;
  }
  get firstChild() {
    return this.childNodes[0];
  }
  get props() {
    return this[Object.keys(this).find((k) => k.startsWith("__reactProps"))];
  }
  all() {
    return [this, ...this.childNodes.flatMap((el) => el.all())];
  }
}
global.window = global;
global.localStorage = {};
global.addEventListener = global.removeEventListener = () => {};
global.HTMLIFrameElement = class {};
global.document = new Elem("document", 9);
document.baseURI = "http://localhost/slot/demo/";
const root = new Elem("div");
Object.assign(document, {
  body: new Elem("body"),
  documentElement: new Elem("html"),
  createElement: (n) => new Elem(n),
  createElementNS: (_, n) => new Elem(n),
  createTextNode: (t) => Object.assign(new Elem("text", 3), { nodeValue: t }),
  getElementById: () => root,
});
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
await import(
  "../dist/assets/" +
    fs.readdirSync("dist/assets").find((n) => n.endsWith(".js"))
);
await delay(120);

const find = (txt) =>
  root
    .all()
    .findLast(
      (e) =>
        e.tagName === "BUTTON" &&
        (e.textContent.includes(txt) || e.attributes["aria-label"] === txt),
    );
async function click(txt) {
  const el = find(txt);
  if (!el) throw Error("Missing " + txt + " " + root.textContent);
  el.props.onClick();
  await delay(40);
}
async function hold() {
  find("Hold to unseal").props.onKeyDown({ key: "Enter" });
  await delay(2200);
}
await click("Preview Grail");
await hold();
if (
  !root.textContent.includes("Kashmir Sapphire") ||
  JSON.parse(localStorage.valcere).items.length
)
  throw Error("Grail preview failed");
await click("Lab dossier");
if (!root.textContent.includes("SAMPLE–26")) throw Error("Dossier missing");
await click("Close");
await click("Open Pack");
await hold();
await click("Vault & Keep");
await click("My Vault");
await click("Vaulted");
await click("Instant buyback");
await click("Confirm mock sale");
verifyLedger();
await click("Return to series");
await click("Open Pack");
await hold();
await click("Request insured delivery");
const submit = async () => {
  root
    .all()
    .find((e) => e.tagName === "FORM")
    .props.onSubmit({ preventDefault() {} });
  await delay(60);
};
await submit();
for (const title of ["Deposit a Stone", "Provide Liquidity"]) {
  await click("Return to series");
  await click(title);
  await submit();
  await submit();
}
verifyLedger();
await click("Return to series");
await click("Collector");
await click("Preview Collector");
await hold();
if (
  !root.textContent.includes("Aquamarine") ||
  JSON.parse(localStorage.valcere).items.length !== 2
)
  throw Error("Collector preview failed");
await click("Close");
await click("Sample balance");
await click("Reset demo");
await click("Confirm reset");
if (JSON.parse(localStorage.valcere).items.length) throw Error("Reset failed");
console.log("Reset ok");

function verifyLedger() {
  const data = JSON.parse(localStorage.valcere);
  const payout = [2975, 6375, 17000, 65875][data.items.at(-1).i];
  if (data.balance !== 25000 - 5000 * data.items.length + payout)
    throw Error("Incorrect buyback");
  if (
    data.items.length === 2 &&
    (data.items[0].status !== "Delivery requested" ||
      data.receipts.length !== 2)
  )
    throw Error("Missing submissions");
}
