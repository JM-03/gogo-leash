// live-checks.mjs — 12 read-only checks against the DEPLOYED console + lab
// on GitHub Pages. This is the live-surface suite: it proves the pages the
// judges actually open show the v2 vault, the QoreX section, the attack
// buttons and the tripwire — not just that the repo files look right.
// Run: npm run checks:live (needs internet; it fetches the public pages).
const CONSOLE_URL = "https://jm-03.github.io/gogo-leash/console/";
const LAB_URL = "https://jm-03.github.io/gogo-leash/lab/";
const VAULT_V2 = "0x9C254f3bBAFa6d4C03196c8C65C0d30F2cD57B0f";

const checks = [];
function check(name, ok) {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}

const [consoleRes, labRes] = await Promise.all([fetch(CONSOLE_URL), fetch(LAB_URL)]);
const consoleHtml = await consoleRes.text();
const labHtml = await labRes.text();

check("console: HTTP 200", consoleRes.status === 200);
check("console: shows vault v2 address", consoleHtml.includes(VAULT_V2));
check("console: Connect QoreX section present", consoleHtml.includes("Connect QoreX"));
check("console: QoreX bundle referenced", consoleHtml.includes("qorex-types.mjs"));
check("console: 79 automated checks badge", consoleHtml.includes("79 automated checks"));
check("console: daily live runs section", consoleHtml.includes("Daily live runs"));

check("lab: HTTP 200", labRes.status === 200);
check("lab: shows vault v2 address", labHtml.includes(VAULT_V2));
check("lab: attack 1 button", labHtml.includes('id="attack-1"'));
check("lab: attack 2 button", labHtml.includes('id="attack-2"'));
check("lab: attack 3 button", labHtml.includes('id="attack-3"'));
check("lab: tripwire section", labHtml.includes("Tripwire"));

const failed = checks.filter((c) => !c.ok).length;
console.log(`\n${checks.length - failed}/${checks.length} live-surface checks passed`);
process.exit(failed ? 1 : 0);
