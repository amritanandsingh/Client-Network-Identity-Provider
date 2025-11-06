import React, { useMemo, useRef, useState } from "react";

const DEFAULT_BASE_URL =
  process.env.REACT_APP_API_BASE || "http://localhost:3001";

function syntaxHighlight(json) {
  let str = typeof json === "string" ? json : JSON.stringify(json, null, 2);
  str = str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return str.replace(
    /("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (m) => {
      let cls = "number";
      if (/^"/.test(m)) cls = /:$/.test(m) ? "key" : "string";
      else if (/true|false/.test(m)) cls = "boolean";
      else if (/null/.test(m)) cls = "null";
      return `<span class="json-${cls}">${m}</span>`;
    }
  );
}

export default function Transaction() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);

  const [txAppName, setTxAppName] = useState("app-001");
  const [txUserId, setTxUserId] = useState("");
  const [txAmount, setTxAmount] = useState("");

  const [txData, setTxData] = useState(null);
  const [txStatus, setTxStatus] = useState(null);
  const [txLoading, setTxLoading] = useState(false);
  const [txErr, setTxErr] = useState(null);

  const txControllerRef = useRef(null);
  const txUrl = useMemo(
    () => `${baseUrl.replace(/\/$/, "")}/api/transaction`,
    [baseUrl]
  );

  async function submitTransaction() {
    const amountNum = Number(txAmount);
    if (!txAppName || !txUserId || !txAmount || Number.isNaN(amountNum)) {
      setTxErr("Please fill appName, userId, and a valid numeric amount.");
      setTxData(null);
      setTxStatus(null);
      return;
    }

    if (txControllerRef.current)
      txControllerRef.current.abort("New transaction started");
    const controller = new AbortController();
    txControllerRef.current = controller;

    setTxLoading(true);
    setTxErr(null);
    setTxData(null);
    setTxStatus(null);

    const timeout = setTimeout(
      () => controller.abort("Request timed out"),
      15000
    );

    try {
      const started = performance.now();
      const res = await fetch(txUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          appName: txAppName,
          userId: txUserId,
          amount: amountNum,
        }),
      });
      const durationMs = Math.round(performance.now() - started);

      let body;
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("application/json")) body = await res.json();
      else {
        const txt = await res.text();
        try {
          body = JSON.parse(txt);
        } catch {
          body = { raw: txt };
        }
      }

      setTxStatus({ ok: res.ok, code: res.status, timeMs: durationMs });
      if (!res.ok) {
        setTxErr(
          `Transaction failed with ${res.status} ${res.statusText || ""}.`
        );
        setTxData(body);
      } else setTxData(body);
    } catch (e) {
      if (e.name === "AbortError") {
        setTxErr(
          e?.message === "Request timed out"
            ? "Transaction timed out. Is the server reachable / CORS allowed?"
            : "Transaction aborted."
        );
      } else setTxErr(e.message || "Unexpected error");
    } finally {
      setTxLoading(false);
    }

    clearTimeout(timeout);
  }

  function clearTransaction() {
    setTxAppName("app-001");
    setTxUserId("");
    setTxAmount("");
    setTxData(null);
    setTxErr(null);
    setTxStatus(null);
  }

  function copyTxJson() {
    if (!txData) return;
    navigator.clipboard.writeText(JSON.stringify(txData, null, 2));
  }

  function downloadTxJson() {
    if (!txData) return;
    const blob = new Blob([JSON.stringify(txData, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `transaction-${txUserId || "result"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="dx-container">
      <h2 className="dx-subtitle">Transaction</h2>

      <div className="dx-card">
        <div className="dx-row">
          <label className="dx-label">App Name</label>
          <input
            className="dx-input"
            placeholder="e.g., app-001"
            value={txAppName}
            onChange={(e) => setTxAppName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitTransaction()}
          />
        </div>

        <div className="dx-row">
          <label className="dx-label">User ID</label>
          <input
            className="dx-input"
            placeholder="e.g., 1"
            value={txUserId}
            onChange={(e) => setTxUserId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitTransaction()}
          />
        </div>

        <div className="dx-row">
          <label className="dx-label">Amount</label>
          <input
            className="dx-input"
            placeholder="e.g., 1"
            value={txAmount}
            onChange={(e) => setTxAmount(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitTransaction()}
          />
        </div>

        <details className="dx-advanced">
          <summary>Advanced</summary>
          <div className="dx-row">
            <label className="dx-label">Base URL</label>
            <input
              className="dx-input"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:3001"
            />
          </div>

          <div className="dx-row">
            <label className="dx-label">Transaction Endpoint</label>
            <div className="dx-url-preview" title={txUrl}>
              {txUrl}
            </div>
          </div>

          <div className="dx-hint">
            This sends:
            <pre className="dx-curl">
              {`POST ${txUrl}
Content-Type: application/json

{
  "appName": "${txAppName || "app-001"}",
  "userId": "${txUserId || "1"}",
  "amount": ${txAmount || 1}
}`}
            </pre>
          </div>
        </details>

        <div className="dx-actions">
          <button
            className="dx-btn"
            onClick={submitTransaction}
            disabled={txLoading}
          >
            {txLoading ? "Submitting…" : "Submit Transaction"}
          </button>
          <button
            className="dx-btn ghost"
            onClick={clearTransaction}
            disabled={txLoading && !txData && !txErr}
          >
            Clear
          </button>
        </div>

        {txStatus && (
          <div className={`dx-status ${txStatus.ok ? "ok" : "bad"}`}>
            <span>Status: {txStatus.code}</span>
            <span>•</span>
            <span>Time: {txStatus.timeMs} ms</span>
          </div>
        )}

        {txErr && (
          <div className="dx-error" role="alert">
            {txErr}
          </div>
        )}

        {txData && (
          <div className="dx-output">
            <div className="dx-output-header">
              <div className="dx-output-title">Transaction Response</div>
              <div className="dx-output-actions">
                <button className="dx-btn sm" onClick={copyTxJson}>
                  Copy
                </button>
                <button className="dx-btn sm" onClick={downloadTxJson}>
                  Download
                </button>
              </div>
            </div>
            <pre
              className="dx-json"
              dangerouslySetInnerHTML={{ __html: syntaxHighlight(txData) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
