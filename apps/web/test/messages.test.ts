import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function keys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  );
}

test("Indonesian and English message catalogs have the same keys", () => {
  const directory = join(dirname(fileURLToPath(import.meta.url)), "../messages");
  const indonesian = JSON.parse(readFileSync(join(directory, "id.json"), "utf8")) as unknown;
  const english = JSON.parse(readFileSync(join(directory, "en.json"), "utf8")) as unknown;
  assert.deepEqual(keys(indonesian).sort(), keys(english).sort());
});
