import {
  ReactNode,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  UploadCloud,
  X,
} from "lucide-react";
import MarkdownEditor from "@/components/posts/MarkdownEditor";
import TagInput, { MAX_TAGS } from "@/components/posts/TagInput";
import { PostVisibility, VISIBILITY_LABELS, getPostImageUrl } from "@/lib/posts";
import { cn } from "@/lib/utils";

const MAX_IMAGES = 2;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;


const Card = ({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) => (
  <section className="border-t border-[var(--g-hair)] pt-6">
    {title && <h2 className="mb-3 dash-h2">{title}</h2>}
    {children}
  </section>
);

export interface PostComposerInitial {
  title?: string;
  content?: string;
  tags?: string[];
  images?: string[];
  visibility?: PostVisibility;
}

export interface PostComposerHandle {
  getFormData: () => FormData | null;
}

interface PostComposerProps {
  mode: "create" | "edit";
  initial?: PostComposerInitial;
  audienceOptions: PostVisibility[];
  sidebar?: ReactNode;
  enableSpecialMentions?: boolean;
}

const PostComposer = forwardRef<PostComposerHandle, PostComposerProps>(
  ({ mode, initial, audienceOptions, sidebar, enableSpecialMentions = false }, ref) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const resolverRef = useRef<(text: string) => string>((t) => t);

    const [title, setTitle] = useState(initial?.title ?? "");
    const [content, setContent] = useState(initial?.content ?? "");
    const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
    const [existingImages, setExistingImages] = useState<string[]>(
      initial?.images ?? []
    );
    const [files, setFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [dragging, setDragging] = useState(false);
    const [visibility, setVisibility] = useState<PostVisibility>(
      initial?.visibility ?? "everyone"
    );
    const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

    useEffect(() => {
      const urls = files.map((file) => URL.createObjectURL(file));
      setPreviews(urls);
      return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [files]);

    const totalImages = existingImages.length + files.length;
    const attachmentUrls = [...existingImages.map(getPostImageUrl), ...previews];

    const addFiles = (incoming: FileList | null) => {
      if (!incoming?.length) return;

      const accepted: File[] = [];
      for (const file of Array.from(incoming)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} isn't an image`);
          continue;
        }
        if (file.size > MAX_IMAGE_BYTES) {
          toast.error(`${file.name} is larger than 5MB`);
          continue;
        }
        if (totalImages + accepted.length >= MAX_IMAGES) {
          toast.error(`You can attach up to ${MAX_IMAGES} images`);
          break;
        }
        accepted.push(file);
      }

      if (accepted.length) setFiles((prev) => [...prev, ...accepted]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const removeExisting = (index: number) => {
      setExistingImages((prev) => prev.filter((_, i) => i !== index));
    };

    const removeFile = (index: number) => {
      setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    useImperativeHandle(ref, () => ({
      getFormData: () => {
        const nextErrors: typeof errors = {};
        if (!title.trim()) nextErrors.title = "A headline is required.";
        if (!content.trim()) nextErrors.content = "Write something before publishing.";
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length) {
          toast.error("Fill in the highlighted fields");
          return null;
        }

        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("content", resolverRef.current(content));
        formData.append("tags", JSON.stringify(tags));
        formData.append("visibility", visibility);
        files.forEach((file) => formData.append("images", file));
        if (mode === "edit") {
          formData.append("existing_images", JSON.stringify(existingImages));
        }
        return formData;
      },
    }));

    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,760px)_300px] lg:gap-10">
        <div className="space-y-6">
          <Card title="Post Headline">
            <input
              type="text"
              value={title}
              maxLength={120}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="Give your post a compelling title…"
              className={cn(
                "h-11 w-full rounded-xl bg-[var(--g-field)] px-3.5 text-[15px] font-semibold text-foreground transition-[background-color,box-shadow] placeholder:font-normal placeholder:text-[var(--g-placeholder)] hover:bg-[var(--g-tonal-hover)] focus:bg-card focus:outline-none focus:shadow-[0_0_0_1px_var(--g-ink),0_0_0_4px_rgba(20,20,20,0.08)]",
                errors.title && "shadow-[0_0_0_1px_hsl(var(--destructive))]"
              )}
            />
            {errors.title && (
              <p
                id="title-error"
                className="field-hint flex items-center gap-1.5 text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errors.title}
              </p>
            )}

            <div
              className={cn(
                "mt-4 rounded-xl",
                errors.content && "ring-2 ring-destructive/40"
              )}
            >
              <MarkdownEditor
                value={content}
                attachments={attachmentUrls}
                onResolverReady={(fn) => { resolverRef.current = fn; }}
                enableSpecialMentions={enableSpecialMentions}
                onChange={(next) => {
                  setContent(next);
                  if (errors.content)
                    setErrors((prev) => ({ ...prev, content: undefined }));
                }}
              />
            </div>
            {enableSpecialMentions && <p className="field-hint">@All, @Alumni, and @Student will send an email to all users in the selected group.</p>}
            {errors.content && (
              <p className="field-hint flex items-center gap-1.5 text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errors.content}
              </p>
            )}
          </Card>

          <Card title="Media">
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                addFiles(event.dataTransfer.files);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-[18px] border border-dashed px-6 py-6 text-center transition-colors ${
                dragging
                  ? "border-[var(--g-ink)] bg-[var(--g-field)]"
                  : "border-[var(--g-line-strong)] bg-[var(--g-soft)] hover:border-[var(--g-line-strong)]"
              } ${totalImages >= MAX_IMAGES ? "pointer-events-none opacity-50" : ""}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                multiple
                className="hidden"
                onChange={(event) => addFiles(event.target.files)}
              />
              <span className="mb-2 text-muted-foreground">
                <UploadCloud className="h-6 w-6" />
              </span>
              <span className="text-[13.5px] font-semibold text-foreground">
                Click to upload or drag and drop
              </span>
              <span className="field-hint !mt-1">
                PNG, JPG, GIF or WEBP — up to 5MB, {MAX_IMAGES} images max
              </span>
            </label>

            {totalImages > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {attachmentUrls.map((url, index) => {
                  const isExisting = index < existingImages.length;
                  return (
                    <figure key={url} className="relative">
                      <img
                        src={url}
                        alt={`Attachment ${index + 1}`}
                        className="h-36 w-full rounded-xl border border-border object-cover"
                      />

                      <span className="absolute left-2 top-2 rounded-full bg-surface-inverse/80 px-2 py-0.5 text-label-sm text-surface-inverse-foreground">
                        Image {index + 1}
                      </span>

                      <button
                        type="button"
                        aria-label={`Remove image ${index + 1}`}
                        onClick={() =>
                          isExisting
                            ? removeExisting(index)
                            : removeFile(index - existingImages.length)
                        }
                        className="absolute right-2 top-2 rounded-full bg-surface-inverse/80 p-1.5 text-surface-inverse-foreground transition-colors hover:bg-surface-inverse"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </figure>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Audience">
            <p className="mb-3 text-[13px] text-muted-foreground">
              Choose who can see this post in the feed.
            </p>
            <div role="radiogroup" aria-label="Audience" className="segmented w-full">
              {audienceOptions.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={visibility === value}
                  onClick={() => setVisibility(value)}
                  className="flex-1"
                >
                  {VISIBILITY_LABELS[value]}
                </button>
              ))}
            </div>
          </Card>

          <Card title="Tags">
            <p className="mb-3 text-[13px] text-muted-foreground">
              Relevant tags help your post reach the right audience and surface
              it in related discussions across the network. Add up to {MAX_TAGS}.
            </p>
            <TagInput value={tags} onChange={setTags} />
          </Card>

          {sidebar}
        </div>
      </div>
    );
  }
);

PostComposer.displayName = "PostComposer";

export default PostComposer;
