"use client";

import { useState } from "react";
import type { Finding } from "@/lib/secrets";

export default function Home() {
  const [text, setText] = useState("");
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runScan() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Scan failed");
      setFindings(data.findings);
    } catch (e) {
      setFindings(null);
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  const high = findings?.filter((f) => f.severity === "high").length ?? 0;
  const medium = findings?.filter((f) => f.severity === "medium").length ?? 0;

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 24 }}>
      <h1>SecScan Dashboard</h1>
      <p>Paste code or config to check for leaked secrets. Nothing is stored.</p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        style={{ width: "100%", fontFamily: "monospace", padding: 8 }}
        placeholder="Paste text to scan..."
      />
      <button onClick={runScan} disabled={loading || !text.trim()} style={{ marginTop: 12, padding: "8px 16px" }}>
        {loading ? "Scanning..." : "Scan"}
      </button>

      {error && <p role="alert" style={{ color: "#b00020" }}>{error}</p>}

      {findings && (
        <section style={{ marginTop: 24 }}>
          <h2>Results</h2>
          <p>
            High: <strong>{high}</strong> · Medium: <strong>{medium}</strong>
          </p>
          {findings.length === 0 ? (
            <p>No secrets found.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr><th align="left">Line</th><th align="left">Rule</th><th align="left">Severity</th><th align="left">Preview</th></tr>
              </thead>
              <tbody>
                {findings.map((f, i) => (
                  <tr key={i}>
                    <td>{f.line}</td><td>{f.rule}</td><td>{f.severity}</td><td><code>{f.preview}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </main>
  );
}
