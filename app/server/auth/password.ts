import argon2 from "argon2";

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
};

export async function hashPassword(password: string) {
  return argon2.hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return argon2.verify(passwordHash, password);
}
