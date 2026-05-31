import * as React from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/shared/Panel";

type SelectedFilePanelProps = {
  filePath?: string;
  inputRef: React.RefObject<HTMLInputElement>;
  onPick: () => void;
  onFallbackFile: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export function SelectedFilePanel({ filePath, inputRef, onPick, onFallbackFile }: SelectedFilePanelProps) {
  return (
    <Panel className="md:col-span-2">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-medium text-text-primary">Selected file</div>
          <div className="mt-1 break-all text-xs text-text-secondary">{filePath || "No file selected yet"}</div>
        </div>
        <Button type="button" variant="secondary" onClick={onPick}>
          <Upload className="h-4 w-4" />
          Upload / Select File
        </Button>
      </div>
      <input ref={inputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.rtf,.odt,.txt,.png,.jpg,.jpeg" onChange={onFallbackFile} />
    </Panel>
  );
}
