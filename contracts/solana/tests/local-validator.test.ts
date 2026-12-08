import { buildDemoBuy } from "../../../apps/web/src/lib/solana/devnet-buy";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  address,
  createKeyPairFromBytes,
  getBase64EncodedWireTransaction,
  partiallySignTransaction,
  signTransaction,
  createSolanaRpc,
  signature,
} from "@solana/kit";
import { findAssociatedTokenPda, TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";

test(
  "local validator settles both Apple purchase legs and rolls back a failed delivery",
  {
    skip: process.env.RUN_LOCAL_SOLANA_TESTS !== "1",
  },
  async () => {
    const directory = mkdtempSync(join(tmpdir(), "1stocks-local-spl-"));
    const url = "http://127.0.0.1:18899";
    const call = (command: string, args: string[]) =>
      execFileSync(command, args, {
        encoding: "utf8",
        timeout: 40_000,
        stdio: ["ignore", "pipe", "pipe"],
      }).trim();
    const key = (role: string) => {
      const path = join(directory, `${role}.json`);
      call("solana-keygen", ["new", "--no-bip39-passphrase", "--silent", "-o", path]);
      return { path, owner: address(call("solana-keygen", ["pubkey", path])) };
    };
    const payer = key("payer");
    const authority = key("authority");
    const recipient = key("recipient");
    const token = key("mint");
    call("solana", ["-u", url, "airdrop", "2", payer.owner]);
    const spl = (...args: string[]) =>
      JSON.parse(
        call("spl-token", [
          "-u",
          url,
          "-p",
          TOKEN_PROGRAM_ADDRESS,
          "--fee-payer",
          payer.path,
          "--output",
          "json",
          ...args,
        ]),
      );
    const created = spl(
      "create-token",
      "--decimals",
      "2",
      "--mint-authority",
      authority.owner,
      token.path,
    );
    assert.equal(created.commandOutput.address, token.owner);
    spl("create-account", token.owner, "--owner", authority.owner);
    spl("create-account", token.owner, "--owner", recipient.owner);
    const [source] = await findAssociatedTokenPda({
      owner: authority.owner,
      mint: token.owner,
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    });
    const [target] = await findAssociatedTokenPda({
      owner: recipient.owner,
      mint: token.owner,
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    });
    assert.throws(() => spl("mint", token.owner, "3", source, "--mint-authority", payer.path));
    const issued = spl("mint", token.owner, "3", source, "--mint-authority", authority.path);
    const sent = spl("transfer", token.owner, "1", target, "--owner", authority.path);
    const rpc = createSolanaRpc(url);
    const statuses = await rpc
      .getSignatureStatuses([
        signature(created.commandOutput.transactionData.signature),
        signature(issued.signature ?? issued.commandOutput?.transactionData?.signature),
        signature(sent.signature ?? sent.commandOutput?.transactionData?.signature),
      ])
      .send();
    assert.ok(
      statuses.value.every(
        (status) => status && !status.err && status.confirmationStatus !== "processed",
      ),
    );
    assert.equal((await rpc.getTokenAccountBalance(target).send()).value.amount, "100");
    assert.equal((await rpc.getTokenAccountBalance(source).send()).value.amount, "200");

    // Buy with the remaining 2 IDRX from authority. Recipient acts as the Apple inventory.
    call("solana", ["-u", url, "airdrop", "1", authority.owner]);
    const stock = key("stock");
    spl("create-token", "--decimals", "8", "--mint-authority", payer.owner, stock.path);
    spl("create-account", stock.owner, "--owner", recipient.owner);
    const ata = async (owner: typeof payer.owner) =>
      (
        await findAssociatedTokenPda({
          owner,
          mint: stock.owner,
          tokenProgram: TOKEN_PROGRAM_ADDRESS,
        })
      )[0];
    const stockSource = await ata(recipient.owner);
    const stockDestination = await ata(authority.owner);
    const pair = async (path: string) =>
      createKeyPairFromBytes(Uint8Array.from(JSON.parse(readFileSync(path, "utf8"))));
    const order = async (received: bigint) => {
      const { value: lifetime } = await rpc.getLatestBlockhash({ commitment: "confirmed" }).send();
      const tx = await buildDemoBuy(
        {
          buyer: authority.owner,
          inventory: recipient.owner,
          fundingMint: token.owner,
          stockMint: stock.owner,
          payment: 100n,
          received,
          stockDecimals: 8,
        },
        lifetime,
      );
      const offered = await partiallySignTransaction([await pair(recipient.path)], tx);
      assert.equal(offered.signatures[authority.owner], null);
      return getBase64EncodedWireTransaction(
        await signTransaction([await pair(authority.path)], offered),
      );
    };
    const send = async (wire: Awaited<ReturnType<typeof order>>) => {
      const sig = await rpc
        .sendTransaction(wire, { encoding: "base64", skipPreflight: true })
        .send();
      for (let i = 0; i < 30; i++) {
        const status = (await rpc.getSignatureStatuses([sig]).send()).value[0];
        if (status && status.confirmationStatus !== "processed") return status;
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      throw new Error("Timed out waiting for validator confirmation");
    };
    const balance = async (account: typeof payer.owner) =>
      (await rpc.getTokenAccountBalance(account, { commitment: "confirmed" }).send()).value.amount;
    const failed = await send(await order(20000000n));
    assert.ok(failed.err);
    assert.equal(await balance(source), "200");
    assert.equal(await balance(target), "100");
    assert.equal(
      (
        await rpc
          .getAccountInfo(stockDestination, { encoding: "base64", commitment: "confirmed" })
          .send()
      ).value,
      null,
    );
    spl("mint", stock.owner, "1", stockSource, "--mint-authority", payer.path);
    assert.equal((await send(await order(25000000n))).err, null);
    assert.equal(await balance(source), "100");
    assert.equal(await balance(target), "200");
    assert.equal(await balance(stockSource), "75000000");
    assert.equal(await balance(stockDestination), "25000000");
  },
);
