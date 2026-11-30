// Vendored from @qorechain/qorex-types@0.1.0 (Apache-2.0, QoreChain Association).
// Source: https://www.npmjs.com/package/@qorechain/qorex-types — detection helpers for
// the QoreX wallet providers (window.qorex). Copied so the static console page works
// from GitHub Pages with no bundler and no CDN. Re-vendor on upgrade.

// src/constants.ts
var QOREX_RDNS = "network.qore.qorex";
var QOREX_NAME = "QoreX";
var QORECHAIN_MAINNET_CHAIN_ID = "qorechain-vladi";
var QORECHAIN_TESTNET_CHAIN_ID = "qorechain-diana";
var QORECHAIN_CHAIN_IDS = [QORECHAIN_MAINNET_CHAIN_ID, QORECHAIN_TESTNET_CHAIN_ID];
var QORECHAIN_MAINNET_EVM_CHAIN_ID = 9801;
var QORECHAIN_TESTNET_EVM_CHAIN_ID = 9800;
var QOREX_NATIVE_CAPABILITIES = [
  "listAccounts",
  "connectProofPicksAccount",
  "executeRequest",
  "signAndBroadcast"
];
var QOREX_CAPABILITY_SIGN_DIRECT_ADDS_PQC_LAYER = "signDirectAddsPqcLayer";
function isQoreChainChainId(chainId) {
  return chainId === QORECHAIN_MAINNET_CHAIN_ID || chainId === QORECHAIN_TESTNET_CHAIN_ID;
}
var QOREX_DOWNLOAD_URLS = {
  /** Chrome Web Store (Chrome, Brave, Edge and other Chromium browsers). */
  chrome: "https://chromewebstore.google.com/detail/qorex/cflpnggbnnifibblifgbeobogdpfjpcg",
  /** Firefox Add-ons. */
  firefox: "https://addons.mozilla.org/firefox/addon/qorex/",
  /** Mac App Store: the app that carries the Safari extension. */
  safari: "https://apps.apple.com/us/app/qorex-wallet/id6794132220",
  /** App Store (iPhone). */
  ios: "https://apps.apple.com/us/app/qorex/id6791256626",
  /** Google Play. */
  android: "https://play.google.com/store/apps/details?id=network.qore.qorex",
  /** Product site. */
  website: "https://www.qorechain.io"
};
var QOREX_MOCK_RDNS = "network.qore.qorex.mock";
var QOREX_MOCK_NAME = "QoreX (mock)";
var QOREX_EVM_ERROR_CODES = {
  unsupportedMethod: 4200,
  unrecognizedChain: 4902
};

// src/providers.ts
var QOREX_SOLANA_CHAINS = ["solana:mainnet"];
var QOREX_SOLANA_FEATURES = [
  "standard:connect",
  "standard:disconnect",
  "standard:events",
  "solana:signAndSendTransaction",
  "solana:signTransaction",
  "solana:signMessage"
];
var QOREX_SOLANA_ACCOUNT_FEATURES = [
  "solana:signAndSendTransaction",
  "solana:signTransaction",
  "solana:signMessage"
];

// src/errors.ts
var QorexIntegrationError = class extends Error {
  code;
  details;
  constructor(code, message, details) {
    super(message);
    this.name = "QorexIntegrationError";
    this.code = code;
    if (details !== void 0) this.details = details;
  }
};
function isQorexIntegrationError(error, code) {
  if (typeof error !== "object" || error === null) return false;
  const e = error;
  if (e.name !== "QorexIntegrationError" || typeof e.code !== "string") return false;
  return code === void 0 || e.code === code;
}
var QOREX_AMINO_REFUSED_MESSAGE = "QOREX_AMINO_REFUSED: refused by design: Amino JSON cannot carry the hybrid ML-DSA-87 signature. Use SIGN_MODE_DIRECT, or signAndBroadcast on QoreChain.";
function useSignAndBroadcastMessage(chainId) {
  return `QOREX_USE_SIGN_AND_BROADCAST: on ${chainId} QoreX does not sign a transaction the page built, because only the wallet can add the hybrid ML-DSA-87 (FIPS 204) signature. Send the messages with signAndBroadcast; QoreX builds, signs and broadcasts the transaction.`;
}
function notSupportedYetMessage(feature) {
  return `QOREX_NOT_SUPPORTED_YET: ${feature} is not supported by QoreX yet; it is planned for a future QoreX version.`;
}
var QOREX_NOT_INSTALLED_MESSAGE = "QOREX_NOT_INSTALLED: QoreX was not found in this page. Install the QoreX extension or open the page in the QoreX app.";
function errorParts(error) {
  if (typeof error !== "object" || error === null) return { message: "" };
  const e = error;
  return { code: e.code, message: typeof e.message === "string" ? e.message : "" };
}
function isQorexUnsupportedMethodError(error) {
  const { code, message } = errorParts(error);
  if (code === 4200) return true;
  return /^QoreX: EVM method \S+ not yet supported/.test(message);
}
function isQorexUnrecognizedChainError(error) {
  const { code, message } = errorParts(error);
  if (code === 4902) return true;
  return /^QoreX: unrecognized chain /.test(message);
}

// src/detect.ts
var ANNOUNCE = "eip6963:announceProvider";
var REQUEST = "eip6963:requestProvider";
function hasWindow() {
  return typeof window !== "undefined" && typeof window.addEventListener === "function";
}
function qorexDetail(event) {
  const detail = event.detail;
  if (!detail || typeof detail !== "object") return void 0;
  if (detail.info?.rdns !== QOREX_RDNS) return void 0;
  const provider = detail.provider;
  if (!provider || typeof provider.request !== "function") return void 0;
  return provider;
}
function discoverQorexEip1193(options = {}) {
  if (!hasWindow()) return Promise.resolve(void 0);
  const timeoutMs = Math.max(0, options.timeoutMs ?? 500);
  return new Promise((resolve) => {
    const onAnnounce = (event) => {
      const provider = qorexDetail(event);
      if (provider) finish(provider);
    };
    const finish = (provider) => {
      window.removeEventListener(ANNOUNCE, onAnnounce);
      clearTimeout(timer);
      resolve(provider);
    };
    window.addEventListener(ANNOUNCE, onAnnounce);
    const timer = setTimeout(() => finish(void 0), timeoutMs);
    window.dispatchEvent(new Event(REQUEST));
  });
}
function findQorexEip1193() {
  if (!hasWindow()) return void 0;
  let found;
  const onAnnounce = (event) => {
    found ??= qorexDetail(event);
  };
  window.addEventListener(ANNOUNCE, onAnnounce);
  try {
    window.dispatchEvent(new Event(REQUEST));
  } finally {
    window.removeEventListener(ANNOUNCE, onAnnounce);
  }
  return found;
}
function injected() {
  if (!hasWindow()) return void 0;
  const q = window.qorex;
  return q && typeof q === "object" ? q : void 0;
}
function getQorexNative() {
  const native = injected()?.native;
  if (!native || typeof native.getKey !== "function" || typeof native.signDirect !== "function") return void 0;
  return native;
}
function isQorexInstalled() {
  const q = injected();
  if (!q) return false;
  return getQorexNative() !== void 0 || typeof q.evm?.request === "function";
}
function hasCapability(native, capability) {
  const caps = native?.capabilities;
  return Array.isArray(caps) && caps.includes(capability);
}

// src/sign-and-broadcast.ts
async function qorexSignAndBroadcast(request, options = {}) {
  const native = options.native ?? getQorexNative();
  if (!native) throw new QorexIntegrationError("QOREX_NOT_INSTALLED", QOREX_NOT_INSTALLED_MESSAGE);
  if (typeof native.signAndBroadcast !== "function") {
    throw new QorexIntegrationError(
      "QOREX_NOT_SUPPORTED_YET",
      notSupportedYetMessage("signAndBroadcast in this QoreX version; update QoreX")
    );
  }
  return native.signAndBroadcast(request);
}
export {
  QORECHAIN_CHAIN_IDS,
  QORECHAIN_MAINNET_CHAIN_ID,
  QORECHAIN_MAINNET_EVM_CHAIN_ID,
  QORECHAIN_TESTNET_CHAIN_ID,
  QORECHAIN_TESTNET_EVM_CHAIN_ID,
  QOREX_AMINO_REFUSED_MESSAGE,
  QOREX_CAPABILITY_SIGN_DIRECT_ADDS_PQC_LAYER,
  QOREX_DOWNLOAD_URLS,
  QOREX_EVM_ERROR_CODES,
  QOREX_MOCK_NAME,
  QOREX_MOCK_RDNS,
  QOREX_NAME,
  QOREX_NATIVE_CAPABILITIES,
  QOREX_NOT_INSTALLED_MESSAGE,
  QOREX_RDNS,
  QOREX_SOLANA_ACCOUNT_FEATURES,
  QOREX_SOLANA_CHAINS,
  QOREX_SOLANA_FEATURES,
  QorexIntegrationError,
  discoverQorexEip1193,
  findQorexEip1193,
  getQorexNative,
  hasCapability,
  isQoreChainChainId,
  isQorexInstalled,
  isQorexIntegrationError,
  isQorexUnrecognizedChainError,
  isQorexUnsupportedMethodError,
  notSupportedYetMessage,
  qorexSignAndBroadcast,
  useSignAndBroadcastMessage
};
