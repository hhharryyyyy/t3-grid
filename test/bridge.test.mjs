import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const attach = createRequire(import.meta.url)("../bridge.cjs");

// The smallest T3 client bridge.cjs binds to, in the 0.1.16 layout or the
// later nightly one: the shared chunk is `collapsible-*` or
// `issuePresentation-*`, the chat chunk `ChatView-*` or `ThreadRouteView-*`,
// and device and scratch helpers sit in `ServerUpdateAction-*` or in main.
function client(layout, edit = {}) {
  const nightly = layout === "nightly";
  const shared = nightly ? "issuePresentation-A.js" : "collapsible-A.js";
  const chat = nightly ? "ThreadRouteView-A.js" : "ChatView-A.js";
  const server = nightly ? "main-A.js" : "ServerUpdateAction-A.js";
  const helpers =
    "function xS(e){let t=yS.state({environmentId:e,input:{}});return K.getNodes().has(t)}" +
    "function JJ(e){let t=e.registry;return{openScratchProject:r,startScratchThread:async t=>{}}}";
  const files = {
    "index-A.js": 'import("./main-A.js");',
    "main-A.js":
      `import{x as P}from"./${shared}";` +
      "let a=K.get(Ga.identitiesAtom).find(e=>e);K.get(i1.quietThreadShellsAtom);" +
      (nightly ? "Mc(e=>e(Yh.projectsAtom));K.subscribe(Yh.projectsAtom,i);" : "K.get(Yh.projectsAtom);") +
      "let f=wh(d);f===`ready`&&d.latestRun?.status===`failed`;" +
      "let r=X$.load();if(r){let s=r.routesById}" +
      "U(K,K1.familyAtom(e.environmentId,e.threadId));K.get(Kn.configValueAtom(e));" +
      "Ha(e,P.reportProfiles,{environmentId:e});" +
      "Y(H(),K.get(z)).find(e=>e.runtimeTabId===t);let q={runtimeTabId:xO(e,n.serverEpoch,n.tabId)};" +
      (nightly ? helpers + "export{yS as Us,DS as Js,JJ as Qq};" : ""),
    [shared]:
      "let i=e(S3.quietThreadAtom(t))?.projection.subagents??[];" +
      "export{S3 as ty,Gx as Gv,mo as mo};",
    [chat]:
      `import{Gv as xl}from"./${shared}";` +
      "xl.status({environmentId:E,input:{cwd:w,omitWorkingTreeFiles:!1}});" +
      "(0,Z.useRef)(null);(0,D.createPortal)(a,b);" +
      "(0,$.jsx)(P4,{value:!0,children:(0,$.jsx)(cu,{value:null,children:(0,$.jsx)(SP,{environmentId:n.environmentId,threadId:i,routeKind:`server`,embedded:e.parentPanel})})});" +
      (nightly
        ? "function gN(e){let t=(0,Q.c)(2),n;return t[0]===e.threadRef?n=t[1]:(n=hN(e.threadRef),t[0]=e.threadRef,t[1]=n),ln(n),v6(e.threadRef),null}"
        : "function gN(e){return ln(hN(pN())(e.threadRef)),v6(e.threadRef),null}") +
      "(0,$.jsx)(gN,{threadRef:T});" +
      "o?.querySelector(`[data-chat-composer-stack=\"true\"]`);o.getBoundingClientRect().height;",
    "_chat-A.js": "export{C as component}",
    "_chat.usage-A.js":
      `import{mo as A}from"./${shared}";` +
      "Y([{x:e.buckets.filter(f)}}]);return A(b,6)",
    "ThreadPreviewMiniPlayer-A.js":
      'import{s as ba,l as pa,u as co}from"./ServerBrowserSurface-A.js";' +
      "await ba(e.environmentId,t);document.body.append(c);let d=pa(c),g=1;" +
      "co({access:a,threadId:e.threadId,tabId:e.tabId,maxWidth:1})",
    "ServerBrowserSurface-A.js": "export{}",
    "draft-A.js":
      "function op(e){let t=()=>{let n=e.state.matches[0]}}" +
      "x.getDraftSessionByLogicalProjectKey;`/draft/$draftId`;export{op as r}",
    "DeviceStreamView-A.js":
      `import{Js as se}from"./${server}";` +
      "Y({renewAccess:()=>se(e.environmentId,e.hostId)});" +
      "st({" + (nightly ? "resolve:x," : "") +
      "environmentId:e.environmentId,hostId:e.hostId,platform:e.platform,deviceId:e.deviceId,access:a})",
    ...(nightly
      ? {}
      : { "ServerUpdateAction-A.js": helpers + "export{yS as Us,DS as Js,JJ as Qq};" }),
  };
  for (const [name, change] of Object.entries(edit))
    files[name] = typeof change === "function" ? change(files[name]) : change;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fleet-bridge-"));
  fs.mkdirSync(path.join(root, "assets"));
  for (const [name, code] of Object.entries(files))
    if (code != null) fs.writeFileSync(path.join(root, "assets", name), code);
  const html = '<html><head></head><body><div id="root"></div><script type="module" src="/assets/index-A.js"></script></body></html>';
  return { root, html, read: (name) => fs.readFileSync(path.join(root, "assets", name), "utf8") };
}

function build(layout, edit) {
  const c = client(layout, edit);
  const warnings = [];
  const warn = console.warn;
  console.warn = (message) => warnings.push(message);
  try {
    const result = attach(c.root, "r1", c.html);
    const link = c.read(result.revisedMain);
    return { ...result, warnings, link: link.slice(link.indexOf(";import { mountChat")) };
  } finally {
    console.warn = warn;
    fs.rmSync(c.root, { recursive: true });
  }
}

test("binds the 0.1.16 client, with its shared and server chunks", () => {
  const { link, warnings, chatFiles } = build("0.1.16");
  assert.equal(warnings.find((w) => /visit tracker/.test(w)), undefined);
  assert.deepEqual(chatFiles, ["ChatView-A-r1.js", "_chat-A-r1.js"]);
  assert.match(link, /import\("\.\/collapsible-A\.js"\), import\("\.\/ServerUpdateAction-A\.js"\)/);
  assert.match(link, /store: K, machines: Ga, threads: i1, projects: Yh,/);
  assert.match(link, /devices: server\.Us, deviceAccess: server\.Js,/);
  assert.match(link, /scratch: env => server\.Qq\(/);
  assert.match(link, /status: wh, router: X\$, families: K1, config: Kn, git: deps\.Gv, detail: deps\.ty \}/);
});

test("binds the later nightly client, with renamed chunks and helpers in main", () => {
  const { link, warnings, chatFiles } = build("nightly");
  // The compiled visit tracker still binds, so chat cards don't mark threads read.
  assert.equal(warnings.find((w) => /visit tracker/.test(w)), undefined);
  assert.deepEqual(chatFiles, ["ThreadRouteView-A-r1.js", "_chat-A-r1.js"]);
  assert.match(link, /import\("\.\/issuePresentation-A\.js"\), null, import\("\.\/draft-A\.js"\)\]/);
  assert.match(link, /store: K, machines: Ga, threads: i1, projects: Yh,/);
  // The link runs inside main, so main's own helpers bind as locals.
  assert.match(link, /devices: yS, deviceAccess: DS,/);
  assert.match(link, /scratch: env => JJ\(/);
  assert.match(link, /status: wh, router: X\$, families: K1, config: Kn, git: deps\.Gv, detail: deps\.ty \}/);
});

test("refuses a client it can't bind exactly", () => {
  const refuse = (layout, edit, binding) =>
    assert.throws(() => build(layout, edit), (error) => {
      assert.match(error.message, /^T3 Code frontend changed\. Check Fleet binding/);
      assert.match(error.message, binding);
      return true;
    });
  // Two store namespaces read projects: binding either would be a guess.
  refuse("nightly", { "main-A.js": (s) => s + "e(Zz.projectsAtom);" }, /projectsAtom.*2 candidates/);
  refuse("nightly", { "main-A.js": (s) => s.replaceAll("Yh.projectsAtom", "Yh.projects") }, /projectsAtom.*0 candidates/);
  // Two imported chunks read thread subagents, or none does.
  refuse(
    "nightly",
    {
      "main-A.js": (s) => 'import{y as Q}from"./other-A.js";' + s,
      "other-A.js": "e(S4.quietThreadAtom(t))?.projection.subagents",
    },
    /subagents.*2 chunks/,
  );
  refuse("0.1.16", { "collapsible-A.js": (s) => s.replace("subagents", "children") }, /subagents.*0 chunks/);
  refuse("nightly", { "ThreadRouteView-A.js": null }, /omitWorkingTreeFiles.*0 chunks/);
  // Device helpers in two modules, or device access from a third module.
  refuse("0.1.16", { "main-A.js": (s) => s + "function x(e){let t=yS.state({environmentId:e,input:{}});return K.getNodes().has(t)}" }, /getNodes.*2 chunks/);
  refuse("nightly", { "DeviceStreamView-A.js": (s) => s.replace('from"./main-A.js"', 'from"./other-A.js"') }, /renewAccess/);
});
