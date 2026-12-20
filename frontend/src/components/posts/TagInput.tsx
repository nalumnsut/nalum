import { useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

export const MAX_TAGS = 5;
const MAX_TAG_LENGTH = 24;

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

// Free-form topic labels for a post. Mirrors the server's normalisation rules
// (trim, de-duplicate case-insensitively, cap at five) so a submission never
// silently loses a tag the author can still see on screen.
const TagInput = ({
  value,
  onChange,
  placeholder = "e.g., Research, Career…",
}: TagInputProps) => {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const tag = draft.trim().replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH);
    if (!tag) return;

    if (value.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      setDraft("");
      return;
    }
    if (value.length >= MAX_TAGS) {
      toast.error(`You can add up to ${MAX_TAGS} tags`);
      return;
    }

    onChange([...value, tag]);
    setDraft("");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          maxLength={MAX_TAG_LENGTH}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              addTag();
            }
            if (event.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          placeholder={placeholder}
          className="h-11 min-w-0 flex-1 rounded-xl bg-[var(--g-field)] px-3.5 text-[14px] text-foreground transition-[background-color,box-shadow] placeholder:text-[var(--g-placeholder)] hover:bg-[var(--g-tonal-hover)] focus:bg-card focus:outline-none focus:shadow-[0_0_0_1px_var(--g-ink),0_0_0_4px_rgba(20,20,20,0.08)]"
        />
        <button
          type="button"
          onClick={addTag}
          disabled={!draft.trim()}
          aria-label="Add tag"
          className="btn-gl btn-icon shrink-0 !p-0 text-muted-foreground disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <span key={tag} className="tag">
              {tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((item) => item !== tag))}
                aria-label={`Remove ${tag}`}
                className="text-primary-subtle-foreground/70 transition-colors hover:text-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <p className="field-hint !mt-0">
        {value.length}/{MAX_TAGS} tags used
      </p>
    </div>
  );
};

export default TagInput;
