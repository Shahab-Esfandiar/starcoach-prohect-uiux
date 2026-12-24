"use client";

import { useMemo, useRef, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { formatPersianDate, formatPersianNumber, formatPersianRating } from "@/lib/format";
import { computeRatingSummary } from "@/lib/repository";
import { validateCommentInput } from "@/lib/validation";
import type { Listing, MemberSession } from "@/lib/types";

interface CommentsSectionProps {
  listing: Listing;
}

export function CommentsSection({ listing }: CommentsSectionProps) {
  const { comments, session, openAuthModal, addComment, deleteComment } = useStore();
  const [body, setBody] = useState("");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const listingComments = useMemo(
    () =>
      comments
        .filter((c) => c.listingId === listing.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [comments, listing.id]
  );

  const ratingSummary = useMemo(
    () => computeRatingSummary(comments, listing.id),
    [comments, listing.id]
  );

  function submitWithSession(activeSession: MemberSession) {
    if (submittingRef.current) return;
    const validationError = validateCommentInput(body, rating);
    if (validationError) {
      setError(validationError);
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    addComment({
      id: `cm-${Date.now()}`,
      listingId: listing.id,
      authorId: activeSession.id,
      authorName: activeSession.name,
      body: body.trim(),
      rating,
      createdAt: new Date().toISOString(),
    });
    setBody("");
    setRating(undefined);
    window.setTimeout(() => {
      submittingRef.current = false;
      setSubmitting(false);
    }, 150);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) {
      openAuthModal((loggedIn) => {
        if (body.trim().length >= 3) {
          submitWithSession(loggedIn);
        }
      });
      return;
    }
    submitWithSession(session);
  }

  return (
    <section id="comments" className="rounded-2xl bg-surface border border-border p-5 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div className="flex items-baseline gap-2">
          <h2 className="text-lg font-semibold text-ink">دیدگاه‌ها و پرسش‌ها</h2>
          <span className="text-xs text-ink-muted tabular-nums">
            ({formatPersianNumber(listingComments.length)})
          </span>
        </div>

        {ratingSummary !== null && (
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink tabular-nums">
            <Star className="w-4 h-4 fill-star text-star" aria-hidden="true" />
            <span>{formatPersianRating(ratingSummary.avg)}</span>
            <span className="text-xs font-normal text-ink-muted">
              از {formatPersianNumber(ratingSummary.count)} امتیاز
            </span>
          </div>
        )}
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">ثبت دیدگاه جدید</span>
          <div className="flex items-center gap-1" role="group" aria-label="انتخاب امتیاز از ۱ تا ۵ ستاره">
            <span className="text-xs text-ink-muted me-1">امتیاز (اختیاری):</span>
            {[1, 2, 3, 4, 5].map((value) => {
              const starVal = value as 1 | 2 | 3 | 4 | 5;
              const active = rating !== undefined && starVal <= rating;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(rating === starVal ? undefined : starVal)}
                  aria-label={`${formatPersianNumber(value)} ستاره`}
                  aria-pressed={rating === starVal}
                  className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-stone transition-colors"
                >
                  <Star
                    className={`w-4 h-4 ${
                      active ? "fill-star text-star" : "text-ink-muted"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="comment-body" className="block text-xs font-medium text-ink-muted mb-1.5">
            متن دیدگاه
          </label>
          <textarea
            id="comment-body"
            rows={3}
            maxLength={500}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              session
                ? "سوال یا نظر خود درباره این آگهی را بنویسید…"
                : "برای ثبت دیدگاه وارد حساب کاربری شوید…"
            }
            className="w-full rounded-xl bg-canvas border border-border p-3 text-sm text-ink placeholder:text-ink-muted focus:bg-surface focus:border-primary focus:outline-none resize-y"
          />
          <div className="mt-1 flex items-center justify-between gap-2 text-xs">
            {error ? (
              <span role="alert" className="text-danger font-medium">
                {error}
              </span>
            ) : (
              <span className="text-ink-muted">حداقل ۳ و حداکثر ۵۰۰ کاراکتر</span>
            )}
            <span className="text-ink-muted tabular-nums">
              {formatPersianNumber(body.length)} / ۵۰۰
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {session ? "ثبت دیدگاه" : "ورود و ثبت دیدگاه"}
        </button>
      </form>

      {/* Comment list */}
      <div className="space-y-3 pt-2">
        {listingComments.length === 0 ? (
          <p className="text-sm text-ink-muted py-4 text-center">اولین دیدگاه را ثبت کنید</p>
        ) : (
          listingComments.map((comment) => {
            const isSeller = comment.authorId === listing.ownerId;
            const isOwn = session?.id === comment.authorId;

            return (
              <article
                key={comment.id}
                className="rounded-xl bg-canvas/80 p-4 space-y-2 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="text-sm font-semibold text-ink truncate">
                      {comment.authorName}
                    </span>
                    {isSeller && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-secondary-tint text-secondary">
                        فروشنده
                      </span>
                    )}
                    {typeof comment.rating === "number" && (
                      <span
                        className="inline-flex items-center gap-0.5 text-xs font-medium text-star tabular-nums"
                        aria-label={`امتیاز ${formatPersianNumber(comment.rating)} از ۵`}
                      >
                        <Star className="w-3.5 h-3.5 fill-star text-star" aria-hidden="true" />
                        {formatPersianNumber(comment.rating)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <time className="text-xs text-ink-muted">
                      {formatPersianDate(comment.createdAt)}
                    </time>
                    {isOwn && (
                      confirmDeleteId === comment.id ? (
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              deleteComment(comment.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded-md bg-danger text-white font-medium"
                          >
                            تایید حذف
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-md border border-border bg-surface text-ink"
                          >
                            لغو
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(comment.id)}
                          aria-label="حذف دیدگاه"
                          className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-danger/10"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )
                    )}
                  </div>
                </div>
                <p className="text-sm leading-6 text-ink-body break-words whitespace-pre-line">
                  {comment.body}
                </p>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
