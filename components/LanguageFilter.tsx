"use client";

const LANGUAGES = [
  { label: "All", value: "" },
  { label: "JavaScript", value: "javascript" },
  { label: "TypeScript", value: "typescript" },
  { label: "Python", value: "python" },
  { label: "Go", value: "go" },
  { label: "Rust", value: "rust" },
  { label: "Java", value: "java" },
  { label: "C++", value: "c++" },
  { label: "C#", value: "csharp" },
  { label: "Swift", value: "swift" },
  { label: "Kotlin", value: "kotlin" },
];

const SINCE_OPTIONS = [
  { label: "Today", value: "daily" },
  { label: "This Week", value: "weekly" },
  { label: "This Month", value: "monthly" },
];

interface Props {
  lang: string;
  since: string;
  onLangChange: (l: string) => void;
  onSinceChange: (s: string) => void;
}

export default function LanguageFilter({ lang, since, onLangChange, onSinceChange }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button
            key={l.value}
            onClick={() => onLangChange(l.value)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all border ${
              lang === l.value
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        {SINCE_OPTIONS.map((s) => (
          <button
            key={s.value}
            onClick={() => onSinceChange(s.value)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all border ${
              since === s.value
                ? "bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-800 dark:border-zinc-100"
                : "bg-white dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
