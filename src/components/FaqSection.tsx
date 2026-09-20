import React, { useState } from 'react';
import { ChevronDown, Plus, Minus, HelpCircle, MessageSquare } from 'lucide-react';
import { FAQ_ITEMS } from '../data/mockData';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string>('faq-1');

  const toggleFaq = (id: string) => {
    setOpenId(openId === id ? '' : id);
  };

  return (
    <section id="faq" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-sm">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <span className="inline-block rounded-full bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
            Clear Protocol Answers
          </span>
          <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-neutral-400">
            Everything you need to know about donor verification, emergency hospital dispatch, and medical privacy.
          </p>
        </div>

        {/* Accordion List inspired by Reference Image */}
        <div className="mt-12 space-y-3.5">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900/50 backdrop-blur-sm transition overflow-hidden"
              >
                <button
                  onClick={() => toggleFaq(item.id)}
                  className="w-full flex items-center justify-between p-5 text-left transition hover:bg-neutral-900/80"
                >
                  <span className="text-sm sm:text-base font-semibold text-neutral-100 pr-4">
                    {item.question}
                  </span>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-800 text-neutral-300 border border-neutral-700">
                    {isOpen ? <Minus className="h-4 w-4 text-rose-400" /> : <Plus className="h-4 w-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-neutral-300 leading-relaxed border-t border-neutral-800/50">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Callout Banner - exact visual match to reference image bottom card */}
        <div className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-950 border border-rose-800/50 text-rose-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Still have questions?</h4>
              <p className="text-xs text-neutral-400">Our 24/7 Clinical Coordination Desk is standing by to support hospital teams.</p>
            </div>
          </div>

          <a
            href="tel:+15559114362"
            className="shrink-0 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition"
          >
            Get in Touch
          </a>
        </div>
      </div>
    </section>
  );
};
