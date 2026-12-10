import { describe, expect, it } from "vitest";

// Imported lazily so the script's main() does not run (it only runs when executed directly via tsx).
describe("admin password policy", async () => {
  process.env.MONGODB_URI = "";
  const { passwordProblems } = await import("../../scripts/password-policy");
  it("rejects weak passwords and accepts strong ones", () => {
    expect(passwordProblems("short").length).toBeGreaterThan(0);
    expect(passwordProblems("Password123!xyz").length).toBeGreaterThan(0);
    expect(passwordProblems("Tr0ub4dor&Horse-Battery")).toEqual([]);
  });
});
