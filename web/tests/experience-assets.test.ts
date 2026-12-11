import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PORTRAITS } from "@/experience/assets";

// The 3D page throws (and shows nothing) if any texture is missing, so every portrait must exist.
describe("Crown Room portraits", () => {
  it("every portrait photo exists in public/", () => {
    for (const p of PORTRAITS) expect(fs.existsSync(path.join(process.cwd(), "public", p.src)), p.src).toBe(true);
  });
});
