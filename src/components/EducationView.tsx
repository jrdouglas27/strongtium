import React, { useState, useMemo } from 'react';
import { BookOpen, Search, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export interface EducationTopic {
  id: string;
  question: string;
  category: string;
  summary?: string;
  content: React.ReactNode;
}

// Intentionally empty initially — add recurring questions & explanations here
export const EDUCATION_TOPICS: EducationTopic[] = [];

export const EducationView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    EDUCATION_TOPICS.forEach((t) => {
      if (t.category.trim()) set.add(t.category.trim());
    });
    return Array.from(set).sort();
  }, []);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EDUCATION_TOPICS.filter((topic) => {
      const matchesCategory =
        selectedCategory === 'all' || topic.category === selectedCategory;
      const matchesQuery =
        !q ||
        topic.question.toLowerCase().includes(q) ||
        topic.category.toLowerCase().includes(q) ||
        (topic.summary && topic.summary.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-6 pb-20">
      {/* Header & Search Framework */}
      <div className="bg-[#3d5a6c] border border-[#4e7085] rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-[#8bb4cb]" />
              <span>Education &amp; Training Q&amp;A</span>
            </h2>
            <p className="text-xs text-[#cbd5e1] font-medium mt-0.5">
              Personal reference library for recurring training, physiology, and progression questions.
            </p>
          </div>

          {EDUCATION_TOPICS.length > 0 && (
            <span className="text-xs font-mono font-bold bg-[#2d4554] text-[#8bb4cb] border border-[#3f5d70] px-3 py-1.5 rounded-xl self-start sm:self-auto">
              {EDUCATION_TOPICS.length} {EDUCATION_TOPICS.length === 1 ? 'topic' : 'topics'}
            </span>
          )}
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94a3b8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions and topics..."
              disabled={EDUCATION_TOPICS.length === 0}
              className="w-full bg-[#2d4554] border border-[#3f5d70] rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-[#94a3b8] focus:outline-none focus:border-[#8bb4cb] disabled:opacity-50"
            />
          </div>

          {categories.length > 0 && (
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#8bb4cb] text-[#0e2938] border-[#749fb7]'
                    : 'bg-[#2d4554] text-[#cbd5e1] hover:text-white border-[#3f5d70]'
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#8bb4cb] text-[#0e2938] border-[#749fb7]'
                      : 'bg-[#2d4554] text-[#cbd5e1] hover:text-white border-[#3f5d70]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Topics List or Blank Framework State */}
      {EDUCATION_TOPICS.length === 0 ? (
        <div className="bg-[#3d5a6c] border border-[#4e7085] rounded-2xl p-12 text-center space-y-2.5 shadow-sm">
          <div className="w-11 h-11 rounded-2xl bg-[#2d4554] border border-[#3f5d70] flex items-center justify-center mx-auto text-[#8bb4cb]">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-extrabold text-white">No Topics Added Yet</h3>
          <p className="text-xs text-[#cbd5e1] max-w-md mx-auto font-medium">
            This section is ready to hold answers and breakdowns for questions you revisit often.
          </p>
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="bg-[#3d5a6c] border border-[#4e7085] rounded-2xl p-8 text-center text-xs text-[#cbd5e1]">
          No topics match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTopics.map((topic) => {
            const isExpanded = expandedId === topic.id;
            return (
              <div
                key={topic.id}
                className="bg-[#3d5a6c] border border-[#4e7085] rounded-2xl overflow-hidden shadow-sm transition"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : topic.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-[#344e5e] transition"
                >
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#2d4554] text-[#8bb4cb] border border-[#3f5d70]">
                      {topic.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-white">
                      {topic.question}
                    </h3>
                    {topic.summary && !isExpanded && (
                      <p className="text-xs text-[#cbd5e1] font-medium">{topic.summary}</p>
                    )}
                  </div>
                  <div className="p-1.5 rounded-lg bg-[#2d4554] border border-[#3f5d70] text-[#cbd5e1] shrink-0">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-[#4e7085] bg-[#2d4554] p-4 sm:p-6 text-xs sm:text-sm text-[#e2e8f0] leading-relaxed space-y-3">
                    {topic.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
