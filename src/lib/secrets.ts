export type Severity = "high" | "medium";

export interface Finding {
  rule: string;
  severity: Severity;
  line: number;
  /** Redacted preview. The full secret is never returned. */
  preview: string;
}

interface Rule {
  id: string;
  severity: Severity;
  pattern: RegExp;
}

const RULES: Rule[] = [
  { id: "aws-access-key-id", severity: "high", pattern: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: "github-token", severity: "high", pattern: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g },
  { id: "slack-token", severity: "high", pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  {
    id: "private-key-block",
    severity: "high",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
  },
  {
    id: "generic-assigned-secret",
    severity: "medium",
    pattern: /\b(?:api[_-]?key|secret|token|password)\b\s*[:=]\s*["'][^"'\s]{12,}["']/gi,
  },
];

/** Keep the first 4 characters only, so reports never leak the secret. */
export function redact(value: string): string {
  const head = value.slice(0, 4);
  return `${head}${"*".repeat(Math.min(Math.max(value.length - 4, 0), 12))}`;
}

export function scanText(text: string): Finding[] {
  const findings: Finding[] = [];
  const lines = text.split(/\r?\n/);

  lines.forEach((lineText, index) => {
    for (const rule of RULES) {
      // Fresh regex per use: global regexes keep lastIndex state.
      const re = new RegExp(rule.pattern.source, rule.pattern.flags);
      for (const match of lineText.matchAll(re)) {
        findings.push({
          rule: rule.id,
          severity: rule.severity,
          line: index + 1,
          preview: redact(match[0]),
        });
      }
    }
  });

  return findings;
}
