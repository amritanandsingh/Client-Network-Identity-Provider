import React, { useMemo, useRef, useState } from "react";

const DEFAULT_BASE_URL = process.env.REACT_APP_API_BASE || "http://localhost:3001";

// Change these if your routes differ (e.g., "/api/policy-store/:id")
const PATHS = {
  user: "/api/users/:id",
  policy: "/api/policies/:id",
};

function syntaxHighlight(json) {
  let str = typeof json === "string" ? json : JSON.stringify(json, null, 2);
  str = str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return str.replace(
    /("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = "number";
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? "key" : "string";
      } else if (/true|false/.test(match)) {
        cls = "boolean";
      } else if (/null/.test(match)) {
        cls = "null";
      }
      return `<span class="json-${cls}">${match}</span>`;
    }
  );
}

export default function DataExplorer() {
  const [mode, setMode] = useState("user"); // 'user' | 'policy'
  const [id, setId] = useState("");
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const controllerRef = useRef(null);

  const url = useMemo(() => {
    const pathTemplate = PATHS[mode] || "";
    const path = pathTemplate.replace(":id", encodeURIComponent(id || ""));
    return `${baseUrl.replace(/\/$/, "")}${path}`;
  }, [mode, id, baseUrl]);

  async function fetchNow() {
    if (!id) {
      setErr("Please enter an ID.");
      setData(null);
      setStatus(null);
      return;
    }

    if (controllerRef.current) controllerRef.current.abort("New request started");
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setErr(null);
    setData(null);
    setStatus(null);

    const timeout = setTimeout(() => controller.abort("Request timed out"), 15000); // 15s timeout

    try {
      const started = performance.now();
      const res = await fetch(url, { signal: controller.signal });
      const durationMs = Math.round(performance.now() - started);

      let body;
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        body = await res.json();
      } else {
        // Fallback if server returns text
        const txt = await res.text();
        try {
          body = JSON.parse(txt);
        } catch {
          body = { raw: txt };
        }
      }

      setStatus({ ok: res.ok, code: res.status, timeMs: durationMs });

      if (!res.ok) {
        setErr(
          `Request failed with ${res.status} ${
            res.statusText || ""
          }. Check the endpoint or ID.`
        );
        setData(body);
      } else {
        setData(body);
      }
    } catch (e) {
      if (e.name === "AbortError") {
        setErr(
          e?.message === "Request timed out"
            ? "Request timed out. Is the server reachable / CORS allowed?"
            : "Request aborted."
        );
      } else {
        setErr(e.message || "Unexpected error");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }

  function clearAll() {
    setId("");
    setData(null);
    setErr(null);
    setStatus(null);
  }

  function copyJson() {
    if (!data) return;
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
  }

  function downloadJson() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${mode}-${id || "result"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="dx-container">
      <h1 className="dx-title">User / Policy JSON Explorer</h1>

      <div className="dx-card">
        <div className="dx-row">
          <label className="dx-label">Type</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="dx-select"
          >
            <option value="user">User</option>
            <option value="policy">Policy</option>
          </select>
        </div>

        <div className="dx-row">
          <label className="dx-label">{mode === "user" ? "User ID" : "Policy ID"}</label>
          <input
            className="dx-input"
            placeholder={mode === "user" ? "e.g., 1" : "e.g., app-001 or 123"}
            value={id}
            onChange={(e) => setId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchNow()}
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
            <label className="dx-label">Endpoint (preview)</label>
            <div className="dx-url-preview" title={url}>
              {url || "—"}
            </div>
          </div>
          <div className="dx-hint">
            • Current routes: <code>{PATHS.user}</code> and <code>{PATHS.policy}</code>.  
            If your policy route is different (e.g. <code>/api/policy-store/:id</code>),
            update <code>PATHS.policy</code> at the top of this file.
          </div>
        </details>

        <div className="dx-actions">
          <button className="dx-btn" onClick={fetchNow} disabled={loading}>
            {loading ? "Fetching…" : "Fetch"}
          </button>
          <button className="dx-btn ghost" onClick={clearAll} disabled={loading && !data && !err}>
            Clear
          </button>
        </div>

        {status && (
          <div className={`dx-status ${status.ok ? "ok" : "bad"}`}>
            <span>Status: {status.code}</span>
            <span>•</span>
            <span>Time: {status.timeMs} ms</span>
          </div>
        )}

        {err && (
          <div className="dx-error" role="alert">
            {err}
          </div>
        )}

        {data && (
          <div className="dx-output">
            <div className="dx-output-header">
              <div className="dx-output-title">Response JSON</div>
              <div className="dx-output-actions">
                <button className="dx-btn sm" onClick={copyJson}>Copy</button>
                <button className="dx-btn sm" onClick={downloadJson}>Download</button>
              </div>
            </div>
            <pre
              className="dx-json"
              dangerouslySetInnerHTML={{ __html: syntaxHighlight(data) }}
            />
          </div>
        )}
      </div>

      <div className="dx-footnote">
        Tip: If it seems to “process” forever, ensure your API is running, the URL is correct,
        and CORS is enabled on the server (or set up a CRA proxy).
      </div>
    </div>
  );
}
