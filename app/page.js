"use client";
import { useEffect, useState } from "react";

const PLATFORMS = ["TikTok", "Instagram", "Facebook", "YouTube"];
const VIEWS = ["Dashboard", "Publish", "Content", "Accounts"];
const TABS = ["Drafts", "Scheduled", "Published", "Failed"];
const blank = () => ({ id: Date.now(), caption: "", tags: "", platforms: [], over: {}, when: "", status: "Drafts" });

const box = "rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900";
const field = "mt-1 mb-3 block w-full rounded-lg border border-slate-300 bg-white p-3 text-base dark:border-slate-700 dark:bg-slate-900";

function Btn({ on, main, ...props }) {
  const style = main
    ? "border-indigo-600 bg-indigo-600 text-white"
    : on
      ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 font-semibold"
      : "border-slate-300 dark:border-slate-700";
  return <button type="button" className={`rounded-lg border px-3 py-2 text-sm ${style}`} {...props} />;
}

export default function Home() {
  const [view, setView] = useState("Dashboard");
  const [tab, setTab] = useState("Drafts");
  const [posts, setPosts] = useState([]);
  const [draft, setDraft] = useState(blank);
  const [media, setMedia] = useState(null);
  const [message, setMessage] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [dark, setDark] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { setPosts(JSON.parse(localStorage.getItem("ch") || "[]")); } catch {}
    setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) try { localStorage.setItem("ch", JSON.stringify(posts)); } catch {}
  }, [posts, loaded]);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);

  const count = (s) => posts.filter((p) => p.status === s).length;
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const go = (v) => { setView(v); setMessage(""); };
  const open = (post) => { setDraft(post); setMedia(null); go("Publish"); };
  const keep = (status) =>
    setPosts((all) => [...all.filter((p) => p.id !== draft.id), { ...draft, status }]);

  function pickFile(e) {
    const file = e.target.files[0];
    if (file) setMedia({ url: URL.createObjectURL(file), video: file.type.startsWith("video") });
  }
  function togglePlatform(name) {
    set("platforms", draft.platforms.includes(name)
      ? draft.platforms.filter((p) => p !== name)
      : [...draft.platforms, name]);
  }
  function schedule() {
    if (!draft.platforms.length || !(new Date(draft.when) > new Date()))
      return setMessage("Choose at least one platform and a future time.");
    keep("Scheduled");
    setMessage("Schedule saved. Automatic publishing is not built yet.");
  }
  function publish() {
    setMessage(draft.platforms.length
      ? draft.platforms.map((p) => `${p}: not sent, account not connected.`).join("\n")
      : "Choose at least one platform.");
  }
  function remove(id) {
    if (confirmId !== id) return setConfirmId(id);
    setPosts((all) => all.filter((p) => p.id !== id));
    if (draft.id === id) setDraft(blank());
  }

  const list = (items) => items.length === 0
    ? <p className={`${box} text-slate-500`}>Nothing here yet.</p>
    : items.map((p) => (
      <div key={p.id} className={`${box} mb-3 break-words`}>
        <p className="font-medium">{p.caption || "Untitled post"}</p>
        <p className="text-sm text-slate-500">
          {p.platforms.join(", ") || "No platforms selected"}
          {p.when && ` for ${p.when.replace("T", " at ")}`}
        </p>
        {p.status === "Scheduled" && <p className="text-sm text-amber-600">Saved only. It will not publish yet.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn onClick={() => open(p)}>Edit</Btn>
          <Btn onClick={() => setPosts((all) => [...all, { ...p, id: Date.now(), status: "Drafts", when: "" }])}>Duplicate</Btn>
          {p.status === "Scheduled" && (
            <Btn onClick={() => setPosts((all) => all.map((x) => x.id === p.id ? { ...x, status: "Drafts", when: "" } : x))}>Cancel schedule</Btn>
          )}
          <Btn onClick={() => remove(p.id)}>{confirmId === p.id ? "Tap again to delete" : "Delete"}</Btn>
        </div>
      </div>
    ));

  return (
    <main className="mx-auto max-w-3xl p-4 pb-28">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{view === "Dashboard" ? "CreatorHub" : view}</h1>
        <Btn onClick={() => setDark(!dark)}>{dark ? "Light" : "Dark"}</Btn>
      </header>

      {view === "Dashboard" && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[["Followers", "—"], ["Views", "—"], ["Likes", "—"], ["Published", count("Published")], ["Scheduled", count("Scheduled")], ["Drafts", count("Drafts")]].map(([label, value]) => (
              <div key={label} className={box}>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-2xl font-bold">{value}</p>
              </div>
            ))}
          </div>
          <Btn main onClick={() => open(blank())}>Create post</Btn>
          <h2 className="mt-6 mb-2 font-semibold">Recent activity</h2>
          {list(posts.slice(-3).reverse())}
        </>
      )}

      {view === "Publish" && (
        <>
          <label className="block">Video or image
            <input type="file" accept="video/*,image/*" onChange={pickFile} className={field} />
          </label>
          {media && (media.video
            ? <video src={media.url} controls playsInline className="mb-3 max-h-80 w-full rounded-xl" />
            : <img src={media.url} alt="Preview" className="mb-3 max-h-80 rounded-xl" />)}
          <p className="mb-3 text-sm text-slate-500">Media is not saved with drafts yet.</p>
          <label className="block">Caption
            <textarea rows={4} value={draft.caption} onChange={(e) => set("caption", e.target.value)} className={field} />
          </label>
          <label className="block">Hashtags
            <input value={draft.tags} onChange={(e) => set("tags", e.target.value)} className={field} />
          </label>
          <div className="mb-3 flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <Btn key={p} on={draft.platforms.includes(p)} aria-pressed={draft.platforms.includes(p)} onClick={() => togglePlatform(p)}>{p}</Btn>
            ))}
          </div>
          {draft.platforms.map((p) => (
            <label key={p} className="block">{p} caption
              <textarea rows={2} placeholder="Leave empty to use the main caption" value={draft.over[p] || ""} onChange={(e) => set("over", { ...draft.over, [p]: e.target.value })} className={field} />
            </label>
          ))}
          <label className="block">Schedule for
            <input type="datetime-local" value={draft.when} onChange={(e) => set("when", e.target.value)} className={field} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Btn main onClick={publish}>Publish now</Btn>
            <Btn onClick={schedule}>Schedule post</Btn>
            <Btn onClick={() => { keep("Drafts"); setMessage("Draft saved."); }}>Save draft</Btn>
          </div>
          <p role="status" className="mt-3 whitespace-pre-line text-amber-600">{message}</p>
        </>
      )}

      {view === "Content" && (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {TABS.map((t) => <Btn key={t} on={t === tab} onClick={() => setTab(t)}>{t} ({count(t)})</Btn>)}
          </div>
          {list(posts.filter((p) => p.status === tab))}
        </>
      )}

      {view === "Accounts" && PLATFORMS.map((p) => (
        <div key={p} className={`${box} mb-3`}>
          <p className="font-medium">{p}</p>
          <p className="text-sm text-slate-500">Not connected</p>
        </div>
      ))}

      <nav className="fixed inset-x-0 bottom-0 flex justify-center gap-2 border-t border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        {VIEWS.map((v) => <Btn key={v} on={v === view} onClick={() => go(v)}>{v}</Btn>)}
      </nav>
    </main>
  );
}
