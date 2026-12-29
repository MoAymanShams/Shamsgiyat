"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Clock,
  Columns2,
  Eye,
  FileDown,
  FilePlus2,
  GitCompare,
  GripVertical,
  PencilLine,
  Plus,
  RotateCcw,
  Save,
  Search,
  Star,
  Trash2,
  Undo2,
} from "lucide-react";
import type { NoteCategory, NoteSection, StudioNote } from "@/data/notes";
import { useLanguage } from "@/components/LanguageProvider";
import { AutoGrowTextarea } from "@/components/studio/AutoGrowTextarea";
import { StudioConfirmModal } from "@/components/studio/StudioConfirmModal";
import { StudioDiffModal } from "@/components/studio/StudioDiffModal";
import { StudioMoreMenu } from "@/components/studio/StudioMoreMenu";
import {
  clearStudioDraft,
  computeObjectDiff,
  countSectionWords,
  downloadJsonFile,
  formatReadTime,
  moveItem,
  readStudioDraft,
  writeStudioDraft,
} from "@/components/studio/studio-utils";

interface StudioNotesEditorProps {
  initialSlug?: string;
  autoCreateNew?: boolean;
  simpleMode?: boolean;
  onToast: (message: string, isError?: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
  onSaved?: () => void;
}

type NoteFilter = "all" | "published" | "drafts" | "featured";
type ViewMode = "edit" | "split" | "preview";

function createBlankNote(nextIndex: string): StudioNote {
  return {
    slug: `new-note-${Date.now().toString().slice(-4)}`,
    index: nextIndex,
    category: "engineering",
    publishedAt: new Date().toISOString().slice(0, 10),
    draft: true,
    featured: false,
    ar: {
      title: "مقال جديد",
      excerpt: "ملخص قصير للمقال.",
      categoryLabel: "الهندسة",
      readTime: "3 دقائق قراءة",
      sections: [
        {
          id: "intro",
          heading: "مقدمة",
          paragraphs: [""],
        },
      ],
    },
    en: {
      title: "New Studio Note",
      excerpt: "Short summary of the note.",
      categoryLabel: "Engineering",
      readTime: "3 min read",
      sections: [
        {
          id: "intro",
          heading: "Introduction",
          paragraphs: [""],
        },
      ],
    },
  };
}

function ArticlePreviewCard({
  note,
  editLang,
}: {
  note: StudioNote;
  editLang: "ar" | "en";
}) {
  const localized = note[editLang];
  return (
    <article
      dir={editLang === "ar" ? "rtl" : "ltr"}
      className="rounded-2xl border border-hairline bg-card p-6 sm:p-8 space-y-5"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta">
        {note.index} · {localized.categoryLabel} · {localized.readTime}
      </p>
      <h1 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight text-ink">
        {localized.title}
      </h1>
      <p className="text-sm leading-relaxed text-ink-2">{localized.excerpt}</p>
      <div className="space-y-6 border-t border-hairline pt-5">
        {localized.sections.map((sec, i) => (
          <section key={i} className="space-y-3">
            <h2 className="font-serif text-xl font-semibold text-ink">
              {sec.heading}
            </h2>
            {sec.paragraphs
              .filter((p) => p.trim())
              .map((p, pi) => (
                <p
                  key={pi}
                  className="text-sm leading-relaxed text-ink-2 whitespace-pre-line"
                >
                  {p}
                </p>
              ))}
            {sec.points && sec.points.filter((pt) => pt.trim()).length > 0 && (
              <ul className="list-disc ps-5 space-y-1 text-sm text-ink-2">
                {sec.points
                  .filter((pt) => pt.trim())
                  .map((pt, pti) => (
                    <li key={pti}>{pt}</li>
                  ))}
              </ul>
            )}
            {sec.quote && sec.quote.trim() && (
              <blockquote className="border-s-2 border-terracotta ps-4 italic text-sm text-ink">
                {sec.quote}
              </blockquote>
            )}
            {sec.callout && (sec.callout.label?.trim() || sec.callout.text?.trim()) && (
              <div className="rounded-xl border border-terracotta/30 bg-terracotta/8 p-4 space-y-1">
                {sec.callout.label && (
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta">
                    {sec.callout.label}
                  </p>
                )}
                {sec.callout.text && (
                  <p className="text-xs leading-relaxed text-ink-2">
                    {sec.callout.text}
                  </p>
                )}
              </div>
            )}
            {sec.code && sec.code.content?.trim() && (
              <div dir="ltr" className="rounded-xl border border-hairline bg-[#1D0C07] text-[#FAF0DC] overflow-hidden">
                {sec.code.label && (
                  <div className="border-b border-[#F4C7A1]/15 px-3 py-1.5 font-mono text-[10px] text-[#F4C7A1]">
                    {sec.code.label}
                  </div>
                )}
                <pre className="p-3 font-mono text-[11px] overflow-x-auto">
                  <code>{sec.code.content}</code>
                </pre>
              </div>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}

export function StudioNotesEditor({
  initialSlug,
  autoCreateNew = false,
  simpleMode = false,
  onToast,
  onDirtyChange,
  onSaved,
}: StudioNotesEditorProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [notes, setNotes] = useState<StudioNote[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [editLang, setEditLang] = useState<"ar" | "en">(lang === "ar" ? "ar" : "en");
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const [filter, setFilter] = useState<NoteFilter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [diffOpen, setDiffOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [pendingSwitchSlug, setPendingSwitchSlug] = useState<string | null>(null);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);
  const [undoStack, setUndoStack] = useState<StudioNote[]>([]);
  const [pendingDraft, setPendingDraft] = useState<StudioNote | null>(null);
  const [savedSnapshots, setSavedSnapshots] = useState<Record<string, string>>({});

  const draftKey = (slug: string) => `shams_studio_note_draft_${slug}`;

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    let active = true;
    fetch("/api/studio/notes")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.notes)) {
          const loaded = data.notes as StudioNote[];
          const snaps: Record<string, string> = {};
          for (const n of loaded) snaps[n.slug] = JSON.stringify(n);
          setSavedSnapshots(snaps);
          if (autoCreateNew) {
            const nextNum = String(loaded.length + 1).padStart(2, "0");
            const blank = createBlankNote(nextNum);
            setNotes([blank, ...loaded]);
            setSelectedSlug(blank.slug);
            setDirty(true);
            setViewMode("edit");
          } else {
            setNotes(loaded);
            if (loaded.length > 0) {
              const targetSlug =
                initialSlug && loaded.some((n) => n.slug === initialSlug)
                  ? initialSlug
                  : loaded[0].slug;
              setSelectedSlug(targetSlug);
              const savedDraft = readStudioDraft<StudioNote>(draftKey(targetSlug));
              if (savedDraft && JSON.stringify(savedDraft) !== snaps[targetSlug]) {
                setPendingDraft(savedDraft);
              }
            }
          }
        }
      })
      .catch(() => {
        if (active) {
          onToast(isAr ? "تعذّر تحميل المقالات." : "Failed to load notes.", true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [autoCreateNew, initialSlug, isAr, onToast]);

  const currentNote = notes.find((n) => n.slug === selectedSlug) ?? null;

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (filter === "published" && n.draft) return false;
      if (filter === "drafts" && !n.draft) return false;
      if (filter === "featured" && !n.featured) return false;
      if (!q) return true;
      return (
        n.slug.toLowerCase().includes(q) ||
        n.ar.title.toLowerCase().includes(q) ||
        n.en.title.toLowerCase().includes(q)
      );
    });
  }, [filter, notes, search]);

  const updateCurrent = (updater: (note: StudioNote) => StudioNote) => {
    if (!currentNote) return;
    const next = updater(currentNote);
    const snap = savedSnapshots[next.slug];
    const isNowDirty = JSON.stringify(next) !== snap;
    setUndoStack((stack) => [...stack.slice(-14), currentNote]);
    setNotes((prev) =>
      prev.map((note) => (note.slug === selectedSlug ? next : note))
    );
    setDirty(isNowDirty);
    if (isNowDirty) writeStudioDraft(draftKey(next.slug), next);
    else clearStudioDraft(draftKey(next.slug));
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevNote = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setNotes((prev) =>
      prev.map((n) => (n.slug === selectedSlug ? prevNote : n))
    );
    setSelectedSlug(prevNote.slug);
    const isNowDirty =
      JSON.stringify(prevNote) !== savedSnapshots[prevNote.slug];
    setDirty(isNowDirty);
    if (isNowDirty) writeStudioDraft(draftKey(prevNote.slug), prevNote);
    else clearStudioDraft(draftKey(prevNote.slug));
  };

  const updateLocalized = (
    updater: (loc: StudioNote["ar"]) => StudioNote["ar"]
  ) => {
    updateCurrent((note) => ({
      ...note,
      [editLang]: updater(note[editLang]),
    }));
  };

  const performSwitchNote = (nextSlug: string, discardChanges: boolean) => {
    if (discardChanges) {
      const snap = savedSnapshots[selectedSlug];
      if (snap) {
        const restored = JSON.parse(snap) as StudioNote;
        setNotes((prev) =>
          prev.map((n) => (n.slug === selectedSlug ? restored : n))
        );
      }
      clearStudioDraft(draftKey(selectedSlug));
      setDirty(false);
    }
    setUndoStack([]);
    setSelectedSlug(nextSlug);
    setMobileListOpen(false);
    const nextDraft = readStudioDraft<StudioNote>(draftKey(nextSlug));
    setPendingDraft(
      nextDraft && JSON.stringify(nextDraft) !== savedSnapshots[nextSlug]
        ? nextDraft
        : null
    );
  };

  const selectNote = (nextSlug: string) => {
    if (nextSlug === selectedSlug) return;
    if (dirty) {
      setPendingSwitchSlug(nextSlug);
      return;
    }
    performSwitchNote(nextSlug, false);
  };

  const handleNewNote = () => {
    const nextNum = String(notes.length + 1).padStart(2, "0");
    const blank = createBlankNote(nextNum);
    setNotes((prev) => [blank, ...prev]);
    setSelectedSlug(blank.slug);
    setUndoStack([]);
    setPendingDraft(null);
    setDirty(true);
    setViewMode("edit");
  };

  const handleDiscard = () => {
    const snap = savedSnapshots[selectedSlug];
    if (!snap) return;
    const restored = JSON.parse(snap) as StudioNote;
    setNotes((prev) =>
      prev.map((n) => (n.slug === selectedSlug ? restored : n))
    );
    setUndoStack([]);
    clearStudioDraft(draftKey(selectedSlug));
    setPendingDraft(null);
    setDirty(false);
    onToast(isAr ? "تم التراجع عن التغييرات غير المحفوظة." : "Unsaved changes discarded.");
  };

  const handleSave = useCallback(async () => {
    if (!currentNote || saving) return;

    const slugValid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(currentNote.slug.trim());
    if (!slugValid) {
      document.getElementById("note-field-slug")?.scrollIntoView({ behavior: "smooth", block: "center" });
      onToast(
        isAr
          ? "الرابط المختصر (Slug) يجب أن يحتوي أحرفاً إنجليزية صغيرة وشرطات فقط."
          : "Slug must contain lowercase letters, digits, and hyphens only.",
        true
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/studio/notes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentNote),
      });
      const json = await res.json();
      if (!res.ok) {
        onToast(json.error || (isAr ? "فشل الحفظ." : "Save failed."), true);
        return;
      }
      setSavedSnapshots((prev) => ({
        ...prev,
        [currentNote.slug]: JSON.stringify(currentNote),
      }));
      clearStudioDraft(draftKey(currentNote.slug));
      setPendingDraft(null);
      setUndoStack([]);
      setDirty(false);
      onSaved?.();
      onToast(
        isAr
          ? `تم حفظ «${currentNote.ar.title}» بنجاح.`
          : `Saved “${currentNote.en.title}” successfully.`
      );
    } catch {
      onToast(isAr ? "حدث خطأ أثناء الحفظ." : "Network error while saving.", true);
    } finally {
      setSaving(false);
    }
  }, [currentNote, isAr, onSaved, onToast, saving]);

  useEffect(() => {
    const onGlobalSave = () => {
      void handleSave();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setDiffOpen((prev) => !prev);
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === "z") {
        const active = document.activeElement?.tagName;
        if (active === "INPUT" || active === "TEXTAREA" || active === "SELECT") {
          return;
        }
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("shams:studio-save", onGlobalSave);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("shams:studio-save", onGlobalSave);
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  const handleDelete = () => {
    if (!currentNote) return;
    setConfirmDeleteOpen(true);
  };

  const performDelete = async () => {
    if (!currentNote) return;
    setConfirmDeleteOpen(false);

    try {
      const res = await fetch(
        `/api/studio/notes?slug=${encodeURIComponent(currentNote.slug)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        onToast(isAr ? "تعذّر حذف المقال." : "Failed to delete note.", true);
        return;
      }
      setSavedSnapshots((prev) => {
        const next = { ...prev };
        delete next[currentNote.slug];
        return next;
      });
      clearStudioDraft(draftKey(currentNote.slug));
      const remaining = notes.filter((n) => n.slug !== currentNote.slug);
      setNotes(remaining);
      setSelectedSlug(remaining[0]?.slug ?? "");
      setUndoStack([]);
      setPendingDraft(null);
      setDirty(false);
      onSaved?.();
      onToast(isAr ? "تم حذف المقال." : "Note deleted.");
    } catch {
      onToast(isAr ? "خطأ أثناء الحذف." : "Error deleting note.", true);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-hairline bg-card p-10 text-center text-sm text-ink-3">
        {isAr ? "جاري تحميل الملاحظات…" : "Loading notes…"}
      </div>
    );
  }

  const localized = currentNote ? currentNote[editLang] : null;
  const wordCount = localized ? countSectionWords(localized.sections) : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Notes List + Search + Filters (hidden in Simple focus mode) */}
      {!simpleMode && (
      <aside className="xl:col-span-3 xl:self-stretch space-y-5">
        <button
          type="button"
          onClick={handleNewNote}
          className="inline-flex w-full min-h-[64px] items-center justify-center gap-2 rounded-2xl border border-dashed border-terracotta/50 bg-terracotta/8 px-4 py-3 font-mono text-xs font-semibold text-terracotta hover:bg-terracotta/14 transition-colors cursor-pointer"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>{isAr ? "مقال جديد" : "New Note"}</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileListOpen((v) => !v)}
          className="xl:hidden flex w-full items-center justify-between gap-2 rounded-2xl border border-hairline bg-card px-4 py-2.5 text-xs font-medium text-ink cursor-pointer"
        >
          <span className="truncate">
            {currentNote
              ? isAr
                ? currentNote.ar.title
                : currentNote.en.title
              : isAr
              ? "قائمة المقالات"
              : "Notes List"}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink-3 transition-transform ${
              mobileListOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <div
          className={`xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto space-y-3 ${
            mobileListOpen ? "block" : "hidden xl:block"
          }`}
        >
          {/* Search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 text-ink-3"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? "ابحث في المقالات…" : "Search notes…"}
            className="w-full rounded-xl border border-hairline bg-card ps-9 pe-3 py-2 text-xs text-ink focus:border-terracotta focus:outline-none"
          />
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", isAr ? "الكل" : "All"],
              ["published", isAr ? "المنشورة" : "Published"],
              ["drafts", isAr ? "المسودات" : "Drafts"],
              ["featured", isAr ? "المميزة" : "Featured"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer ${
                filter === key
                  ? "border-terracotta bg-terracotta/14 text-terracotta"
                  : "border-hairline bg-card text-ink-3 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filteredNotes.length === 0 ? (
            <p className="rounded-xl border border-hairline bg-card p-4 text-center text-xs text-ink-3">
              {isAr ? "لا توجد مقالات مطابقة." : "No matching notes."}
            </p>
          ) : (
            filteredNotes.map((note) => {
              const active = note.slug === selectedSlug;
              return (
                <button
                  key={note.slug}
                  type="button"
                  onClick={() => selectNote(note.slug)}
                  className={`w-full rounded-2xl border p-3.5 text-start transition-all space-y-1.5 cursor-pointer ${
                    active
                      ? "border-terracotta bg-terracotta/12 shadow-sm"
                      : "border-hairline bg-card hover:bg-elevated/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono text-[10px] text-ink-3">
                      {note.index} · {note.slug}
                    </span>
                    <div className="flex items-center gap-1">
                      {note.featured && (
                        <Star className="h-3 w-3 text-terracotta fill-terracotta" />
                      )}
                      {note.draft && (
                        <span className="rounded-full bg-elevated px-2 py-0.5 font-mono text-[9px] text-ink-3">
                          {isAr ? "مسودة" : "Draft"}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="line-clamp-1 font-serif text-sm font-semibold text-ink">
                    {isAr ? note.ar.title : note.en.title}
                  </p>
                </button>
              );
            })
          )}
          </div>
        </div>
      </aside>
      )}

      {/* Editor / Split / Preview */}
      {currentNote && localized ? (
        <div
          className={
            simpleMode
              ? "xl:col-span-12 mx-auto w-full max-w-4xl space-y-5"
              : "xl:col-span-9 space-y-5"
          }
        >
          {pendingDraft && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-terracotta/35 bg-card px-4 py-3 text-xs shadow-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-terracotta/25 bg-terracotta/12 text-terracotta">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-ink font-medium leading-relaxed">
                  {isAr
                    ? "تم العثور على مسودة غير محفوظة من جلسة سابقة لهذا المقال."
                    : "Found an unsaved draft from a previous session for this note."}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setUndoStack((stack) => [...stack.slice(-14), currentNote]);
                    setNotes((prev) =>
                      prev.map((n) =>
                        n.slug === selectedSlug ? pendingDraft : n
                      )
                    );
                    setSelectedSlug(pendingDraft.slug);
                    setDirty(true);
                    setPendingDraft(null);
                    onToast(isAr ? "تمت استعادة المسودة." : "Draft restored.");
                  }}
                  className="rounded-full bg-terracotta px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#FAF0DC] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {isAr ? "استعادة المسودة" : "Restore Draft"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearStudioDraft(draftKey(currentNote.slug));
                    setPendingDraft(null);
                  }}
                  className="rounded-full border border-hairline bg-page px-3.5 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors cursor-pointer"
                >
                  {isAr ? "تجاهل" : "Ignore"}
                </button>
              </div>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-hairline bg-card p-3.5">
            <div className="flex items-center gap-1.5 rounded-full border border-hairline bg-page p-1">
              <button
                type="button"
                onClick={() => setEditLang("ar")}
                className={`rounded-full px-3.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  editLang === "ar"
                    ? "bg-terracotta text-[#FAF0DC]"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setEditLang("en")}
                className={`rounded-full px-3.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  editLang === "en"
                    ? "bg-terracotta text-[#FAF0DC]"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                English
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-full border border-hairline bg-page p-0.5">
                {(
                  [
                    ["edit", PencilLine, isAr ? "تحرير" : "Edit"],
                    ["split", Columns2, isAr ? "منقسم" : "Split"],
                    ["preview", Eye, isAr ? "معاينة" : "Preview"],
                  ] as const
                ).map(([mode, Icon, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer ${
                      viewMode === mode
                        ? "bg-terracotta/14 text-terracotta"
                        : "text-ink-3 hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              <StudioMoreMenu
                hasDot={dirty || undoStack.length > 0}
                items={[
                  {
                    id: "diff",
                    label: isAr ? "مراجعة الفروقات" : "Review Diff",
                    icon: <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />,
                    badge: "Ctrl+Shift+D",
                    onClick: () => setDiffOpen(true),
                  },
                  {
                    id: "undo",
                    label: isAr ? "تراجع خطوة" : "Undo Step",
                    icon: <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />,
                    disabled: undoStack.length === 0,
                    badge: undoStack.length > 0 ? String(undoStack.length) : undefined,
                    onClick: handleUndo,
                  },
                  {
                    id: "export",
                    label: isAr ? "تصدير نسخة JSON" : "Export JSON",
                    icon: <FileDown className="h-3.5 w-3.5" aria-hidden="true" />,
                    onClick: () => {
                      downloadJsonFile(`${currentNote.slug || "note"}.json`, currentNote);
                      onToast(
                        isAr
                          ? `تم تصدير ${currentNote.slug || "note"}.json`
                          : `Exported ${currentNote.slug || "note"}.json`
                      );
                    },
                  },
                  ...(dirty && savedSnapshots[selectedSlug]
                    ? [
                        {
                          id: "discard",
                          label: isAr ? "إلغاء كل التعديلات" : "Discard Changes",
                          icon: <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />,
                          danger: true,
                          onClick: handleDiscard,
                        },
                      ]
                    : []),
                  {
                    id: "delete",
                    label: isAr ? "حذف المقال" : "Delete Note",
                    icon: <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />,
                    danger: true,
                    onClick: () => void handleDelete(),
                  },
                ]}
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-1.5 font-mono text-xs font-semibold text-[#FAF0DC] hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>
                  {saving
                    ? isAr
                      ? "جاري الحفظ…"
                      : "Saving…"
                    : isAr
                    ? "حفظ"
                    : "Save"}
                </span>
              </button>
            </div>
          </div>

          <div
            className={
              viewMode === "split"
                ? "grid grid-cols-1 2xl:grid-cols-2 gap-5 items-start"
                : "space-y-5"
            }
          >
            {viewMode !== "preview" && (
              <div className="space-y-5">
                {/* Metadata card */}
                <div className="rounded-2xl border border-hairline bg-card p-6 grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <label className="space-y-1 text-xs sm:col-span-2">
                    <span className="text-ink-2 font-medium">
                      {isAr ? "الرابط المختصر (Slug)" : "URL Slug"}
                    </span>
                    <input
                      id="note-field-slug"
                      type="text"
                      dir="ltr"
                      value={currentNote.slug}
                      onChange={(e) => {
                        const nextSlug = e.target.value;
                        setNotes((prev) =>
                          prev.map((n) =>
                            n.slug === selectedSlug ? { ...n, slug: nextSlug } : n
                          )
                        );
                        setSelectedSlug(nextSlug);
                        setDirty(true);
                      }}
                      className="w-full rounded-xl border border-hairline bg-page px-3 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 text-xs">
                    <span className="text-ink-2 font-medium">
                      {isAr ? "التصنيف" : "Category"}
                    </span>
                    <select
                      value={currentNote.category}
                      onChange={(e) =>
                        updateCurrent((n) => ({
                          ...n,
                          category: e.target.value as NoteCategory,
                        }))
                      }
                      className="w-full rounded-xl border border-hairline bg-page px-3 py-2 text-xs text-ink focus:border-terracotta focus:outline-none"
                    >
                      <option value="engineering">{isAr ? "الهندسة" : "Engineering"}</option>
                      <option value="design">{isAr ? "التصميم" : "Design"}</option>
                      <option value="privacy">{isAr ? "الخصوصية" : "Privacy"}</option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs">
                    <span className="text-ink-2 font-medium">
                      {isAr ? "تاريخ النشر" : "Publish Date"}
                    </span>
                    <input
                      type="date"
                      dir="ltr"
                      value={currentNote.publishedAt}
                      onChange={(e) =>
                        updateCurrent((n) => ({ ...n, publishedAt: e.target.value }))
                      }
                      className="w-full rounded-xl border border-hairline bg-page px-3 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                    />
                  </label>

                  <div className="sm:col-span-4 flex flex-wrap items-center justify-between gap-4 pt-1 text-xs text-ink-2">
                    <div className="flex flex-wrap items-center gap-5">
                      <label className="group inline-flex items-center gap-2.5 text-xs text-ink-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(currentNote.draft)}
                          onChange={(e) =>
                            updateCurrent((n) => ({ ...n, draft: e.target.checked }))
                          }
                          className="sr-only peer"
                        />
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta/50 peer-focus-visible:ring-offset-1 ${
                            currentNote.draft
                              ? "border-terracotta bg-terracotta text-cream scale-105"
                              : "border-ink-3/40 bg-page group-hover:border-terracotta/70"
                          }`}
                        >
                          <Check
                            className={`h-2.5 w-2.5 transition-transform duration-200 ${
                              currentNote.draft ? "scale-100" : "scale-0"
                            }`}
                            strokeWidth={3}
                          />
                        </span>
                        <span>{isAr ? "مسودة (غير منشور)" : "Draft (hidden)"}</span>
                      </label>
                      <label className="group inline-flex items-center gap-2.5 text-xs text-ink-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(currentNote.featured)}
                          onChange={(e) =>
                            updateCurrent((n) => ({ ...n, featured: e.target.checked }))
                          }
                          className="sr-only peer"
                        />
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta/50 peer-focus-visible:ring-offset-1 ${
                            currentNote.featured
                              ? "border-terracotta bg-terracotta text-cream scale-105"
                              : "border-ink-3/40 bg-page group-hover:border-terracotta/70"
                          }`}
                        >
                          <Check
                            className={`h-2.5 w-2.5 transition-transform duration-200 ${
                              currentNote.featured ? "scale-100" : "scale-0"
                            }`}
                            strokeWidth={3}
                          />
                        </span>
                        <span>{isAr ? "مقال مميز" : "Featured"}</span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateLocalized((l) => ({
                          ...l,
                          readTime: formatReadTime(wordCount, editLang),
                        }))
                      }
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] text-terracotta hover:underline cursor-pointer"
                    >
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {wordCount} {isAr ? "كلمة · حساب الوقت" : "words · auto time"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Localized content card */}
                <div
                  dir={editLang === "ar" ? "rtl" : "ltr"}
                  className="rounded-2xl border border-hairline bg-card p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1 text-xs sm:col-span-2">
                      <span className="text-ink-2 font-medium">
                        {editLang === "ar" ? "عنوان المقال" : "Title"}
                      </span>
                      <input
                        type="text"
                        value={localized.title}
                        onChange={(e) =>
                          updateLocalized((l) => ({ ...l, title: e.target.value }))
                        }
                        className="w-full rounded-xl border border-hairline bg-page px-3 py-2.5 font-serif text-lg text-ink focus:border-terracotta focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-ink-2 font-medium">
                        {editLang === "ar" ? "التصنيف الظاهر" : "Category Label"}
                      </span>
                      <input
                        type="text"
                        value={localized.categoryLabel}
                        onChange={(e) =>
                          updateLocalized((l) => ({ ...l, categoryLabel: e.target.value }))
                        }
                        className="w-full rounded-xl border border-hairline bg-page px-3 py-2 text-xs text-ink focus:border-terracotta focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-ink-2 font-medium">
                        {editLang === "ar" ? "وقت القراءة" : "Read Time"}
                      </span>
                      <input
                        type="text"
                        value={localized.readTime}
                        onChange={(e) =>
                          updateLocalized((l) => ({ ...l, readTime: e.target.value }))
                        }
                        className="w-full rounded-xl border border-hairline bg-page px-3 py-2 text-xs text-ink focus:border-terracotta focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1 text-xs sm:col-span-2">
                      <span className="text-ink-2 font-medium">
                        {editLang === "ar" ? "الملخص" : "Excerpt"}
                      </span>
                      <AutoGrowTextarea
                        minHeightPx={68}
                        value={localized.excerpt}
                        onChange={(e) =>
                          updateLocalized((l) => ({ ...l, excerpt: e.target.value }))
                        }
                        className="w-full rounded-xl border border-hairline bg-page px-3 py-2 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Sections */}
                  <div className="space-y-3 border-t border-hairline pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-semibold text-ink">
                        {editLang === "ar" ? "أقسام المقال" : "Sections"}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateLocalized((l) => ({
                            ...l,
                            sections: [
                              ...l.sections,
                              {
                                id: `section-${l.sections.length + 1}`,
                                heading: editLang === "ar" ? "قسم جديد" : "New Section",
                                paragraphs: [""],
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1 font-mono text-[11px] text-ink-2 hover:text-terracotta cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{editLang === "ar" ? "إضافة قسم" : "Add Section"}</span>
                      </button>
                    </div>

                    {localized.sections.map((section: NoteSection, sIdx: number) => (
                      <div
                        key={sIdx}
                        draggable
                        onDragStart={() => setDragSectionIdx(sIdx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragSectionIdx === null || dragSectionIdx === sIdx) return;
                          updateLocalized((l) => {
                            const next = [...l.sections];
                            const [moved] = next.splice(dragSectionIdx, 1);
                            next.splice(sIdx, 0, moved);
                            return { ...l, sections: next };
                          });
                          setDragSectionIdx(null);
                        }}
                        onDragEnd={() => setDragSectionIdx(null)}
                        className={`rounded-xl border bg-page/70 p-4 space-y-3 transition-colors ${
                          dragSectionIdx === sIdx
                            ? "border-terracotta opacity-75"
                            : "border-hairline"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="hidden sm:inline-flex items-center text-ink-3 cursor-grab active:cursor-grabbing"
                            title={editLang === "ar" ? "اسحب لإعادة الترتيب" : "Drag to reorder"}
                            aria-hidden="true"
                          >
                            <GripVertical className="h-3.5 w-3.5" />
                          </span>
                          <input
                            type="text"
                            value={section.heading}
                            onChange={(e) =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: l.sections.map((sec, i) =>
                                  i === sIdx ? { ...sec, heading: e.target.value } : sec
                                ),
                              }))
                            }
                            placeholder={editLang === "ar" ? "العنوان الفرعي" : "Heading"}
                            className="flex-1 rounded-lg border border-hairline bg-page px-3 py-1.5 text-sm font-medium text-ink focus:border-terracotta focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={sIdx === 0}
                            onClick={() =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: moveItem(l.sections, sIdx, -1),
                              }))
                            }
                            className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink disabled:opacity-35 cursor-pointer"
                            aria-label="Move section up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={sIdx === localized.sections.length - 1}
                            onClick={() =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: moveItem(l.sections, sIdx, 1),
                              }))
                            }
                            className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink disabled:opacity-35 cursor-pointer"
                            aria-label="Move section down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: l.sections.filter((_, i) => i !== sIdx),
                              }))
                            }
                            className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-[#B83227] cursor-pointer"
                            aria-label="Delete section"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <AutoGrowTextarea
                          minHeightPx={110}
                          value={section.paragraphs.join("\n\n")}
                          onChange={(e) =>
                            updateLocalized((l) => ({
                              ...l,
                              sections: l.sections.map((sec, i) =>
                                i === sIdx
                                  ? {
                                      ...sec,
                                      paragraphs: e.target.value
                                        .split(/\n{2,}/)
                                        .map((p) => p.trim()),
                                    }
                                  : sec
                              ),
                            }))
                          }
                          placeholder={
                            editLang === "ar"
                              ? "اكتب الفقرات (افصل بين كل فقرة بسطر فارغ)…"
                              : "Write paragraphs (separate with a blank line)…"
                          }
                          className="w-full rounded-lg border border-hairline bg-page px-3 py-2 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                        />

                        <AutoGrowTextarea
                          minHeightPx={68}
                          value={(section.points ?? []).join("\n")}
                          onChange={(e) =>
                            updateLocalized((l) => ({
                              ...l,
                              sections: l.sections.map((sec, i) =>
                                i === sIdx
                                  ? {
                                      ...sec,
                                      points: e.target.value
                                        .split("\n")
                                        .filter((pt) => pt.length > 0),
                                    }
                                  : sec
                              ),
                            }))
                          }
                          placeholder={
                            editLang === "ar"
                              ? "نقاط توضيحية (سطر لكل نقطة — اختياري)…"
                              : "Bullet points (one per line — optional)…"
                          }
                          className="w-full rounded-lg border border-hairline bg-page px-3 py-2 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                        />

                        <input
                          type="text"
                          value={section.quote ?? ""}
                          onChange={(e) =>
                            updateLocalized((l) => ({
                              ...l,
                              sections: l.sections.map((sec, i) =>
                                i === sIdx ? { ...sec, quote: e.target.value } : sec
                              ),
                            }))
                          }
                          placeholder={
                            editLang === "ar"
                              ? "اقتباس مميز (اختياري)…"
                              : "Pull quote (optional)…"
                          }
                          className="w-full rounded-lg border border-hairline bg-page px-3 py-1.5 text-xs italic text-ink focus:border-terracotta focus:outline-none"
                        />

                        {/* Callout box */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={section.callout?.label ?? ""}
                            onChange={(e) =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: l.sections.map((sec, i) =>
                                  i === sIdx
                                    ? {
                                        ...sec,
                                        callout: {
                                          label: e.target.value,
                                          text: sec.callout?.text ?? "",
                                        },
                                      }
                                    : sec
                                ),
                              }))
                            }
                            placeholder={
                              editLang === "ar"
                                ? "عنوان الملاحظة (اختياري)"
                                : "Callout title (optional)"
                            }
                            className="rounded-lg border border-hairline bg-page px-3 py-1.5 text-xs text-ink focus:border-terracotta focus:outline-none"
                          />
                          <input
                            type="text"
                            value={section.callout?.text ?? ""}
                            onChange={(e) =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: l.sections.map((sec, i) =>
                                  i === sIdx
                                    ? {
                                        ...sec,
                                        callout: {
                                          label: sec.callout?.label ?? "",
                                          text: e.target.value,
                                        },
                                      }
                                    : sec
                                ),
                              }))
                            }
                            placeholder={
                              editLang === "ar"
                                ? "نص صندوق الملاحظة (اختياري)…"
                                : "Callout body text (optional)…"
                            }
                            className="sm:col-span-2 rounded-lg border border-hairline bg-page px-3 py-1.5 text-xs text-ink focus:border-terracotta focus:outline-none"
                          />
                        </div>

                        {/* Code snippet */}
                        <div dir="ltr" className="space-y-1.5">
                          <input
                            type="text"
                            value={section.code?.label ?? ""}
                            onChange={(e) =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: l.sections.map((sec, i) =>
                                  i === sIdx
                                    ? {
                                        ...sec,
                                        code: {
                                          label: e.target.value,
                                          content: sec.code?.content ?? "",
                                        },
                                      }
                                    : sec
                                ),
                              }))
                            }
                            placeholder="Code label (e.g. terminal — optional)"
                            className="w-full rounded-lg border border-hairline bg-page px-3 py-1 font-mono text-[11px] text-ink focus:border-terracotta focus:outline-none"
                          />
                          <AutoGrowTextarea
                            minHeightPx={64}
                            value={section.code?.content ?? ""}
                            onChange={(e) =>
                              updateLocalized((l) => ({
                                ...l,
                                sections: l.sections.map((sec, i) =>
                                  i === sIdx
                                    ? {
                                        ...sec,
                                        code: {
                                          label: sec.code?.label ?? "",
                                          content: e.target.value,
                                        },
                                      }
                                    : sec
                                ),
                              }))
                            }
                            placeholder="Code snippet (optional)…"
                            className="w-full rounded-lg border border-hairline bg-page px-3 py-2 font-mono text-[11px] text-ink focus:border-terracotta focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {viewMode !== "edit" && (
              <div className={viewMode === "split" ? "2xl:sticky 2xl:top-24" : ""}>
                <ArticlePreviewCard note={currentNote} editLang={editLang} />
              </div>
            )}
          </div>

          <StudioDiffModal
            open={diffOpen}
            title={`content/notes/${currentNote.slug || "note"}.json`}
            entries={
              diffOpen
                ? computeObjectDiff(
                    JSON.parse(
                      savedSnapshots[currentNote.slug] || "{}"
                    ),
                    currentNote
                  )
                : []
            }
            onClose={() => setDiffOpen(false)}
          />

          <StudioConfirmModal
            open={pendingSwitchSlug !== null}
            title={isAr ? "تغييرات غير محفوظة" : "Unsaved Changes"}
            description={
              isAr
                ? "لديك تغييرات غير محفوظة في هذا المقال. هل تريد الانتقال وتجاهل التعديلات؟"
                : "You have unsaved changes in this note. Switch and discard them?"
            }
            confirmLabel={isAr ? "تجاهل والانتقال" : "Discard & Switch"}
            danger
            onConfirm={() => {
              const target = pendingSwitchSlug;
              setPendingSwitchSlug(null);
              if (target) performSwitchNote(target, true);
            }}
            onCancel={() => setPendingSwitchSlug(null)}
          />

          <StudioConfirmModal
            open={confirmDeleteOpen}
            title={isAr ? "حذف المقال" : "Delete Note"}
            description={
              isAr
                ? `هل أنت متأكد من حذف «${currentNote.ar.title}» نهائياً؟`
                : `Are you sure you want to permanently delete “${currentNote.en.title}”?`
            }
            confirmLabel={isAr ? "حذف نهائي" : "Delete"}
            danger
            onConfirm={() => void performDelete()}
            onCancel={() => setConfirmDeleteOpen(false)}
          />
        </div>
      ) : (
        <div className="xl:col-span-9 rounded-2xl border border-hairline bg-card p-10 text-center text-sm text-ink-3">
          {isAr ? "اختر مقالاً أو أضف مقالاً جديداً للبدء." : "Select or create a note to begin."}
        </div>
      )}
    </div>
  );
}
