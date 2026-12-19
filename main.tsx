import { useEffect, useRef, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { createClient, type User } from "@supabase/supabase-js";
import "./style.css";

declare global {
  interface Window {
    guestbook?: { url: string; key: string };
  }
}
type Entry = {
  id: number;
  author: string;
  message: string;
  created_at: string;
};
const config = window.guestbook;
const db =
  config?.url.startsWith("https://") && config.key.startsWith("sb_publishable_")
    ? createClient(config.url, config.key, { auth: { flowType: "pkce" } })
    : null;
const size = 12;

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!!db);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(false);
  const [notice, setNotice] = useState(
    location.search.includes("error=")
      ? "Sign-in was canceled. Try again."
      : "",
  );
  const request = useRef(0);

  async function load(before?: number) {
    if (!db) return;
    const current = ++request.current;
    setLoading(true);
    let query = db
      .from("journal_entries")
      .select("*")
      .order("id", { ascending: false })
      .limit(size + 1);
    if (before) query = query.lt("id", before);
    const { data, error } = await query;
    if (current !== request.current) return;
    setLoading(false);
    setFailed(!!error);
    if (data) {
      setMore(data.length > size);
      setEntries((old) => [...(before ? old : []), ...data.slice(0, size)]);
    }
  }

  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_, session) =>
      setUser(session?.user ?? null),
    );
    void load();
    return () => data.subscription.unsubscribe();
  }, []);

  async function account() {
    if (!db) return;
    setBusy(true);
    setNotice("");
    try {
      const { error } = user
        ? await db.auth.signOut({ scope: "local" })
        : await db.auth.signInWithOAuth({
            provider: "github",
            options: { redirectTo: location.origin + location.pathname },
          });
      if (error) throw error;
      setDraft("");
    } catch {
      setNotice("Could not update your session. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function post(event: FormEvent) {
    event.preventDefault();
    if (!db || !user || busy || !draft.trim()) return;
    setBusy(true);
    setNotice("");
    try {
      const { error } = await db.rpc("sign_journal", { body: draft.trim() });
      if (error) throw error;
      setDraft("");
      setNotice("Your message was posted.");
      await load();
    } catch {
      setNotice("Could not confirm your post. Refresh before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <header>
        <div className="label">✳ &nbsp; VISITOR JOURNAL</div>
        <h1>
          Guestbook<span>.</span>
        </h1>
        <p>Where are you visiting from? Leave a little note.</p>
        <svg
          aria-hidden="true"
          viewBox="0 0 160 130"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <g transform="rotate(-12 80 65)">
            <rect
              x="26"
              y="34"
              width="108"
              height="72"
              rx="5"
              fill="var(--paper)"
            />
            <path d="M27 36L80 77L133 36 M27 104L65 66 M133 104L95 66" />
            <circle cx="80" cy="73" r="13" fill="currentColor" />
            <path
              stroke="var(--paper)"
              d="M72 73h16M80 65v16M74 67l12 12M74 79l12-12"
            />
          </g>
          <path d="M15 14v20M5 24h20M139 95v26M126 108h26M60 5v14M53 12h14" />
        </svg>
      </header>
      <form onSubmit={post}>
        <div className="row">
          <strong>
            {user ? "@" + user.user_metadata.user_name : "Sign the guestbook"}
          </strong>
          {user && (
            <button
              className="link"
              type="button"
              disabled={busy}
              onClick={account}
            >
              Sign out
            </button>
          )}
        </div>
        <textarea
          aria-label="Message"
          placeholder="Write a message…"
          disabled={!user || busy}
          value={draft}
          maxLength={500}
          onChange={(e) => setDraft(e.target.value)}
        />
        <div className="row">
          <small>{user ? draft.length + " / 500" : "Public messages"}</small>
          {user ? (
            <button key="post" disabled={busy || !draft.trim()}>
              Post message ↗
            </button>
          ) : (
            <button
              key="login"
              type="button"
              disabled={!db || busy}
              onClick={account}
            >
              Sign in with GitHub ↗
            </button>
          )}
        </div>
        {!db && (
          <p>
            Setup needed. Add the Supabase URL and publishable key in config.js.
          </p>
        )}
        {notice && <p role="status">{notice}</p>}
      </form>
      <section>
        <div className="row">
          <h2>Recent messages</h2>
          <button
            className="link"
            disabled={loading || !db}
            onClick={() => load()}
          >
            ↻ Refresh
          </button>
        </div>
        {failed && <p role="alert">Messages couldn’t load. Try refreshing.</p>}
        {db && !loading && !failed && !entries.length && (
          <p className="empty">No messages yet. Be the first to sign!</p>
        )}
        <div className="feed">
          {entries.map((entry) => (
            <article key={entry.id}>
              <div className="row">
                <strong>@{entry.author}</strong>
                <time dateTime={entry.created_at}>
                  {new Date(entry.created_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </div>
              <p>{entry.message}</p>
            </article>
          ))}
        </div>
        {loading && <p role="status">Loading messages…</p>}
        {more && (
          <button disabled={loading} onClick={() => load(entries.at(-1)?.id)}>
            Older messages ↓
          </button>
        )}
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
