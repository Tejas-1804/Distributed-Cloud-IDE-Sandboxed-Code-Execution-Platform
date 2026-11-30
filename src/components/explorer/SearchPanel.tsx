import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import type { SearchMatch } from '../../types/ide';
import { FileIcon } from './FileIcon';

type SearchGroup = {
  fileId: string;
  fileName: string;
  filePath: string;
  matches: SearchMatch[];
};

function HighlightedLine({
  text,
  start,
  end,
  caseSensitive,
}: {
  text: string;
  start: number;
  end: number;
  caseSensitive: boolean;
}) {
  if (start < 0 || end <= start || start >= text.length) {
    return <span>{text.trim()}</span>;
  }

  const safeEnd = Math.min(end, text.length);
  const before = text.slice(0, start);
  const match = text.slice(start, safeEnd);
  const after = text.slice(safeEnd);

  return (
    <span className="block truncate">
      {before.trimStart()}
      <span
        className={`rounded-sm px-0.5 font-semibold ${
          caseSensitive
            ? 'bg-[#D6A85F]/30 text-[#8A5A16] dark:bg-[#D6A85F]/20 dark:text-[#F0C987]'
            : 'bg-[#4F8CFF]/15 text-[#2459B8] dark:bg-[#4F8CFF]/20 dark:text-[#8DB4FF]'
        }`}
      >
        {match}
      </span>
      {after}
    </span>
  );
}

export function SearchPanel() {
  const { files, drafts, openFile } = useWorkspaceStore();

  const [query, setQuery] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);

  const groupedResults = useMemo<SearchGroup[]>(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      return [];
    }

    const needle = caseSensitive ? trimmed : trimmed.toLowerCase();
    const groups: SearchGroup[] = [];

    for (const file of files) {
      if (file.type !== 'file') {
        continue;
      }

      const content = drafts[file.id] ?? file.content ?? '';
      const lines = content.split(/\r?\n/);
      const matches: SearchMatch[] = [];

      lines.forEach((lineText, index) => {
        const haystack = caseSensitive
          ? lineText
          : lineText.toLowerCase();

        const matchStart = haystack.indexOf(needle);

        if (matchStart === -1) {
          return;
        }

        matches.push({
          file,
          lineNumber: index + 1,
          lineText,
          matchStart,
          matchEnd: matchStart + needle.length,
        });
      });

      if (matches.length > 0) {
        groups.push({
          fileId: file.id,
          fileName: file.name,
          filePath: file.path,
          matches: matches.slice(0, 25),
        });
      }
    }

    return groups;
  }, [files, drafts, query, caseSensitive]);

  const totalMatches = groupedResults.reduce(
    (total, group) => total + group.matches.length,
    0,
  );

  const totalFiles = groupedResults.length;

  const clearSearch = () => {
    setQuery('');
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Escape') {
      clearSearch();
      event.currentTarget.blur();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#F7F7F5] text-[#1C1917] dark:bg-[#151515] dark:text-[#E7E5E4]">
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#D6D3D1] px-3 dark:border-[#292929]">
        <div className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5 text-[#8A8178] dark:text-[#8F8B86]" />

          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#292524] dark:text-[#E7E5E4]">
            Search
          </span>
        </div>

        {query.trim() && (
          <span className="rounded-md bg-[#E7E5E4] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#57534E] dark:bg-[#242424] dark:text-[#A8A29E]">
            {totalMatches}
          </span>
        )}
      </div>

      {/* Search controls */}
      <div className="shrink-0 border-b border-[#D6D3D1] p-2.5 dark:border-[#292929]">
        <div className="flex items-center gap-1.5 rounded-lg border border-[#CFCAC4] bg-white px-2.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors focus-within:border-[#B88A4A] focus-within:ring-1 focus-within:ring-[#B88A4A]/20 dark:border-[#303030] dark:bg-[#101010] dark:focus-within:border-[#9C7541] dark:focus-within:ring-[#9C7541]/20">
          <Search className="h-3.5 w-3.5 shrink-0 text-[#8A8178] dark:text-[#8F8B86]" />

          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search across workspace..."
            aria-label="Search workspace files"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[12px] leading-5 text-[#292524] outline-none placeholder:text-[#A8A29E] dark:text-[#E7E5E4] dark:placeholder:text-[#6F6B67]"
          />

          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              title="Clear search"
              className="rounded p-0.5 text-[#8A8178] transition-colors hover:bg-[#F1EFED] hover:text-[#292524] dark:text-[#77716C] dark:hover:bg-[#242424] dark:hover:text-[#E7E5E4]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            title={
              caseSensitive
                ? 'Match Case: On'
                : 'Match Case: Off'
            }
            aria-label={
              caseSensitive
                ? 'Disable case sensitive search'
                : 'Enable case sensitive search'
            }
            aria-pressed={caseSensitive}
            onClick={() => setCaseSensitive((value) => !value)}
            className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-all ${
              caseSensitive
                ? 'border-[#B88A4A]/50 bg-[#B88A4A]/15 text-[#8A5A16] dark:border-[#C49A61]/40 dark:bg-[#C49A61]/15 dark:text-[#E5BD82]'
                : 'border-transparent text-[#8A8178] hover:border-[#D6D3D1] hover:bg-[#F1EFED] hover:text-[#57534E] dark:text-[#77716C] dark:hover:border-[#303030] dark:hover:bg-[#242424] dark:hover:text-[#C8C4C0]'
            }`}
          >
            Aa
          </button>
        </div>

        {query.trim() && (
          <div className="mt-2 flex items-center justify-between px-0.5 text-[10px] text-[#8A8178] dark:text-[#77716C]">
            <span>
              {totalFiles} {totalFiles === 1 ? 'file' : 'files'} matched
            </span>

            <span className="font-mono">
              {totalMatches}{' '}
              {totalMatches === 1 ? 'match' : 'matches'}
            </span>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {!query.trim() ? (
          <div className="flex h-full min-h-[180px] flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD8D2] bg-white dark:border-[#2C2C2C] dark:bg-[#1B1B1B]">
              <Search className="h-4 w-4 text-[#A8A29E] dark:text-[#6F6B67]" />
            </div>

            <p className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
              Search your workspace
            </p>

            <p className="mt-1 max-w-[220px] text-[10px] leading-4 text-[#A8A29E] dark:text-[#6F6B67]">
              Find text across all files in the current workspace.
            </p>
          </div>
        ) : groupedResults.length === 0 ? (
          <div className="flex h-full min-h-[180px] flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD8D2] bg-white dark:border-[#2C2C2C] dark:bg-[#1B1B1B]">
              <Search className="h-4 w-4 text-[#A8A29E] dark:text-[#6F6B67]" />
            </div>

            <p className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
              No matches found
            </p>

            <p className="mt-1 max-w-[240px] truncate text-[10px] text-[#A8A29E] dark:text-[#6F6B67]">
              for &ldquo;{query.trim()}&rdquo;
            </p>
          </div>
        ) : (
          groupedResults.map((group) => (
            <div
              key={group.fileId}
              className="mb-1 overflow-hidden"
            >
              {/* File group */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-y border-transparent bg-[#F7F7F5]/95 px-3 py-1.5 backdrop-blur-sm dark:bg-[#151515]/95">
                <div className="flex min-w-0 items-center gap-1.5">
                  <FileIcon
                    filename={group.fileName}
                    type="file"
                  />

                  <span
                    title={group.filePath}
                    className="min-w-0 truncate text-[11px] font-semibold text-[#44403C] dark:text-[#D6D3D1]"
                  >
                    {group.filePath}
                  </span>
                </div>

                <span className="ml-2 shrink-0 rounded-full bg-[#E7E5E4] px-1.5 py-0.5 font-mono text-[9px] font-medium tabular-nums text-[#78716C] dark:bg-[#242424] dark:text-[#8F8B86]">
                  {group.matches.length}
                </span>
              </div>

              {/* Matches */}
              <div className="px-1">
                {group.matches.map((match) => (
                  <button
                    key={`${match.file.id}-${match.lineNumber}-${match.matchStart}`}
                    type="button"
                    onClick={() =>
                      openFile(
                        match.file.id,
                        match.lineNumber,
                        match.matchStart + 1,
                      )
                    }
                    title={`Go to line ${match.lineNumber}`}
                    className="group flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-[#ECE9E6] dark:hover:bg-[#202020]"
                  >
                    <span className="w-7 shrink-0 text-right font-mono text-[10px] tabular-nums text-[#A8A29E] group-hover:text-[#78716C] dark:text-[#5F5B57] dark:group-hover:text-[#8F8B86]">
                      {match.lineNumber}
                    </span>

                    <span className="min-w-0 flex-1 overflow-hidden font-mono text-[10.5px] leading-5 text-[#57534E] dark:text-[#A8A29E]">
                      <HighlightedLine
                        text={match.lineText}
                        start={match.matchStart}
                        end={match.matchEnd}
                        caseSensitive={caseSensitive}
                      />
                    </span>
                  </button>
                ))}
              </div>

              {group.matches.length === 25 && (
                <div className="px-10 pb-1 pt-0.5 text-[9px] text-[#A8A29E] dark:text-[#5F5B57]">
                  Showing first 25 matches in this file
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
