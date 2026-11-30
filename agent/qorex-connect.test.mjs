// QoreX wallet integration — what the console's Connect QoreX section relies on.
// The vendored bundle (docs/console/qorex-types.mjs) is @qorechain/qorex-types:
// in Node there is no window.qorex, so detection must report "not installed"
// and the owner bech32 address must decode to the known EVM address
// (on QoreChain the EVM address IS the bech32 payload bytes).
import test from "node:test";
import assert from "node:assert/strict";
import {
  isQorexInstalled,
  getQorexNative,
  discoverQorexEip1193,
  QOREX_RDNS,
  QORECHAIN_TESTNET_CHAIN_ID,
  QORECHAIN_TESTNET_EVM_CHAIN_ID,
  QOREX_DOWNLOAD_URLS,
} from "../docs/console/qorex-types.mjs";
import { bech32ToHex } from "@qorechain/sdk";

test("no QoreX in Node: detection reports not installed", () => {
  assert.equal(isQorexInstalled(), false);
  assert.equal(getQorexNative(), undefined);
});

test("EIP-6963 discovery resolves undefined without a browser", async () => {
  assert.equal(await discoverQorexEip1193({ timeoutMs: 50 }), undefined);
});

test("QoreX constants match the diana testnet", () => {
  assert.equal(QOREX_RDNS, "network.qore.qorex");
  assert.equal(QORECHAIN_TESTNET_CHAIN_ID, "qorechain-diana");
  assert.equal(QORECHAIN_TESTNET_EVM_CHAIN_ID, 9800);
  assert.ok(QOREX_DOWNLOAD_URLS.chrome.startsWith("https://chromewebstore.google.com/"));
});

test("owner bech32 address decodes to the owner EVM address", () => {
  assert.equal(
    bech32ToHex("qor109mtxsjsry5v9d0gl8xhpavkhlce240edhxftr"),
    "0x7976b342501928c2b5e8f9cd70f596bff19555f9"
  );
});
