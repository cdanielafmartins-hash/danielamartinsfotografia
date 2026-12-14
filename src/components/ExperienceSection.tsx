import { useState } from 'react';
import { Briefcase, Camera, ChevronDown, ChevronUp, HeartPulse } from 'lucide-react';
import {
  experiencesData,
  experienceSectionTitle,
  otherExperiencesData,
  ExperienceItem
} from '../data/cvData';
import { Reveal } from './Reveal';

type FilterCategory = 'todas' | 'fotografia' | 'direcao' | 'farmacia';

const filterOptions: { id: FilterCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'fotografia', label: 'Fotografia' },
  { id: 'direcao', label: 'Direção & Arquivo' },
  { id: 'farmacia', label: 'Farmácia' }
];

function getCategoryIcon(category: ExperienceItem['category']) {
  if (category === 'fotografia') return Camera;
  if (category === 'direcao') return Briefcase;
  return HeartPulse;
}

export function ExperienceSection() {
  const [filter, setFilter] = useState<FilterCategory>('todas');
  const [showOthers, setShowOthers] = useState(false);

  const filtered = experiencesData.filter(
    (item) => filter === 'todas' || item.category === filter
  );

  return (
    <section
      id="experiencia"
      className="py-16 sm:py-24 bg-[#F8E8EE]/55 border-t border-[#EBD4DC]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#8A620C] mb-2">
                02. Experiência Profissional
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#2A111A] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {experienceSectionTitle}
              </h2>
            </div>

            {/* Interactive filter controls */}
            <div
              role="group"
              aria-label="Filtrar experiência por área"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#EBD4DC] rounded-xl self-start md:self-auto"
            >
              {filterOptions.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] ${
                      active
                        ? 'bg-[#A82853] text-white'
                        : 'text-[#583846] hover:text-[#2A111A] hover:bg-[#F8E8EE]/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-5">
            {filtered.map((exp) => {
              const Icon = getCategoryIcon(exp.category);
              const isPhotoHighlight = exp.category === 'fotografia';

              return (
                <article
                  key={exp.id}
                  className={`rounded-2xl border p-6 sm:p-8 transition-colors duration-150 ${
                    isPhotoHighlight
                      ? 'bg-gradient-to-br from-white via-white to-[#FDF1F5] border-[#e9b647]/60'
                      : 'bg-white border-[#EBD4DC] hover:border-[#e9b647]/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          isPhotoHighlight
                            ? 'bg-[#A82853] text-white'
                            : 'bg-[#F8E8EE] text-[#A82853]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#8A620C] mb-1">
                          <span>{exp.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.organization}</span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.location}</span>
                        </div>
                        <h3 className="font-display text-2xl sm:text-[1.65rem] font-semibold text-[#2A111A] leading-snug">
                          {exp.role}
                        </h3>
                      </div>
                    </div>

                    <div className="font-mono-tabular text-xs sm:text-sm font-medium text-[#871C40] sm:text-right shrink-0">
                      {exp.period}
                    </div>
                  </div>

                  {exp.highlights.length > 0 && (
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 pt-4 border-t border-[#EBD4DC]/80 text-sm sm:text-[0.95rem] text-[#4E2E3B]">
                      {exp.highlights.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5 leading-relaxed">
                          <span
                            aria-hidden="true"
                            className="text-[#e9b647] font-bold mt-0.5 select-none"
                          >
                            —
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>

          {/* Earlier contexts toggle */}
          <div className="mt-8 pt-6 border-t border-[#EBD4DC]">
            <button
              type="button"
              onClick={() => setShowOthers((prev) => !prev)}
              aria-expanded={showOthers}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#871C40] hover:text-[#2A111A] transition-colors py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] rounded-md"
            >
              <span>Outros contextos profissionais anteriores (2007 – 2010)</span>
              {showOthers ? (
                <ChevronUp className="w-4 h-4 text-[#e9b647]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#e9b647]" />
              )}
            </button>

            {showOthers && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {otherExperiencesData.map((item) => (
                  <div
                    key={`${item.role}-${item.period}`}
                    className="bg-white rounded-xl border border-[#EBD4DC] p-4"
                  >
                    <p className="font-mono-tabular text-xs text-[#8A620C] mb-1">
                      {item.period}
                    </p>
                    <p className="text-sm font-semibold text-[#2A111A]">{item.role}</p>
                    <p className="text-xs text-[#65414F] mt-0.5">{item.organization}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
