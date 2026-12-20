"use client";

import { useCallback, useEffect, useState } from "react";

type Session = {
  authed: boolean;
  brandName?: string;
  hostName?: string;
  contactEmail?: string;
  linkUrl?: string;
  senderName?: string;
  senderEmail?: string;
  missing?: string[];
};

type SendResult = {
  email: string;
  status: "sent" | "failed" | "skipped";
  reason?: string;
};

type Summary = { sent: number; failed: number; skipped: number };

const STATUS_STYLES: Record<SendResult["status"], string> = {
  sent: "border-emerald-200 bg-emerald-50 text-emerald-700",
  failed: "border-red-200 bg-red-50 text-red-700",
  skipped: "border-stone-200 bg-stone-100 text-stone-600",
};

const STATUS_LABEL: Record<SendResult["status"], string> = {
  sent: "Sent",
  failed: "Failed",
  skipped: "Skipped",
};

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);

  const [input, setInput] = useState("");
  const [senderName, setSenderName] = useState<string | null>(null);
  const [hostName, setHostName] = useState<string | null>(null);
  const [results, setResults] = useState<SendResult[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [notice, setNotice] = useState("");

  const [testEmail, setTestEmail] = useState("");
  const [testBusy, setTestBusy] = useState(false);

  const [preview, setPreview] = useState("");
  const [previewState, setPreviewState] = useState<"idle" | "loading" | "error">("idle");

  const loadPreview = useCallback(async (host?: string) => {
    setPreviewState("loading");
    try {
      const query = host?.trim() ? `?hostName=${encodeURIComponent(host.trim())}` : "";
      const response = await fetch(`/api/preview${query}`, { cache: "no-store" });
      if (!response.ok) throw new Error("preview failed");
      setPreview(await response.text());
      setPreviewState("idle");
    } catch {
      setPreviewState("error");
    }
  }, []);

  const loadSession = useCallback(async () => {
    try {
      const response = await fetch("/api/session", { cache: "no-store" });
      const data = (await response.json()) as Session;
      setSession(data);
    } catch {
      setSession({ authed: false });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: Session) => {
        if (!cancelled) setSession(data);
      })
      .catch(() => {
        if (!cancelled) setSession({ authed: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const effectiveHost = hostName ?? session?.hostName ?? "";

  useEffect(() => {
    if (!session?.authed) return;
    const timer = setTimeout(() => void loadPreview(effectiveHost), 400);
    return () => clearTimeout(timer);
  }, [session?.authed, effectiveHost, loadPreview]);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setAuthError("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setAuthError(data.error || "Sign in failed.");
        return;
      }
      setPassword("");
      await loadSession();
    } catch {
      setAuthError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    setSession({ authed: false });
    setResults([]);
    setSummary(null);
    setPreview("");
  }

  async function send(inputValue: string, reset = true) {
    setBusy(true);
    setNotice("");
    if (reset) {
      setResults([]);
      setSummary(null);
    }
    try {
      const response = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: inputValue,
          senderName: (senderName ?? session?.senderName ?? "").trim(),
          hostName: (hostName ?? session?.hostName ?? "").trim(),
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        results?: SendResult[];
        summary?: Summary;
      };
      if (response.status === 401) {
        setSession({ authed: false });
        return;
      }
      if (!response.ok) {
        setNotice(data.error || "Something went wrong.");
        return;
      }
      setResults(data.results || []);
      setSummary(data.summary || null);
    } catch {
      setNotice("Network error. Nothing was sent.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSend(event: React.FormEvent) {
    event.preventDefault();
    if (!input.trim()) {
      setNotice("Enter at least one email address.");
      return;
    }
    await send(input);
  }

  async function handleTest(event: React.FormEvent) {
    event.preventDefault();
    if (!testEmail.trim()) {
      setNotice("Enter an email address for the test send.");
      return;
    }
    setTestBusy(true);
    await send(testEmail, false);
    setTestBusy(false);
  }

  if (session === null) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <p className="text-sm text-stone-500">Loading…</p>
      </main>
    );
  }

  if (!session.authed) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-8 shadow-sm"
        >
          <p className="text-xs font-bold tracking-[0.3em] text-stone-500 uppercase">
            Admin
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">
            Sign in to send
          </h1>
          <label
            htmlFor="password"
            className="mt-6 block text-xs font-medium text-stone-600"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
          />
          {authError ? (
            <p className="mt-3 text-sm text-red-600">{authError}</p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="mt-5 w-full rounded-full bg-black px-6 py-3 text-xs font-bold tracking-[0.2em] text-white uppercase disabled:opacity-50"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  const missing = (session.missing ?? []).filter((name) => name !== "ADMIN_PASSWORD");

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-baseline gap-3">
            <span className="text-xs font-bold tracking-[0.3em] uppercase">
              {session.brandName}
            </span>
            <span className="hidden text-xs text-stone-400 sm:inline">
              Invitation sender
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden truncate text-xs text-stone-500 md:inline">
              {session.hostName} · {session.senderEmail}
            </span>
            <button
              onClick={() => void handleLogout()}
              className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium text-stone-600 hover:border-stone-900 hover:text-stone-900"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-6">
        {missing.length > 0 ? (
          <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Missing environment variables: {missing.join(", ")}. Sends will fail
            until they are set.
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,700px)]">
          <div className="flex flex-col gap-6">
            <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold tracking-tight">
                Recipients
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                One email per line, or paste a list separated by commas or new
                lines. Duplicates and invalid addresses are skipped.
              </p>
              <form onSubmit={handleSend} className="mt-4">
                <label
                  htmlFor="sender-name"
                  className="block text-xs font-medium text-stone-600"
                >
                  Sender name
                </label>
                <input
                  id="sender-name"
                  type="text"
                  value={senderName ?? session.senderName ?? ""}
                  onChange={(event) => setSenderName(event.target.value)}
                  placeholder={session.senderName || "My Brand"}
                  maxLength={60}
                  autoComplete="off"
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
                />
                <p className="mt-1.5 text-xs text-stone-500">
                  Shown as the From name in the inbox. Defaults to{" "}
                  <code className="font-mono">SENDER_NAME</code>.
                </p>

                <label
                  htmlFor="host-name"
                  className="mt-4 block text-xs font-medium text-stone-600"
                >
                  Host name
                </label>
                <input
                  id="host-name"
                  type="text"
                  value={hostName ?? session.hostName ?? ""}
                  onChange={(event) => setHostName(event.target.value)}
                  placeholder={session.hostName || "Your name"}
                  maxLength={80}
                  autoComplete="off"
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
                />
                <p className="mt-1.5 mb-4 text-xs text-stone-500">
                  Appears in the email as “sent you an invitation”. Defaults to{" "}
                  <code className="font-mono">HOST_NAME</code>.
                </p>
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  rows={8}
                  spellCheck={false}
                  placeholder={"guest@example.com,\nguest2@example.com"}
                  className="w-full resize-y rounded-lg border border-stone-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs text-stone-500">
                    {input.trim()
                      ? `${new Set(
                          input
                            .split(/[\n,;]+/)
                            .map((entry) => entry.trim().toLowerCase())
                            .filter(Boolean),
                        ).size} address(es) entered`
                      : "No addresses yet"}
                  </span>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-full bg-black px-7 py-3 text-xs font-bold tracking-[0.2em] text-white uppercase disabled:opacity-50"
                  >
                    {busy ? "Sending…" : "Send"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold tracking-tight">
                Send test email to myself
              </h2>
              <form onSubmit={handleTest} className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(event) => setTestEmail(event.target.value)}
                  placeholder={session.contactEmail || "you@example.com"}
                  className="flex-1 rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
                />
                <button
                  type="submit"
                  disabled={testBusy || busy}
                  className="rounded-full border border-stone-900 px-6 py-2.5 text-xs font-bold tracking-[0.2em] uppercase disabled:opacity-50"
                >
                  {testBusy ? "Sending…" : "Send test"}
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold tracking-tight">Results</h2>
                {summary ? (
                  <div className="flex gap-2 text-xs">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
                      {summary.sent} sent
                    </span>
                    <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-red-700">
                      {summary.failed} failed
                    </span>
                    <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-stone-600">
                      {summary.skipped} skipped
                    </span>
                  </div>
                ) : null}
              </div>

              {notice ? (
                <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {notice}
                </p>
              ) : null}

              {results.length === 0 && !notice ? (
                <p className="mt-3 text-xs text-stone-400">
                  Nothing sent yet in this session.
                </p>
              ) : null}

              {results.length > 0 ? (
                <ul className="mt-3 divide-y divide-stone-100">
                  {results.map((result, index) => (
                    <li
                      key={`${result.email}-${index}`}
                      className="flex items-start justify-between gap-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm break-all">
                          {result.email || "—"}
                        </p>
                        {result.reason ? (
                          <p className="mt-0.5 text-xs text-stone-500">
                            {result.reason}
                          </p>
                        ) : null}
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[result.status]}`}
                      >
                        {STATUS_LABEL[result.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </div>

          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-6 lg:self-start">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">
                  Live preview
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Exactly what recipients receive.
                </p>
              </div>
              <button
                onClick={() => void loadPreview(effectiveHost)}
                disabled={previewState === "loading"}
                className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium text-stone-600 hover:border-stone-900 hover:text-stone-900 disabled:opacity-50"
              >
                {previewState === "loading" ? "Refreshing…" : "Refresh"}
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
              {previewState === "error" ? (
                <p className="p-4 text-sm text-red-600">
                  Preview unavailable. Sign in again.
                </p>
              ) : (
                <iframe
                  title="Invitation email preview"
                  srcDoc={preview}
                  className="h-[920px] w-full border-0 bg-white"
                />
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
