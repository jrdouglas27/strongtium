import React, { useState, useMemo } from 'react';
import { BookOpen, Search, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export interface EducationTopic {
  id: string;
  question: string;
  category: string;
  summary?: string;
  content: React.ReactNode;
}

export const EDUCATION_TOPICS: EducationTopic[] = [
  {
    id: 'optimising-rest-between-sets',
    question: 'Optimising Rest Between Sets: Short Rests vs. Full Recovery for Hypertrophy',
    category: 'Hypertrophy & Programming',
    summary:
      'Why longer rest intervals (1.5–4 minutes) outperform short, incomplete rests on a set-for-set basis by preserving mechanical tension and motor-unit recruitment.',
    content: (
      <div className="space-y-3.5">
        <p>
          For decades, conventional bodybuilding wisdom claimed that short rest intervals (30–60
          seconds) maximise hypertrophy by keeping muscles partially fatigued, trapping
          metabolites, and spiking acute growth hormone. Modern resistance-training research has
          largely overturned this view:{' '}
          <strong className="text-white">
            longer rest periods generally produce equal or superior muscle growth
          </strong>
          , primarily because <strong className="text-[#8fb89e]">mechanical tension</strong>—not
          metabolic burn—is the dominant driver of hypertrophy.
        </p>

        <p>
          Muscle fibres grow when high-threshold motor units are recruited and contract forcefully
          against high tension. During a hard set taken close to failure, two forms of fatigue
          accumulate: <strong className="text-white">local peripheral fatigue</strong> (inorganic
          phosphate, hydrogen ions, and phosphocreatine depletion) and{' '}
          <strong className="text-white">transient central nervous system (CNS) fatigue</strong>,
          which temporarily reduces neural drive.
        </p>

        <div className="space-y-2">
          <p>
            When you rest only 45–60 seconds, phosphocreatine is only partially replenished and CNS
            fatigue remains elevated. Starting the next set unrecovered has two drawbacks:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[#cbd5e1]">
            <li>
              <strong className="text-white">Reduced effective volume:</strong> Reps drop sharply on
              subsequent sets (e.g., <code className="text-[#8bb4cb]">12 → 7 → 5</code> instead of{' '}
              <code className="text-[#8fb89e]">12 → 11 → 10</code>), cutting the total number of
              high-tension stimulating reps.
            </li>
            <li>
              <strong className="text-white">Blunted motor-unit recruitment:</strong> Lingering
              central and metabolite-induced afferent fatigue can inhibit full recruitment of the
              largest, most growth-prone fast-twitch fibres, even though the set feels intensely
              painful.
            </li>
          </ul>
        </div>

        <p>
          By contrast, resting long enough for near-complete recovery restores neural drive and
          ATP-PCr capacity, allowing every working set to sustain high force output and accumulate
          more quality reps near true mechanical failure.
        </p>

        <div className="bg-[#223541] border border-[#3f5d70] rounded-xl p-3.5 space-y-1.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#8bb4cb]">
            Practical Guidelines
          </h4>
          <ul className="list-disc pl-5 space-y-1 text-xs text-[#e2e8f0]">
            <li>
              <strong className="text-white">Compound movements</strong> (squats, presses, rows,
              RDLs): Rest <strong className="text-[#8fb89e]">2.5 to 4 minutes</strong> so
              cardiovascular and systemic fatigue do not limit target-muscle tension.
            </li>
            <li>
              <strong className="text-white">Isolation and smaller-muscle movements</strong> (curls,
              lateral raises, calf raises): Rest{' '}
              <strong className="text-[#8fb89e]">1.5 to 2.5 minutes</strong>, since local and
              central fatigue dissipate faster.
            </li>
            <li>
              <strong className="text-white">Time-crunched sessions:</strong> Shorter rests (60–90
              seconds) can still build similar muscle if you perform an extra set to make up for the
              lost stimulating reps—making rest length ultimately an efficiency trade-off per set,
              where fuller recovery maximises hypertrophy per set.
            </li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 'optimal-movement-frequency',
    question: 'Optimal Movement Frequency: How Often Should You Repeat an Exercise?',
    category: 'Hypertrophy & Programming',
    summary:
      'Why training a movement or muscle pattern 2–3 times per week hits the sweet spot between neural skill acquisition, recovery kinetics, and per-session fatigue limits.',
    content: (
      <div className="space-y-3.5">
        <p>
          When weekly set volume is low, training a movement once per week produces similar muscle
          growth to splitting those sets across multiple days. However, once total weekly volume
          rises to moderate or high levels,{' '}
          <strong className="text-white">
            repeating a movement pattern <span className="text-[#8fb89e]">2 to 3 times per week</span>{' '}
            consistently outperforms once-weekly marathon sessions
          </strong>{' '}
          by keeping per-set quality high and accelerating neurological skill.
        </p>

        <p>
          In a single workout, hypertrophy stimulus plateaus after roughly{' '}
          <strong className="text-white">6 to 8 hard sets</strong> for the same muscle group. Beyond
          that ceiling, local fatigue and central nervous system (CNS) fatigue accumulate faster
          than additional growth signalling—turning extra sets into disproportionately fatiguing
          &ldquo;junk volume&rdquo; that degrades force output and delays recovery.
        </p>

        <div className="space-y-2">
          <p>
            Distributing those sets across multiple weekly exposures unlocks two key advantages:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[#cbd5e1]">
            <li>
              <strong className="text-white">Recovery &amp; protein-synthesis timing:</strong> In
              trained lifters, myofibrillar muscle protein synthesis peaks within 24 hours and
              returns near baseline within{' '}
              <strong className="text-[#8fb89e]">36 to 48 hours</strong> when session volume is
              moderate. Waiting a full seven days leaves several days of untapped growth potential
              once local fatigue has cleared.
            </li>
            <li>
              <strong className="text-white">Motor learning &amp; coordination:</strong> Every lift
              is a motor skill. Repeating the exact movement more frequently sharpens inter- and
              intra-muscular coordination, groove consistency, and confidence under load—driving
              faster progressive overload than sporadic weekly practice.
            </li>
          </ul>
        </div>

        <p>
          The upper limit on frequency is dictated not just by muscle recovery, but by{' '}
          <strong className="text-white">connective tissue and joint stress</strong>. Hammering the
          exact same heavy compound lift every 48 hours can outpace tendon recovery even when the
          muscle feels ready.
        </p>

        <div className="bg-[#223541] border border-[#3f5d70] rounded-xl p-3.5 space-y-1.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#8bb4cb]">
            Practical Guidelines
          </h4>
          <ul className="list-disc pl-5 space-y-1 text-xs text-[#e2e8f0]">
            <li>
              <strong className="text-white">Hypertrophy sweet spot:</strong> Train each major
              movement pattern <strong className="text-[#8fb89e]">2 to 3 times per week</strong>{' '}
              with <strong className="text-white">3–6 hard sets per session</strong>, leaving{' '}
              <code className="text-[#8bb4cb]">48–72 hours</code> between exposures.
            </li>
            <li>
              <strong className="text-white">Mastering a specific lift:</strong> Repeat the{' '}
              <em>exact</em> exercise <strong className="text-[#8fb89e]">2–3× weekly</strong> when
              building skill or strength on a priority movement, keeping 1–2 reps in reserve so
              systemic and joint fatigue remain manageable.
            </li>
            <li>
              <strong className="text-white">Managing joint wear (A/B variations):</strong> For
              heavy axial or joint-taxing lifts, train the muscle pattern twice weekly using two
              complementary variations (e.g., barbell bench on Session A, incline dumbbell press on
              Session B) to sustain high mechanical tension while rotating joint stress.
            </li>
          </ul>
        </div>
      </div>
    ),
  },
];

export const EducationView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(
    EDUCATION_TOPICS[0]?.id || null
  );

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
