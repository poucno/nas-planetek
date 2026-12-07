export const MIN_PASSWORD_LENGTH = 8;
// Zgornja meja, da zelo dolga gesla ne zasedejo strežnika z računanjem hasha
export const MAX_PASSWORD_LENGTH = 128;

type Parsed<T> = ({ ok: true } & T) | { ok: false; error: string };

export const parsePasswordChange = (
  body: unknown,
): Parsed<{ currentPassword: string; newPassword: string }> => {
  const { currentPassword, newPassword } = (body ?? {}) as Record<string, unknown>;

  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return { ok: false, error: "Telo zahteve mora vsebovati currentPassword in newPassword" };
  }
  if (currentPassword.length === 0 || currentPassword.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, error: "Trenutno geslo ni pravilno" };
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, error: `Geslo mora imeti od ${MIN_PASSWORD_LENGTH} do ${MAX_PASSWORD_LENGTH} znakov` };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: "Novo geslo mora biti drugačno od trenutnega" };
  }
  return { ok: true, currentPassword, newPassword };
};

export const parseAccountDeletion = (body: unknown): Parsed<{ password: string }> => {
  const { password } = (body ?? {}) as Record<string, unknown>;

  if (typeof password !== "string" || password.length === 0) {
    return { ok: false, error: "Za izbris računa vpiši geslo" };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, error: "Geslo ni pravilno" };
  }
  return { ok: true, password };
};
