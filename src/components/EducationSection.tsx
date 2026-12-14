import { useState } from 'react';
import {
  Award,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  GraduationCap,
  Layers,
  ListFilter,
  Loader2
} from 'lucide-react';
import {
  certificationsData,
  educationSectionMeta,
  timelineData,
  universityFormationsData,
  CertificationItem,
  TimelineEntry
} from '../data/cvData';
import { generateVerticalTimelinePdf } from '../utils/generateWebsitePdfs';
import { HorizontalTimeline } from './HorizontalTimeline';
import { Reveal } from './Reveal';

type CertFilter =
  | 'todas'
  | 'fotografia-digital'
  | 'comunicacao-lideranca'
  | 'pedagogia-produtividade';

type TimelineFilter =
  | 'tudo'
  | 'fotografia-digital'
  | 'academica'
  | 'experiencia'
  | 'continua';

const certFilters: { id: CertFilter; label: string }[] = [
  { id: 'todas', label: `Todas (${certificationsData.length})` },
  { id: 'fotografia-digital', label: 'Fotografia & Digital' },
  { id: 'comunicacao-lideranca', label: 'Comunicação & Liderança' },
  { id: 'pedagogia-produtividade', label: 'Pedagogia & Produtividade' }
];

const timelineFilters: { id: TimelineFilter; label: string }[] = [
  { id: 'tudo', label: 'Cronograma completo' },
  { id: 'fotografia-digital', label: 'Fotografia & Digital' },
  { id: 'academica', label: 'Universitária' },
  { id: 'experiencia', label: 'Experiência' },
  { id: 'continua', label: 'Formação Contínua' }
];

export function EducationSection() {
  const [expandedAroma, setExpandedAroma] = useState(false);
  const [activeObjectiveId, setActiveObjectiveId] = useState<string | null>(null);
  const [certFilter, setCertFilter] = useState<CertFilter>('todas');
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('tudo');
  const [timelineLayout, setTimelineLayout] = useState<'horizontal' | 'vertical'>('horizontal');
  const [downloadingTimelinePdf, setDownloadingTimelinePdf] = useState(false);
  const [timelinePdfError, setTimelinePdfError] = useState('');

  const handleDownloadTimelinePdf = async () => {
    if (downloadingTimelinePdf) return;
    setTimelinePdfError('');
    setDownloadingTimelinePdf(true);
    try {
      await generateVerticalTimelinePdf();
    } catch {
      setTimelinePdfError('Não foi possível gerar o Cronograma Vertical (PDF).');
    } finally {
      setDownloadingTimelinePdf(false);
    }
  };

  const photographyFeatured: CertificationItem[] = certificationsData.filter(
    (c) => c.category === 'fotografia-digital'
  );

  const filteredCertifications = certificationsData.filter(
    (c) => certFilter === 'todas' || c.category === certFilter
  );

  const filteredTimeline: TimelineEntry[] = timelineData.filter(
    (t) => timelineFilter === 'tudo' || t.category === timelineFilter
  );

  return (
    <section id="formacao" className="py-16 sm:py-24 border-t border-[#EBD4DC]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          {/* Section Header */}
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#8A620C] mb-2">
              03. Formação &amp; Passaporte Qualifica
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#2A111A] leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              {educationSectionMeta.sectionTitle}
            </h2>
            <p className="text-base text-[#583846] leading-relaxed">
              {educationSectionMeta.sectionDescription}
            </p>
          </div>

          {/* 1. DESTAQUE: FOTOGRAFIA, MULTIMÉDIA & NOVAS TECNOLOGIAS / IA */}
          <div className="mb-16">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-[#EBD4DC]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#A82853] text-white flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#2A111A]">
                    Fotografia, Multimédia &amp; Ecossistema Digital / IA
                  </h3>
                  <p className="text-xs text-[#8A620C]">
                    Estúdio 151 · Passaporte Qualifica (SNQ / OFP) · Ciclo 2021 – 2026
                  </p>
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-medium text-[#871C40]">
                {photographyFeatured.length} formações especializadas
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {photographyFeatured.map((cert) => {
                const isExpanded = activeObjectiveId === cert.id;
                return (
                  <article
                    key={cert.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors duration-150 ${
                      cert.featured
                        ? 'bg-gradient-to-br from-white to-[#FDF2F6] border-[#e9b647]/55'
                        : 'bg-white border-[#EBD4DC] hover:border-[#e9b647]/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#8A620C] mb-2">
                        <span className="font-mono-tabular font-medium">
                          {cert.code ? `UFCD ${cert.code}` : 'Formação Especializada'}
                        </span>
                        <span className="font-mono-tabular">{cert.date}</span>
                      </div>
                      <h4 className="text-base font-semibold text-[#2A111A] leading-snug mb-2">
                        {cert.title}
                      </h4>
                      <p className="text-xs text-[#65414F]">{cert.entity}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#EBD4DC]/80">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#583846]">
                        <span className="font-mono-tabular">
                          {cert.duration}
                          {cert.credits ? ` · ${cert.credits}` : ''}
                        </span>
                        {cert.objective && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveObjectiveId(isExpanded ? null : cert.id)
                            }
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 font-semibold text-[#A82853] hover:text-[#871C40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] rounded-sm"
                          >
                            <span>{isExpanded ? 'Fechar' : 'Objetivos'}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                      {isExpanded && cert.objective && (
                        <p className="mt-3 text-xs leading-relaxed text-[#4E2E3B] bg-[#FDF6F8] rounded-lg p-3 border border-[#EBD4DC]">
                          {cert.objective}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* 2. FORMAÇÃO UNIVERSITÁRIA & ACADÉMICA AGRUPADA */}
          <div className="mb-16 bg-[#F8E8EE]/55 rounded-2xl border border-[#EBD4DC] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[#DFC2CD]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#2A111A] text-[#e9b647] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#2A111A]">
                    Formação Universitária e Académica
                  </h3>
                  <p className="text-xs text-[#65414F]">
                    Farmácia (CESPU) · Naturopatia &amp; Aromaterapia Integrativa (EMAC) · Cursos Executivos (Universidade do Minho)
                  </p>
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-medium text-[#8A620C]">
                2007 – 2025
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {universityFormationsData.map((uni) => (
                <article
                  key={uni.id}
                  className="bg-white rounded-2xl border border-[#EBD4DC] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A620C] mb-2">
                      <span>{uni.categoryLabel}</span>
                      <span className="font-mono-tabular font-medium text-[#871C40]">
                        {uni.period}
                      </span>
                    </div>

                    <h4 className="font-display text-2xl font-semibold text-[#2A111A] leading-snug mb-1">
                      {uni.title}
                    </h4>
                    <p className="text-sm font-medium text-[#65414F] mb-3">
                      {uni.institution}
                      {uni.location ? ` · ${uni.location}` : ''}
                    </p>

                    {uni.summary && (
                      <p className="text-sm leading-relaxed text-[#4E2E3B] mb-4">
                        {uni.summary}
                      </p>
                    )}

                    {/* UMinho grouped courses */}
                    {uni.courses && uni.courses.length > 0 && (
                      <ul className="space-y-2.5 pt-3 border-t border-[#EBD4DC]">
                        {uni.courses.map((course) => (
                          <li
                            key={course.title}
                            className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-sm"
                          >
                            <span className="font-medium text-[#2A111A]">
                              · {course.title}
                            </span>
                            <span className="font-mono-tabular text-xs text-[#8A620C] shrink-0">
                              {course.period}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Aromaterapia clinical modules toggle */}
                    {uni.subModules && uni.subModules.length > 0 && (
                      <div className="pt-3 border-t border-[#EBD4DC]">
                        <button
                          type="button"
                          onClick={() => setExpandedAroma((prev) => !prev)}
                          aria-expanded={expandedAroma}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A82853] hover:text-[#871C40] transition-colors py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] rounded-sm"
                        >
                          <span>
                            {expandedAroma
                              ? 'Ocultar os 5 módulos de Aromaterapia'
                              : 'Ver os 5 módulos certificados (118h)'}
                          </span>
                          {expandedAroma ? (
                            <ChevronUp className="w-3.5 h-3.5 text-[#e9b647]" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-[#e9b647]" />
                          )}
                        </button>

                        {expandedAroma && (
                          <div className="mt-3 space-y-2.5">
                            {uni.subModules.map((mod) => (
                              <div
                                key={mod.title}
                                className="rounded-xl bg-[#FDF6F8] border border-[#EBD4DC] p-3"
                              >
                                <div className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#2A111A]">
                                  <span>{mod.title}</span>
                                  <span className="font-mono-tabular text-[#8A620C] shrink-0">
                                    {mod.duration} · {mod.date}
                                  </span>
                                </div>
                                {mod.objective && (
                                  <p className="text-xs text-[#583846] mt-1 leading-relaxed">
                                    {mod.objective}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 3. PASSAPORTE QUALIFICA — CERTIFICAÇÕES POR ÁREA */}
          <div className="mb-16">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#EBD4DC]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#F8E8EE] text-[#A82853] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#2A111A]">
                    Passaporte Qualifica — Certificações por Área
                  </h3>
                  <p className="text-xs text-[#65414F]">
                    Registo integral de competências certificadas SNQ / OFP / CCP
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A620C] mr-1">
                <ListFilter className="w-3.5 h-3.5" />
                <span>Área:</span>
              </span>
              {certFilters.map((tab) => {
                const active = certFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCertFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] ${
                      active
                        ? 'bg-[#2A111A] text-white border-[#2A111A]'
                        : 'bg-white text-[#583846] border-[#EBD4DC] hover:border-[#e9b647]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredCertifications.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-white rounded-xl border border-[#EBD4DC] p-4 flex flex-col justify-between hover:border-[#e9b647]/65 transition-colors duration-150"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8A620C] mb-1.5">
                      <span>{cert.categoryLabel}</span>
                      <span className="font-mono-tabular shrink-0">{cert.date}</span>
                    </div>
                    <h4 className="text-sm sm:text-[0.95rem] font-semibold text-[#2A111A] leading-snug">
                      {cert.title}
                    </h4>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#EBD4DC]/70 flex flex-wrap items-center justify-between gap-2 text-xs text-[#65414F]">
                    <span>
                      {cert.entity}
                      {cert.code ? ` · ${cert.code}` : ''}
                    </span>
                    <span className="font-mono-tabular font-medium text-[#871C40]">
                      {cert.duration}
                      {cert.credits ? ` · ${cert.credits}` : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. CRONOGRAMA HORIZONTAL POR ANOS (2007 – 2026) */}
          <div id="cronograma">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#A82853] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#2A111A]">
                    Cronograma por Anos (2007 – 2026)
                  </h3>
                  <p className="text-sm text-[#583846]">
                    Evolução cronológica da formação em fotografia, digital, académica e percurso profissional
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Horizontal vs Vertical view toggle */}
                <div
                  role="tablist"
                  aria-label="Disposição do cronograma"
                  className="inline-flex items-center gap-1 p-1 bg-white border border-[#EBD4DC] rounded-xl"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={timelineLayout === 'horizontal'}
                    onClick={() => setTimelineLayout('horizontal')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] ${
                      timelineLayout === 'horizontal'
                        ? 'bg-[#A82853] text-white'
                        : 'text-[#583846] hover:text-[#2A111A]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Horizontal</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={timelineLayout === 'vertical'}
                    onClick={() => setTimelineLayout('vertical')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] ${
                      timelineLayout === 'vertical'
                        ? 'bg-[#A82853] text-white'
                        : 'text-[#583846] hover:text-[#2A111A]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Vertical</span>
                  </button>
                </div>

                {/* Vertical Timeline PDF Download */}
                <button
                  type="button"
                  onClick={handleDownloadTimelinePdf}
                  disabled={downloadingTimelinePdf}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#F8E8EE] disabled:opacity-65 border border-[#EBD4DC] hover:border-[#e9b647] text-xs font-semibold text-[#2A111A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853]"
                >
                  {downloadingTimelinePdf ? (
                    <Loader2 className="w-3.5 h-3.5 text-[#A82853] animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-[#A82853]" />
                  )}
                  <span>
                    {downloadingTimelinePdf ? 'A gerar...' : 'Cronograma Vertical (PDF)'}
                  </span>
                </button>
              </div>
            </div>

            {timelinePdfError && (
              <p role="alert" className="mb-4 text-xs font-medium text-[#A82853]">
                {timelinePdfError}
              </p>
            )}

            {/* Category filter tabs for timeline */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {timelineFilters.map((tab) => {
                const active = timelineFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTimelineFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] ${
                      active
                        ? 'bg-[#2A111A] text-white border-[#2A111A]'
                        : 'bg-white text-[#583846] border-[#EBD4DC] hover:border-[#e9b647]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {timelineLayout === 'horizontal' ? (
              <HorizontalTimeline items={filteredTimeline} />
            ) : (
              <div className="relative pl-6 sm:pl-8 space-y-4 before:content-[''] before:absolute before:left-[7px] sm:before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#DFC2CD]">
                {filteredTimeline.map((entry) => {
                  const isPhoto = entry.category === 'fotografia-digital';
                  return (
                    <div key={entry.id} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-6 sm:-left-8 top-5 w-3.5 h-3.5 rounded-full border-2 ${
                          isPhoto
                            ? 'bg-[#A82853] border-[#e9b647]'
                            : 'bg-white border-[#e9b647]'
                        }`}
                      />
                      <div className="bg-white rounded-xl border border-[#EBD4DC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#e9b647]/65 transition-colors duration-150">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A620C] mb-1">
                            <span>{entry.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#65414F]">{entry.subtitle}</span>
                          </div>
                          <h4 className="text-sm sm:text-base font-semibold text-[#2A111A]">
                            {entry.title}
                          </h4>
                          {entry.meta && (
                            <p className="text-xs text-[#583846] mt-1">{entry.meta}</p>
                          )}
                        </div>
                        <div className="font-mono-tabular text-xs font-semibold text-[#871C40] shrink-0">
                          {entry.date}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
