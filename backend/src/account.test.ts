import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_PASSWORD_LENGTH, parseAccountDeletion, parsePasswordChange } from "./account.js";

test("parsePasswordChange accepts a valid change", () => {
  assert.deepEqual(parsePasswordChange({ currentPassword: "staro-geslo", newPassword: "novo-geslo-1" }), {
    ok: true,
    currentPassword: "staro-geslo",
    newPassword: "novo-geslo-1",
  });
});

test("parsePasswordChange rejects missing or non-string fields", () => {
  for (const body of [undefined, null, {}, { currentPassword: "a" }, { currentPassword: 1, newPassword: 2 }]) {
    assert.equal(parsePasswordChange(body).ok, false);
  }
});

test("parsePasswordChange enforces new password length limits", () => {
  const tooShort = parsePasswordChange({ currentPassword: "staro-geslo", newPassword: "kratko" });
  assert.equal(tooShort.ok, false);

  const tooLong = parsePasswordChange({
    currentPassword: "staro-geslo",
    newPassword: "x".repeat(MAX_PASSWORD_LENGTH + 1),
  });
  assert.equal(tooLong.ok, false);

  const longest = parsePasswordChange({
    currentPassword: "staro-geslo",
    newPassword: "x".repeat(MAX_PASSWORD_LENGTH),
  });
  assert.equal(longest.ok, true);
});

test("parsePasswordChange rejects an empty or oversized current password", () => {
  assert.equal(parsePasswordChange({ currentPassword: "", newPassword: "novo-geslo-1" }).ok, false);
  assert.equal(
    parsePasswordChange({ currentPassword: "x".repeat(MAX_PASSWORD_LENGTH + 1), newPassword: "novo-geslo-1" }).ok,
    false,
  );
});

test("parsePasswordChange rejects reusing the current password", () => {
  const result = parsePasswordChange({ currentPassword: "isto-geslo-1", newPassword: "isto-geslo-1" });
  assert.equal(result.ok, false);
});

test("parseAccountDeletion requires a password within limits", () => {
  assert.deepEqual(parseAccountDeletion({ password: "moje-geslo" }), { ok: true, password: "moje-geslo" });
  for (const body of [undefined, {}, { password: "" }, { password: 5 }, { password: "x".repeat(MAX_PASSWORD_LENGTH + 1) }]) {
    assert.equal(parseAccountDeletion(body).ok, false);
  }
});
