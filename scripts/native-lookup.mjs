// native-lookup.mjs — find the native MsgEthereumTx hash for an EVM tx hash.
//
// The explorer indexes only the Cosmos/native side, so an EVM tx hash does not
// resolve there. Method: fetch the EVM receipt -> block height -> fetch the
// block via REST -> the raw tx containing the vault address bytes -> native
// hash = sha256(raw tx bytes), uppercase hex -> verify by fetching the native
// tx and checking keccak256(message.raw) == the EVM tx hash (msg.raw is a
// 0x-hex string, NOT base64).
//
//   node scripts/native-lookup.mjs <evmTxHash> [<evmTxHash> ...]
// Read-only. No keys.
import { createHash } from "node:crypto";
import { keccak256 } from "viem";

const REST = "https://api-testnet.qore.host";
const EVM = "https://evm-testnet.qore.host";
const VAULT = (process.env.VAULT_ADDRESS ?? "0x9C254f3bBAFa6d4C03196c8C65C0d30F2cD57B0f").replace(/^0x/, "");
const vaultBytes = Buffer.from(VAULT, "hex");

for (const evmHash of process.argv.slice(2)) {
  const rc = await (await fetch(EVM, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", method: "eth_getTransactionReceipt", params: [evmHash], id: 1 }) })).json();
  const r = rc.result;
  if (!r) { console.log(evmHash, "-> no receipt"); continue; }
  const height = parseInt(r.blockNumber, 16);
  const blk = await (await fetch(`${REST}/cosmos/base/tendermint/v1beta1/blocks/${height}`)).json();
  const txs = blk.block?.data?.txs ?? [];
  let native = null;
  for (const b64 of txs) {
    const raw = Buffer.from(b64, "base64");
    if (raw.includes(vaultBytes)) { native = createHash("sha256").update(raw).digest("hex").toUpperCase(); break; }
  }
  if (!native) { console.log(evmHash, `block ${height}: native NOT FOUND among ${txs.length} txs`); continue; }
  const tx = await (await fetch(`${REST}/cosmos/tx/v1beta1/txs/${native}`)).json();
  const msg = tx.tx?.body?.messages?.[0];
  const rawHex = msg?.raw;
  const check = rawHex ? keccak256(rawHex) === evmHash.toLowerCase() : false;
  console.log(`${evmHash}\n  block ${height} status ${r.status} | native ${native} | code ${tx.tx_response?.code} | keccak(raw)==evm: ${check}`);
}
