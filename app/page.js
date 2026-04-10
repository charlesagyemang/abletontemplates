"use client";

import { useState, useEffect, useMemo } from "react";

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export default function Home() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setFiles(data.files);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return files;
    const q = search.toLowerCase();
    return files.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.extension.toLowerCase().includes(q)
    );
  }, [files, search]);

  return (
    <main className="page">
      <header className="header">
        <h1>
          <span>▸</span> Free Ableton Templates
        </h1>
        <p>Download production-ready Ableton Live project files. No sign-up, no paywall.</p>
      </header>

      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="loading">
          Loading templates<span className="loading-dots"></span>
        </div>
      ) : error ? (
        <div className="empty">Something went wrong. Try refreshing.</div>
      ) : (
        <>
          <div className="stats">
            <span>
              {filtered.length} template{filtered.length !== 1 ? "s" : ""}
              {search && ` matching "${search}"`}
            </span>
            <span>{formatBytes(filtered.reduce((sum, f) => sum + f.size, 0))} total</span>
          </div>

          {filtered.length === 0 ? (
            <div className="empty">No templates found. Try a different search.</div>
          ) : (
            <div className="file-grid">
              {filtered.map((file) => (
                <div key={file.key} className="file-row">
                  <div className="file-name">{file.name}</div>
                  <div className="file-meta">
                    <span className="file-ext">{file.extension}</span>
                    <span>{formatBytes(file.size)}</span>
                  </div>
                  <a
                    href={file.downloadUrl}
                    download
                    className="download-btn"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <DownloadIcon />
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
