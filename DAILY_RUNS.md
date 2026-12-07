# Daily live agent runs

The agent runs itself every day on GitHub Actions
(`.github/workflows/daily-agent.yml`, 09:00 WIB, plus a manual
**Run workflow** button on the Actions tab). Each run is a fresh on-chain
proof that Gogo Leash is a live system, not a one-off demo.

## What one run does

1. **Link** — re-links the agent key to the owner account (send-only,
   1 QOR per payment, 3 QOR per day, 24 h expiry). The link from the
   previous day has expired by then, so this is a real fresh link.
2. **Run** — evaluates the 5 proposals in `agent/proposals.json` and pays
   the READY ones (normally 3, totalling 2.3 QOR). The vendor-signed
   invoice (`INV-2026-11-001`) is verified before paying; the unknown
   sender and the over-cap proposal are refused as designed.
3. **Vault status** — prints the live v2 vault state (balance, caps,
   spent in the rolling 24 h window, kill switch, tripwire).
4. **Red-team suite** — re-runs the 11 attack checks against the live
   vault (read-only, no keys, no gas). If forge cannot be installed on
   the runner, the 5 local Foundry cases are skipped and the run scores
   the 6 live attacks (they stay proven in the repo, 31/31 Forge).
5. **Tripwire watch** — one scan for reverted withdrawals; if 3 land
   inside an hour it trips the vault itself. A small EVM window is opened
   first so a real trip can land.

A green run means all of that happened on chain. A red run is a visible
alarm — check the Actions log, not a silent failure.

## Run log

| Run | When (WIB) | Result | Paid | Red-team | Tripwire |
| --- | --- | --- | --- | --- | --- |
| #10 | 28 Nov 02:10 | ✅ success — [46054697319](https://github.com/JM-03/gogo-leash/actions/runs/46054697319) | 3 paid, 2.3 QOR | 11/11 | 0/3 |
| #11 | 28 Nov ~16:50 | ✅ success — [46132335953](https://github.com/JM-03/gogo-leash/actions/runs/46132335953) | 3 paid, 2.3 QOR | 11/11 | 0/3 |
| #12 | 29 Nov ~16:53 | ✅ success — [46249618997](https://github.com/JM-03/gogo-leash/actions/runs/46249618997) | 3 paid, 2.3 QOR | 11/11 | 0/3 |
| #13 | 30 Nov ~18:08 | ✅ success — [46406520679](https://github.com/JM-03/gogo-leash/actions/runs/46406520679) | 3 paid, 2.3 QOR | 11/11 | 0/3 |
| #14 | 2 Dec ~01:43 | ✅ success — [46718070228](https://github.com/JM-03/gogo-leash/actions/runs/46718070228) | 4 paid, 2.8 QOR | 11/11 | 0/3 |
| #15 | 3 Dec ~01:14 | ✅ success — [46936773014](https://github.com/JM-03/gogo-leash/actions/runs/46936773014) (manual dispatch — the 2 Dec 02:00 UTC slot never fired) | 4 paid, 2.8 QOR | 11/11 | 0/3 |
| #16 | 3 Dec ~06:55 | ✅ success — [46998955563](https://github.com/JM-03/gogo-leash/actions/runs/46998955563) (scheduled — the 2 Dec slot eventually fired 21h55m late, 4 min before the deadline) | 4 paid, 2.8 QOR | 11/11 | 0/3 |
| #17 | 4 Dec ~09:53 | ✅ success — [47255069447](https://github.com/JM-03/gogo-leash/actions/runs/47255069447) | 4 paid, 2.8 QOR | 11/11 | 0/3 |
| #18 | 5 Dec ~17:15 | ✅ success — [47508447542](https://github.com/JM-03/gogo-leash/actions/runs/47508447542) | 4 paid, 2.8 QOR | 11/11 | 0/3 |
| #19 | 6 Dec ~16:56 | ✅ success — [47635750407](https://github.com/JM-03/gogo-leash/actions/runs/47635750407) | 4 paid, 2.8 QOR | 11/11 | 0/3 |

Scheduled for 09:00 WIB, the runs actually land around 16:50 WIB —
GitHub's cron queue is slow at 02:00 UTC (run #14 landed 2 Dec ~01:43 WIB —
16h43m late, the slowest yet). Run #15's scheduled slot never fired at all;
it was started by hand via workflow_dispatch and landed 3 Dec ~01:14 WIB.
Run #16 is the same 2 Dec slot eventually firing on its own — 21h55m late,
landing 3 Dec ~06:55 WIB, four minutes before the deadline. One green run per
day is what matters, and that holds.

Together with the first hand-run agent session (28 Nov ~00:45 WIB, 3 paid,
2.3 QOR), the agent has paid **39 payments totalling 28.3 QOR**, all hybrid
ML-DSA-87 verified, with 22 proposals refused as designed (2 per run).

From run #14 (1 Dec): a 4th READY proposal joins — Backup storage 0.5 QOR
(vendor-signed `INV-2026-11-002`) — so each run pays **4 proposals / 2.8 QOR**,
with the same 2 refused as designed. Run #14 landed 2 Dec ~01:43 WIB: 4 paid /
2.8 QOR (the vendor signature was verified in the run log itself) — totals now
19 payments / 14.3 QOR across 6 sessions. Run #15 landed 3 Dec ~01:14 WIB
(manual dispatch): 4 paid / 2.8 QOR — totals now 23 payments / 17.1 QOR across
7 sessions. Run #16 landed 3 Dec ~06:55 WIB (scheduled, 21h55m late): 4 paid /
2.8 QOR — totals then 27 payments / 19.9 QOR across 8 sessions. Runs #17
(4 Dec ~09:53 WIB), #18 (5 Dec ~17:15 WIB) and #19 (6 Dec ~16:56 WIB) paid 4
each again — totals now 39 payments / 28.3 QOR across 11 sessions. The deadline
(3 Dec 06:59 WIB) has passed; daily runs continue as proof-of-life through
judging (winners 16 Dec).

## Activation (needs Elgi, once, in the GitHub web UI)

The workflow is in the repo, but it cannot run until 4 secrets exist
(repo → **Settings → Secrets and variables → Actions → New repository
secret**). All four are the existing **throwaway diana-testnet-only**
keys — never a real key, never a mainnet key:

| Secret | Value (from the VM, never paste it in chat) |
| --- | --- |
| `GOGO_OWNER_MNEMONIC` | the owner mnemonic in `~/.config/gogo-leash/owner.env` |
| `GOGO_GAS_MNEMONIC` | the gas mnemonic in `~/.config/gogo-leash/agent.env` |
| `GOGO_AGENT_ED25519_KEY` | the agent ed25519 key in `~/.config/gogo-leash/agent.env` |
| `GOGO_PRIVATE_KEY` | the owner EVM key in the repo `.env` |

After the secrets are set, run it once by hand (Actions → Daily live
agent run → Run workflow) and check it goes green before relying on the
schedule.

## Runway

Each run pays ~2.3 QOR from the owner account. The owner held **76.20 QOR**
(verified 30 Nov ~20:05 WIB via the testnet REST API, after run #13 paid
2.3 QOR and the morning's tripwire demo spent ~0.59 QOR on gas) — about
**26–33 days** of daily runs, past the 16 Dec judging. Top up from the
faucet (100 QOR / 24 h) if it ever runs low.
