# Threat model

## Worst case, stated first

If the guardian's ML-DSA-87 key **and** the agent's classical key are both
stolen, the vault pays — the leash cannot stop the owner key itself. What
is left: the per-payment cap (1 QOR) and the rolling 24-hour cap (3 QOR)
still bind every single withdrawal, so the most a thief can take in a day
is 3 QOR; the tripwire does not help here, because a thief with the real
key makes no rejected attempts. The only stop is the owner rotating the
guardian key on chain before the thief spends — rotation is possible, and
the vault reads the registered key fresh on every withdrawal. This is why
the guardian key never lives on the agent server and never leaves the
owner's wallet.

## What Gogo Leash protects against

| Attack | Protection | Where enforced |
| --- | --- | --- |
| Classical (secp256k1) key stolen — incl. a future quantum break of it | Vault withdrawals need the guardian's ML-DSA-87 signature, verified on chain by `pqcVerify` | `GogoLeashVault.withdraw` |
| Signature replayed for a second withdrawal | Message binds chain id + vault + recipient + amount + nonce; nonce increments before payment | `withdrawalMessage`, `nonce` |
| Agent server compromised / prompt-injected into overspending | Per-payment + daily caps + allowlist in the vault contract; authenticator link limits on the native lane | Contract + chain authenticator rules |
| Agent key stolen | The agent key holds no money; one `revoke` transaction switches it off; worst case is the daily limit | Authenticator link, `revoke` |
| Guardian's EVM window abused while open | Window is scoped (600 blocks, 5 txs, value-bounded) and the vault still demands the PQ signature for every withdrawal | EVM window + vault |
| Vault drained to an unknown address | Allowlist: only guardian-approved recipients | `allowlisted` mapping |

## What it does NOT protect against

- **Guardian's ML-DSA-87 key stolen.** If both keys are gone, the vault
  pays. Mitigation: the guardian key lives in the owner's wallet; rotation
  is possible on chain and the vault reads the registered key fresh on every
  withdrawal — but rotation must happen *before* the theft is used.
- **Guardian's own device compromised.** The guardian is the trust root.
  The leash limits the *agent*, not the owner.
- **Smart-contract bugs.** The vault is unaudited demo code (testnet only).
  `audit/` in Workshop 2's example shows the pattern we followed: draft,
  audit, fix, re-audit. This repo has local tests, not a professional audit.
- **Payment log grows forever.** `payments` is append-only: every
  withdrawal adds storage that is never pruned. But a withdrawal's gas is
  bounded by the payments *inside the last 24 hours*, not by the log's
  total length — `spentInWindowAmount()` walks newest-first and stops at
  the first entry older than the cutoff. Spamming the log would also need
  a guardian ML-DSA-87 signature per withdrawal and is capped at 3 QOR/day,
  so this is state bloat, not a drain vector. Pruning stale entries is a
  documented future improvement, not a live risk at demo scale.
- **Tripwire watcher is a single off-chain process.** If the watcher is
  down during an attack, the vault loses automatic tripping until the
  guardian trips manually or the next scheduled scan fires. The daily
  agent run's scan is NOT a real-time fallback for the 1-hour tripwire
  window — an independent review (round 2, 1 Dec) called that out, and
  it is right. Since 1 Dec the watcher runs **every 15 minutes from a
  VM cron** (`qorechain-tripwire-watch`), so a burst of 3 forged
  withdrawals is caught within ~15 min. The scan is read-only and costs
  nothing on a clean run: a window is opened ONLY when a trip must land,
  because a window-open costs ~0.1 QOR in fees (opening one every 15
  min would drain the owner account, ~9.6 QOR/day). The GitHub hourly
  workflow (`.github/workflows/tripwire-watch.yml`) is only a backup —
  and a weak one: GitHub's cron queue delivers this repo's scheduled
  runs ~8h late (daily runs #11/#12/#13 landed 7h50m–9h08m after
  schedule, three days running), so an hourly schedule does not mean
  hourly detection. A persistent daemon would still be faster than a
  15-minute poll; running the watcher on multiple independent nodes
  remains a documented future step.
- **EVM lane honesty.** Ethereum-style transactions carry no post-quantum
  signature (`qore-cli pq status` reports `tier: classical, reason:
  evm_lane`). The vault's PQ protection is the contract checking an
  ML-DSA-87 signature via the precompile — plus the scoped EVM window.
- **Chain / precompile compromise.** We trust QoreChain's `pqcVerify` and
  `pqcKeyStatus` precompiles and the ML-DSA-87 implementation.
- **Price-feed manipulation.** Signal scoring uses a local price series for
  the demo; a production desk must source prices from a trusted feed and
  treat the score as a filter, not a decision.

## Assumptions

- Testnet only. QOR here has no value; no real funds are ever at stake.
- The owner and the guardian are the same account (solo builder).
- The allowlist and caps in `agent/policy.json` mirror the on-chain values;
  the chain is authoritative when they disagree.
