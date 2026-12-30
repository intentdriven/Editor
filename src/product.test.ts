import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../src-tauri/tauri.conf.json";
import { appWindowTitle } from "./product";

describe("Towncat product identity", () => {
  it("keeps the existing data and installer identities across the rename", () => {
    expect(config.identifier).toBe("com.magnumesque.editor");
    expect(config.bundle.windows.wix.upgradeCode).toBe("664e0feb-018a-5c9e-805b-681e2437f945");
    expect(config.productName).toBe("Towncat");
    expect(config.mainBinaryName).toBe(config.productName);
    expect(config.app.windows[0]?.title).toBe(config.productName);
  });

  it("gives the editing page its bundle title and preserves the other page titles", () => {
    const entry = readFileSync("index.html", "utf8");
    expect(appWindowTitle(entry)).toContain("<title>Towncat</title>");
    for (const page of ["preview.html", "present.html"]) {
      const source = readFileSync(page, "utf8");
      expect(appWindowTitle(source)).toBe(source);
    }
  });
});
