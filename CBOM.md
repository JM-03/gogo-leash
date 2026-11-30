# Cryptographic bill of materials (CBOM) — Gogo Leash

Every cryptographic primitive the system relies on, in one table, so a
judge can see exactly what protects what. No primitive here is invented
by us — all of them are the chain's own or standard libraries.

| Primitive | Where it is used | Key / parameter | Verified how |
| --- | --- | --- | --- |
| **ML-DSA-87** (FIPS 204, post-quantum) | Guardian signature on every vault withdrawal; vendor signature on every invoice | Guardian key registered on chain for `qor109mtxsjsry5v9d0gl8xhpavkhlce240edhxftr`; vendor (gas wallet) key registered for `qor1pk2muymrj4ps4ual2h48qf3rvz9n2f8aulgluv` | `pqcVerify` precompile, on chain, in the vault contract; SDK `pqcVerify` locally; `pqcKeyStatus` precompile for registration |
| **secp256k1** (classical) | EVM transaction signing (owner + gas wallet); the key the Q-Day drill assumes is stolen | Owner `0x7976B342…`, gas `0x0d95bE13…` (throwaway testnet keys) | A withdrawal signed with a stolen classical key and a random ML-DSA-87 key is refused on chain (`BadPqcSignature`) — the drill |
| **Ed25519** | Agent authenticator link (the chain-enforced spending link, send-only, 24 h) | Agent key in `GOGO_AGENT_ED25519_KEY` (throwaway, testnet only) | Link tx `9C1A4B49…`, tier `pqc`, hybrid verified; the daily workflow re-links every run |
| **keccak256** | EVM transaction ids; withdrawal message hashing | — | Every EVM tx hash in CHAIN_NOTES.md is a keccak256 id verifiable on the explorer |
| **SHA-256** | Native (Cosmos) transaction lookup: native hash = sha256 of the raw tx bytes | — | The 3 v2 withdrawals' native `MsgEthereumTx` records were found and verified this way (CHAIN_NOTES.md) |

## Chain precompiles (QoreChain diana, EVM chain id 9800)

| Precompile | Address | Selector | Used for |
| --- | --- | --- | --- |
| `pqcVerify` | `0x0000000000000000000000000000000000000a01` | `f52bde0a` | Verifying the guardian's ML-DSA-87 signature inside the vault; verifying vendor invoice signatures on chain |
| `pqcKeyStatus` | `0x0000000000000000000000000000000000000a02` | `850dfe51` | Checking a guardian/vendor ML-DSA-87 key is registered (and proven) before trusting it |

## What is NOT in the system

- No symmetric encryption of secrets in the repo — the throwaway testnet
  keys live only in local env files (mode 0600) and GitHub Actions secrets,
  never in git (`.env` is gitignored; verified 0 hits in history, 30 Nov).
- No custom cryptography — no hand-rolled signatures, no home-made KDFs.
- No mainnet keys anywhere: every key in this project is a throwaway
  diana-testnet key.
