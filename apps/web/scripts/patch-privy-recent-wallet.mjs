import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(dirname(require.resolve("@privy-io/react-auth")));
const bundles = [
  { path: "esm/CustomLandingScreenView-BGSyDs0K.mjs", walletId: "t" },
  { path: "cjs/CustomLandingScreenView-Cj6EVfDL.js", walletId: "i" },
];

// Privy 3.52.1 prepends the last-used wallet as an unkeyed WalletRow.
// Remove this patch once the SDK supplies the key upstream.
const unkeyed = '"AuthenticateWithWalletScreen")}}})},';

for (const { path, walletId } of bundles) {
  const file = join(dist, path);
  const source = await readFile(file, "utf8");
  const keyed = `"AuthenticateWithWalletScreen")}}},${walletId})},`;
  if (source.includes(keyed)) continue;

  const index = source.indexOf(unkeyed);
  if (index < 0 || index !== source.lastIndexOf(unkeyed)) {
    throw new Error(`Cannot locate Privy's last-used WalletRow in ${path}`);
  }

  await writeFile(file, source.replace(unkeyed, keyed));
}
