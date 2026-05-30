import * as React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { SearchResult } from "@/lib/types";

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const [query, setQuery] = React.useState(initialQuery);
  const [results, setResults] = React.useState<SearchResult[]>([]);

  React.useEffect(() => {
    const q = params.get("q") ?? "";
    setQuery(q);
    void api.searchAll(q).then(setResults);
  }, [params]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  }

  return (
    <div className="space-y-5 p-5">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Global Search</h1>
        <p className="text-sm text-text-secondary">Find applications, universities, professors, papers, documents, emails, tasks, and notes.</p>
      </div>
      <form onSubmit={submit} className="relative max-w-3xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search everything" />
      </form>
      <Card>
        <CardHeader>
          <CardTitle>{initialQuery ? `${results.length} results for “${initialQuery}”` : "Search results"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {results.length ? (
            results.map((result) => (
              <Link key={`${result.entityType}-${result.entityId}`} to={result.url} className="block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-sky-400/40 hover:bg-slate-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 truncate text-sm font-medium text-text-primary">{result.title}</div>
                  <Badge tone="cyan">{result.entityType.split("_").join(" ")}</Badge>
                </div>
                <div className="mt-1 line-clamp-2 text-xs text-text-secondary">{result.body || "No additional indexed text."}</div>
              </Link>
            ))
          ) : (
            <div className="rounded-md border border-border bg-slate-950/30 p-8 text-center text-sm text-text-secondary">
              {initialQuery ? "No indexed matches found." : "Type a query to search the local FTS index."}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
