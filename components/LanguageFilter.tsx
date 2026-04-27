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

interface Props {
  lang: string;
  onLangChange: (l: string) => void;
}

export default function LanguageFilter({ lang, onLangChange }: Props) {
  return (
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
  );
}
