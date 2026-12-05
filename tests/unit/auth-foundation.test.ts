import { describe, expect, it } from "vitest";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/modules/auth/schemas/auth.schemas";
import { detectDeviceEnvironment } from "@/modules/auth/services/auth.service";

describe("Phase 2 Part 1 auth schemas and device environment", () => {
  it("validates sign-in, sign-up, forgot-password, and password-match reset schemas", () => {
    expect(signInSchema.safeParse({ email: "alex@syncwave.dev", password: "password123" }).success).toBe(true);
    expect(signInSchema.safeParse({ email: "bad-email", password: "123" }).success).toBe(false);

    expect(
      signUpSchema.safeParse({
        displayName: "Alex Rivera",
        email: "alex@syncwave.dev",
        password: "strongpassword1",
      }).success
    ).toBe(true);

    expect(forgotPasswordSchema.safeParse({ email: "alex@syncwave.dev" }).success).toBe(true);

    expect(
      resetPasswordSchema.safeParse({
        password: "newpassword1",
        confirmPassword: "mismatch",
      }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        password: "newpassword1",
        confirmPassword: "newpassword1",
      }).success
    ).toBe(true);
  });

  it("produces stable installationId and non-empty device metadata", () => {
    const first = detectDeviceEnvironment();
    const second = detectDeviceEnvironment();
    expect(first.installationId).toBe(second.installationId);
    expect(first.deviceName.length).toBeGreaterThan(0);
    expect(["desktop", "tablet", "mobile", "unknown"]).toContain(first.deviceType);
  });
});
