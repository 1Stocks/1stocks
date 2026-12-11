import assert from "node:assert/strict";
import test from "node:test";
import english from "../messages/en.json";
import indonesian from "../messages/id.json";
import { depositFees, withdrawalFee } from "../src/features/simulation/model/funding";
import { demoStocks, exampleOffers, positions } from "../src/features/simulation/model/market";
import { checkProfile, type ProfileForm } from "../src/features/simulation/model/profile-schema";
import {
  nextTransaction,
  scenarioManifest,
  scenarioState,
  screens,
} from "../src/features/simulation/model/scenario-model";

test("every pinned prototype state resolves to application data and both locale labels", () => {
  assert.equal(screens.length, 21);
  let states = 0;
  for (const screen of screens) {
    for (const [index, entry] of scenarioManifest[screen].states.entries()) {
      const state = scenarioState(screen, index);
      assert.equal(state?.screen, screen, entry.label);
      assert.ok(state.account, entry.label);
      const key = `state${index}`;
      for (const messages of [english, indonesian]) {
        const copy: Record<string, string> = messages.simulation.screens[screen];
        assert.ok(copy.title);
        assert.ok(copy[key], `${screen}/${index}`);
      }
      if (state.ui.depId) assert.ok(state.account.txs.some((tx) => tx.id === state.ui.depId));
      if (state.ui.tx) assert.ok(state.account.txs.some((tx) => tx.id === state.ui.tx));
      if (state.ui.flash) assert.ok(state.account.txs.some((tx) => tx.id === state.ui.flash));
      states++;
    }
    assert.equal(scenarioState(screen, -1), undefined);
  }
  assert.equal(states, 161);
  assert.equal(demoStocks.length, 109);
  assert.deepEqual(
    Object.keys(indonesian.simulation.copy).sort(),
    Object.keys(english.simulation.copy).sort(),
  );
});

test("simulated orders use the selected stock's issuer coverage and transfer fees", () => {
  assert.equal(exampleOffers(1_000_000, "AAPL", null).length, 3);
  assert.equal(
    exampleOffers(1_000_000, "V", null).some(({ token }) => token === "VB"),
    false,
  );
  assert.deepEqual(
    exampleOffers(1_000_000, "NKE", null).map(({ token }) => token),
    ["NKEon"],
  );
  assert.equal(
    exampleOffers(1_000_000, "AAPL", "weekend").find(({ token }) => token === "AAPLon")?.available,
    false,
  );
  assert.equal(depositFees(1_000_000, "va").total, 1_005_440);
  assert.equal(depositFees(200_000, "qris").total, 202_400);
  assert.equal(withdrawalFee({ kind: "ewallet" }), 1_000);
  const { account } = scenarioState("portfolio", 2)!;
  assert.equal(new Set(positions(account).map(({ stock }) => stock.symbol)).size, 4);
  assert.ok(
    !account.txs.some(
      (tx) => tx.id === nextTransaction(account, { type: "deposit", status: "Belum dibayar" }).id,
    ),
  );
});

test("US eligibility blocks declared US persons and flags birth and phone indicia", () => {
  const base: ProfileForm = {
    name: "Rani Wijaya",
    dob: "1994-03-12",
    cit: "Indonesia",
    country: "Indonesia",
    birth: "Indonesia",
    cc: "+62",
    phone: "81234567890",
    us: true,
  };
  assert.equal(checkProfile(base).mode, "ok");
  assert.equal(checkProfile({ ...base, us: false }).mode, "blocked");
  assert.equal(checkProfile({ ...base, country: "Amerika Serikat" }).mode, "blocked");
  assert.deepEqual(checkProfile({ ...base, birth: "Amerika Serikat", cc: "+1" }).ind, [
    "birth",
    "phone",
  ]);
});
