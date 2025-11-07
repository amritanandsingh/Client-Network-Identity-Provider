import React, { useMemo, useRef, useState } from "react";

const DEFAULT_BASE_URL =
  process.env.REACT_APP_API_BASE || "http://localhost:3001";

function syntaxHighlight(json) {
  let str =
    typeof json === "string"
      ? JSON.stringify(json, null, 2)
      : JSON.stringify(json, null, 2);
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

export default function StreamingApp() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);

  const [appName, setAppName] = useState("");
  const [userId, setUserId] = useState("");

  const [data, setData] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  const controllerRef = useRef(null);
  const url = useMemo(
    () => `${baseUrl.replace(/\/$/, "")}/api/streamingApp`,
    [baseUrl]
  );

  async function submitStreamingApp() {
    if (!appName || !userId) {
      setErr("Please fill app name and user ID.");
      setData(null);
      setStatus(null);
      return;
    }

    if (controllerRef.current)
      controllerRef.current.abort("New request started");
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setErr(null);
    setData(null);
    setStatus(null);
    setImageUrl(null);

    const timeout = setTimeout(
      () => controller.abort("Request timed out"),
      15000
    );

    try {
      const started = performance.now();
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          appName: appName,
          userId: userId,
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

      setStatus({ ok: res.ok, code: res.status, timeMs: durationMs });
      if (!res.ok) {
        setErr(
          `Streaming app validation failed with ${res.status} ${
            res.statusText || ""
          }.`
        );
        setData(body);
        // Don't show image on failure, only show denied message
        setImageUrl(null);
      } else {
        setData(body);
        // Show random sports image on success
        const sportsImages = [
          // Cricket images
          "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=300&fit=crop",
          // Football/Soccer images
          "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop",
          // Basketball images
          "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop",
          // Tennis images
          // Baseball images
          "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=400&h=300&fit=crop",
          // Volleyball images
          "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=400&h=300&fit=crop",
          // Rugby images
          // Golf images
          "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
          // Swimming images
          // Track and Field images
          "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=300&fit=crop",
        ];
        const randomSportsImage =
          sportsImages[Math.floor(Math.random() * sportsImages.length)];
        setImageUrl(randomSportsImage);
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
        // Don't show image on error, only show error message
        setImageUrl(null);
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }

  function clearForm() {
    setAppName("");
    setUserId("");
    setData(null);
    setErr(null);
    setStatus(null);
    setImageUrl(null);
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
    a.download = `streaming-app-${userId || "result"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="dx-container">
      <h2 className="dx-subtitle">Streaming Application</h2>

      <div className="dx-card">
        <div className="dx-row">
          <label className="dx-label">App Name</label>
          <input
            className="dx-input"
            placeholder="e.g., netflix, hulu, disney-plus"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitStreamingApp()}
          />
        </div>

        <div className="dx-row">
          <label className="dx-label">User ID</label>
          <input
            className="dx-input"
            placeholder="e.g., 1"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitStreamingApp()}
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
            <label className="dx-label">Streaming App Endpoint</label>
            <div className="dx-url-preview" title={url}>
              {url}
            </div>
          </div>

          <div className="dx-hint">
            This sends:
            <pre className="dx-curl">
              {`POST ${url}
Content-Type: application/json

{
  "appName": "${appName || "app-name"}",
  "userId": "${userId || "user-id"}"
}`}
            </pre>
          </div>
        </details>

        <div className="dx-actions">
          <button
            className="dx-btn"
            onClick={submitStreamingApp}
            disabled={loading}
          >
            {loading ? "Submitting…" : "Submit"}
          </button>
          <button
            className="dx-btn ghost"
            onClick={clearForm}
            disabled={loading && !data && !err}
          >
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
          <div
            style={{
              marginTop: "20px",
              textAlign: "center",
              padding: "20px",
              backgroundColor: "#fef2f2",
              borderRadius: "8px",
              border: "2px solid #ef4444",
            }}
          >
            <p
              style={{
                margin: 0,
                fontWeight: "bold",
                fontSize: "18px",
                color: "#ef4444",
              }}
            >
              ✗ Streaming App Denied
            </p>
          </div>
        )}

        {imageUrl && (
          <div
            style={{
              marginTop: "20px",
              textAlign: "center",
              padding: "20px",
              backgroundColor: status?.ok ? "#f0f9ff" : "#fef2f2",
              borderRadius: "8px",
              border: `2px solid ${status?.ok ? "#10b981" : "#ef4444"}`,
            }}
          >
            <img
              src={imageUrl}
              alt={status?.ok ? "Success - Sports" : "Denied"}
              style={{
                maxWidth: "100%",
                height: "auto",
                maxHeight: "300px",
                borderRadius: "8px",
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              }}
              onError={(e) => {
                // Fallback if image fails to load
                e.target.style.display = "none";
              }}
            />
            <p
              style={{
                marginTop: "10px",
                fontWeight: "bold",
                color: status?.ok ? "#10b981" : "#ef4444",
              }}
            >
              {status?.ok
                ? "✓ Streaming App Allowed"
                : "✗ Streaming App Denied"}
            </p>
          </div>
        )}

        {data && (
          <div className="dx-output">
            <div className="dx-output-header">
              <div className="dx-output-title">Response</div>
              <div className="dx-output-actions">
                <button className="dx-btn sm" onClick={copyJson}>
                  Copy
                </button>
                <button className="dx-btn sm" onClick={downloadJson}>
                  Download
                </button>
              </div>
            </div>
            <pre
              className="dx-json"
              dangerouslySetInnerHTML={{ __html: syntaxHighlight(data) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
