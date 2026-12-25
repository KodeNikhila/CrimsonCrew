import React, { useMemo, useState } from 'react';
import { Plus, Quote, ShieldCheck, Star } from 'lucide-react';
import { WebsiteReview } from '../types';

interface TestimonialsSectionProps {
  reviews: WebsiteReview[];
  onAddReview: (review: WebsiteReview) => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  reviews,
  onAddReview,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState<WebsiteReview['role']>('Donor');
  const [affiliation, setAffiliation] = useState('');
  const [rating, setRating] = useState<WebsiteReview['rating']>(5);
  const [comment, setComment] = useState('');

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    onAddReview({
      id: `rev-${Date.now()}`,
      author: author.trim(),
      role,
      affiliation: affiliation.trim() || 'Community Member',
      rating,
      comment: comment.trim(),
      verified: true,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setAuthor('');
    setAffiliation('');
    setRating(5);
    setComment('');
    setFormOpen(false);
  };

  return (
    <section
      id="testimonials"
      className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950/80"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-xs font-semibold tracking-wider uppercase text-rose-400">
            Real Stories, Real Lifelines
          </p>
          <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
            Voices from the Frontlines & Living Proof
          </h2>
          <p className="mt-4 text-base text-neutral-300">
            Hear how instant donor matching bridges the gap between emergency trauma bays, grateful recipients, and everyday heroes.
          </p>

          {/* Compact Rating Summary & Leave Review CTA */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-neutral-200">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i <= Math.round(avgRating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-neutral-700'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono tabular-nums font-bold text-white">
                {avgRating.toFixed(1)} / 5.0
              </span>
              <span className="text-neutral-500">·</span>
              <span className="text-neutral-400 font-mono tabular-nums">
                {reviews.length} reviews
              </span>
            </div>

            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 hover:border-rose-500/60 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-rose-400" />
              <span>{formOpen ? 'Close Form' : 'Rate Crimson Crew'}</span>
            </button>
          </div>
        </div>

        {/* Review Submission Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-10 mx-auto max-w-2xl rounded-2xl border border-neutral-800 bg-black/70 p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-white">Share Your Review</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="text-neutral-400">
                Your Name *
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                />
              </label>
              <label className="text-neutral-400">
                Role
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as WebsiteReview['role'])}
                  className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                >
                  <option value="Donor">Donor</option>
                  <option value="Hospital Staff">Hospital Staff</option>
                  <option value="Recipient">Recipient</option>
                  <option value="Visitor">Visitor</option>
                </select>
              </label>
              <label className="text-neutral-400">
                Hospital / City (optional)
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="Where you used Crimson Crew"
                  className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                />
              </label>
              <div className="text-neutral-400">
                Your Rating
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num as WebsiteReview['rating'])}
                      className="p-0.5 cursor-pointer"
                      aria-label={`Rate ${num} star${num > 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          num <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-neutral-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono tabular-nums text-xs text-neutral-300">
                    {rating} / 5
                  </span>
                </div>
              </div>
            </div>
            <label className="block text-xs text-neutral-400">
              Your Review *
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell others how Crimson Crew helped you..."
                className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 hover:bg-rose-500 px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        )}

        {/* Reviews Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8 transition-colors hover:border-rose-800/60 hover:bg-neutral-900/70"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i <= item.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-neutral-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono tabular-nums text-[11px] text-neutral-500">
                    {item.createdAt}
                  </span>
                </div>

                <Quote className="mt-5 h-7 w-7 text-rose-500/30 group-hover:text-rose-500/50 transition" />

                <p className="mt-3 text-sm sm:text-base text-neutral-200 leading-relaxed italic">
                  "{item.comment}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-white">{item.author}</h3>
                    {item.verified && <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    <span className="text-rose-400 font-medium">{item.role}</span> · {item.affiliation}
                  </p>
                </div>

                {item.bloodGroup && (
                  <span className="text-xs font-mono font-bold text-rose-300">
                    {item.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
