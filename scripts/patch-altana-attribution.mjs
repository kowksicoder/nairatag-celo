import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sdkRoot = path.join(root, "node_modules", "@altananetwork", "sdk");
const sdkPackage = JSON.parse(fs.readFileSync(path.join(sdkRoot, "package.json"), "utf8"));
if (sdkPackage.version !== "1.2.0") throw new Error(`Expected @altananetwork/sdk@1.2.0, found ${sdkPackage.version}.`);
const clientPath = path.join(sdkRoot, "dist", "client.js");
let source = fs.readFileSync(clientPath, "utf8").replace(/\r\n/g, "\n");
const marker = "/* NairaTag: session lifecycle attribution */";
const sentinel = "        __nairatagSessionAttribution: Boolean(attribution),";
if (source.includes(marker)) {
  if (!source.includes(sentinel)) {
    const returnAnchor = "        chains,\n        defaultChainId,";
    if (!source.includes(returnAnchor)) throw new Error("Cannot add Altana attribution readiness marker.");
    source = source.replace(returnAnchor, returnAnchor + "\n" + sentinel);
    fs.writeFileSync(clientPath, source);
  }
  console.log("Altana SDK lifecycle attribution patch already applied.");
  process.exit(0);
}
function replaceOnce(needle, replacement, description) {
  if (!source.includes(needle)) throw new Error(`Cannot patch SDK client.js: expected ${description}.`);
  source = source.replace(needle, replacement);
}
replaceOnce('import { clientAttributionTag } from "./attribution.js";', 'import { clientAttributionTag, tagCalls } from "./attribution.js";', "attribution import");
const anchor = 'import { fetchWithX402 as fetchWithX402Impl } from "./x402.js";';
const helper = [
  marker,
  "function withSessionLegAttribution(legs, attribution) {",
  "    if (!attribution) return legs;",
  "    const suffix = attribution.slice(2).toLowerCase();",
  "    const taggedCalls = (calls, operation) => {",
  "        const alreadyTagged = calls.some((call) => typeof call.data === \"string\" && call.data.toLowerCase().endsWith(suffix));",
  "        const nextCalls = alreadyTagged ? calls : tagCalls(calls, attribution, { session: false });",
  "        if (!alreadyTagged && nextCalls === calls) throw new Error(\"Refusing untagged Altana \" + operation + \": no taggable call was generated.\");",
  "        return nextCalls;",
  "    };",
  "    return {",
  "        ...legs,",
  "        submitAccountIntent(network, args) {",
  "            return legs.submitAccountIntent.call(legs, network, { ...args, calls: taggedCalls(args.calls, \"account intent on chain \" + network.chainId) });",
  "        },",
  "        submitRegistry(registry, args) {",
  "            return legs.submitRegistry.call(legs, registry, { ...args, calls: taggedCalls(args.calls, \"registry write on chain \" + registry.chainId) });",
  "        },",
  "    };",
  "}",
].join("\n");
replaceOnce(anchor, anchor + "\n\n" + helper, "stable helper insertion point");
replaceOnce("    const sessionLegs = io.sessionLegs ?? realSessionLegDeps;", "    const baseSessionLegs = io.sessionLegs ?? realSessionLegDeps;", "base session legs declaration");
replaceOnce("    const attribution = clientAttributionTag(opts);", "    const attribution = clientAttributionTag(opts);\n    const sessionLegs = withSessionLegAttribution(baseSessionLegs, attribution);", "client attribution setup");
replaceOnce("        chains,\n        defaultChainId,", "        chains,\n        defaultChainId,\n        __nairatagSessionAttribution: Boolean(attribution),", "lifecycle patch readiness marker");
fs.writeFileSync(clientPath, source);
console.log("Patched Altana grant/revoke relay legs; untaggable lifecycle calls now fail closed.");
