import { describe, expect, it } from "vitest";
import { redact, scanText } from "./secrets";

// Built at runtime so this file does not itself contain a literal key.
const AWS_EXAMPLE = "AKIA" + "IOSFODNN7EXAMPLE";

describe("scanText", () => {
  it("finds an AWS access key id and reports the right line", () => {
    const findings = scanText(`line one\nkey = ${AWS_EXAMPLE}\n`);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({ rule: "aws-access-key-id", line: 2, severity: "high" });
  });

  it("never returns the full secret", () => {
    const [finding] = scanText(AWS_EXAMPLE);
    expect(finding.preview).not.toContain(AWS_EXAMPLE);
    expect(finding.preview.startsWith("AKIA")).toBe(true);
  });

  it("flags private key headers", () => {
    const header = "-----BEGIN " + "RSA PRIVATE KEY-----";
    expect(scanText(header)[0].rule).toBe("private-key-block");
  });

  it("flags generic assigned secrets as medium", () => {
    const findings = scanText('password = "hunter2hunter2hunter2"');
    expect(findings[0]).toMatchObject({ rule: "generic-assigned-secret", severity: "medium" });
  });

  it("returns nothing for clean text", () => {
    expect(scanText("const answer = 42;\nconsole.log(answer);")).toEqual([]);
  });
});

describe("redact", () => {
  it("masks all but the first 4 characters", () => {
    expect(redact("abcdefghij")).toBe("abcd******");
  });
});
