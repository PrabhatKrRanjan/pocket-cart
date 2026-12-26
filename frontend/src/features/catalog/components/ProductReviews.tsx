import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircleIcon, ThumbsUpIcon } from '@phosphor-icons/react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { RenderForm } from '@/components/form/RenderForm';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { RatingStars } from '@/components/ui/RatingStars';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { reviewForm } from '@/config/forms/review.form';
import { ROUTES } from '@/config/routes';
import { MESSAGES } from '@/constants/messages';
import { notify } from '@/features/notifications/notificationsSlice';
import { cssVars } from '@/utils/cssVars';
import { formatShortDate } from '@/utils/format';
import {
  useCreateReviewMutation,
  useGetProductReviewsQuery,
  useToggleReviewHelpfulMutation,
} from '../catalogApi';

export interface ProductReviewsProps {
  readonly productId: string;
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const [starFilter, setStarFilter] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState('newest');
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useGetProductReviewsQuery({ productId, rating: starFilter, sort });
  const [createReview, { isLoading: isPosting }] = useCreateReviewMutation();
  const [toggleHelpful] = useToggleReviewHelpfulMutation();

  const reviews = data?.data.items ?? [];
  const dist = data?.data.distribution;

  const openWriteModal = () => {
    if (!token) {
      dispatch(notify('info', 'Sign in to post a product review.'));
      navigate(ROUTES.login);
      return;
    }
    setModalOpen(true);
  };

  return (
    <section id="reviews" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">Ratings & Reviews</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Real feedback with verified-purchase indicators.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openWriteModal}>
          Write a review
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="space-y-5 p-5">
          <div className="flex items-end gap-3">
            <span className="font-mono text-4xl font-extrabold text-ink tabular-nums">
              {dist ? dist.average.toFixed(1) : '0.0'}
            </span>
            <div className="pb-1">
              <RatingStars rating={dist?.average ?? 0} size="md" />
              <p className="mt-0.5 text-xs text-ink-secondary">
                Based on {dist?.total ?? 0} review(s)
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {(dist?.buckets ?? []).map((b) => (
              <button
                key={b.star}
                type="button"
                onClick={() => setStarFilter((prev) => (prev === b.star ? undefined : b.star))}
                className="flex w-full cursor-pointer items-center gap-2.5 text-xs transition-opacity hover:opacity-80"
              >
                <span className="w-8 font-mono font-semibold text-ink">{b.star} ★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    style={cssVars({ '--bar-w': `${b.percent}%` })}
                    className={`h-full w-[var(--bar-w)] rounded-full transition-all ${
                      starFilter === b.star ? 'bg-brand-600' : 'bg-amber-500'
                    }`}
                  />
                </div>
                <span className="w-8 text-right font-mono text-ink-muted">{b.count}</span>
              </button>
            ))}
          </div>

          {starFilter && (
            <button
              type="button"
              onClick={() => setStarFilter(undefined)}
              className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
            >
              Show all star ratings
            </button>
          )}
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-ink-secondary">
              {starFilter ? `Showing ${starFilter}-star reviews` : `All reviews (${reviews.length})`}
            </p>
            <div className="w-40">
              <Select
                id="reviews-sort"
                label="Sort reviews"
                srOnlyLabel
                compact
                value={sort}
                onChange={(ev) => setSort(ev.target.value)}
                options={[
                  { value: 'newest', label: 'Most recent' },
                  { value: 'helpful', label: 'Most helpful' },
                  { value: 'rating_desc', label: 'Highest rating' },
                  { value: 'rating_asc', label: 'Lowest rating' },
                ]}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <EmptyState
              title={MESSAGES.empty.reviews}
              description="Share sizing, quality, or delivery tips with fellow shoppers."
              action={
                <Button variant="outline" size="sm" onClick={openWriteModal}>
                  Be the first to review
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <Card key={review.id} className="space-y-2.5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <RatingStars rating={review.rating} />
                      <h3 className="text-sm font-bold text-ink">{review.title}</h3>
                    </div>
                    <span className="font-mono text-xs text-ink-muted">
                      {formatShortDate(review.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-secondary">{review.comment}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink">{review.reviewerName}</span>
                      {review.verifiedPurchase && (
                        <Badge tone="success">
                          <CheckCircleIcon className="h-3 w-3" weight="fill" />
                          Verified Buyer
                        </Badge>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!token) {
                          navigate(ROUTES.login);
                          return;
                        }
                        void toggleHelpful({ reviewId: review.id, productId });
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors ${
                        review.isHelpfulByMe
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                      }`}
                    >
                      <ThumbsUpIcon
                        className="h-3.5 w-3.5"
                        weight={review.isHelpfulByMe ? 'fill' : 'regular'}
                      />
                      Helpful ({review.helpfulCount})
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Write a product review"
        description="Your rating updates the product score immediately."
      >
        <RenderForm
          config={reviewForm}
          isSubmitting={isPosting}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            const res = await createReview({ productId, ...values });
            if ('data' in res) setModalOpen(false);
          }}
        />
      </Modal>
    </section>
  );
}
