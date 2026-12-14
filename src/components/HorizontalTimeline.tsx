import { MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TimelineEntry } from '../data/cvData';

interface HorizontalTimelineProps {
  items: TimelineEntry[];
}

export function HorizontalTimeline({ items }: HorizontalTimelineProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const yearMarkerRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const years = useMemo(() => {
    const unique: number[] = [];
    for (const item of items) {
      if (!unique.includes(item.sortYear)) {
        unique.push(item.sortYear);
      }
    }
    return unique;
  }, [items]);

  const [activeYear, setActiveYear] = useState<number | null>(years[0] ?? null);

  useEffect(() => {
    setActiveYear((prev) => (prev !== null && years.includes(prev) ? prev : (years[0] ?? null)));
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [years]);

  const scrollToYear = useCallback((year: number) => {
    setActiveYear(year);
    const container = scrollContainerRef.current;
    const target = yearMarkerRefs.current[year];
    if (!container || !target) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextLeft = Math.max(0, container.scrollLeft + (targetRect.left - containerRect.left) - 48);

    container.scrollTo({
      left: nextLeft,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }, []);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || years.length === 0) return;

    const rect = container.getBoundingClientRect();
    const anchorX = rect.left + rect.width * 0.3;
    let current = years[0];

    for (const yr of years) {
      const el = yearMarkerRefs.current[yr];
      if (el && el.getBoundingClientRect().left <= anchorX) {
        current = yr;
      }
    }
    setActiveYear(current);
  }, [years]);

  const nudgeScroll = useCallback((direction: -1 | 1) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delta = Math.max(280, Math.round(container.clientWidth * 0.65)) * direction;
    container.scrollBy({
      left: delta,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }, []);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const container = scrollContainerRef.current;
    if (!container || e.button !== 0) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftStartRef.current = container.scrollLeft;
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const container = scrollContainerRef.current;
    if (!isDraggingRef.current || !container) return;
    e.preventDefault();
    const walk = (e.pageX - container.offsetLeft - startXRef.current) * 1.15;
    container.scrollLeft = scrollLeftStartRef.current - walk;
  };

  const stopDragging = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white border border-[#EBD4DC] rounded-2xl p-8 text-center text-sm text-[#583846]">
        Sem registos disponíveis para o filtro selecionado.
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-[2px] border border-[#EBD4DC] rounded-2xl p-5 sm:p-7">
      {/* Year jump tabs */}
      <div
        role="tablist"
        aria-label="Selecionar ano no cronograma"
        className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-3 mb-4 border-b border-[#EBD4DC] rose-gold-scrollbar"
      >
        {years.map((yr) => {
          const isSelected = activeYear === yr;
          return (
            <button
              key={yr}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => scrollToYear(yr)}
              className={`relative pb-2 font-mono-tabular text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] rounded-sm ${
                isSelected ? 'text-[#A82853] font-semibold' : 'text-[#8A620C] hover:text-[#2A111A]'
              }`}
            >
              {yr}
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#e9b647] rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Horizontal alternating timeline track */}
      <div className="relative">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          className={`overflow-x-auto pb-4 rose-gold-scrollbar ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          }`}
        >
          <div className="inline-flex items-stretch min-w-max px-12 sm:px-16 py-2">
            {items.map((item, idx) => {
              const isAbove = idx % 2 === 0;
              const isFirstOfYear = idx === 0 || items[idx - 1].sortYear !== item.sortYear;
              const isActiveYear = activeYear === item.sortYear;
              const isPhotoOrUni =
                item.category === 'fotografia-digital' || item.category === 'academica';

              const card = (
                <article
                  className={`w-[260px] sm:w-[290px] rounded-xl p-4 sm:p-5 border transition-colors duration-200 bg-white flex flex-col justify-between ${
                    isActiveYear
                      ? 'border-[#e9b647] shadow-[0_12px_28px_-18px_rgba(168,40,83,0.35)]'
                      : isPhotoOrUni
                        ? 'border-[#EBD4DC] hover:border-[#e9b647]'
                        : 'border-[#EBD4DC] hover:border-[#A82853]/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-tabular font-medium text-[#871C40]">
                        {item.date}
                      </span>
                      <span className="text-[#8A620C] font-medium truncate">
                        {item.categoryLabel}
                      </span>
                    </div>
                    <h4 className="mt-2 font-sans text-sm sm:text-[15px] font-semibold text-[#2A111A] leading-snug group-hover:text-[#A82853] transition-colors duration-150">
                      {item.title}
                    </h4>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#EBD4DC]/75 text-xs text-[#583846] leading-relaxed">
                    <p className="font-medium text-[#4E2E3B]">{item.subtitle}</p>
                    {item.meta && (
                      <p className="mt-0.5 font-mono-tabular text-[11px] text-[#8A620C]">
                        {item.meta}
                      </p>
                    )}
                  </div>
                </article>
              );

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    if (isFirstOfYear) {
                      yearMarkerRefs.current[item.sortYear] = el;
                    }
                  }}
                  className="group relative w-[185px] sm:w-[205px] shrink-0 flex flex-col items-center"
                >
                  {/* Top half */}
                  <div className="h-[260px] w-full flex flex-col justify-end items-center relative">
                    {isAbove ? (
                      <>
                        <div className="relative z-10">{card}</div>
                        <div
                          aria-hidden="true"
                          className={`w-[1.5px] h-7 transition-colors duration-200 ${
                            isActiveYear
                              ? 'bg-[#e9b647]'
                              : 'bg-[#EBD4DC] group-hover:bg-[#A82853]'
                          }`}
                        />
                      </>
                    ) : (
                      isFirstOfYear && (
                        <span className="mb-2 font-mono-tabular text-xs font-semibold text-[#A82853]">
                          {item.sortYear}
                        </span>
                      )
                    )}
                  </div>

                  {/* Center timeline spine & node */}
                  <div className="relative h-9 w-full flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      className={`absolute top-1/2 -translate-y-1/2 h-[1.5px] bg-[#EBD4DC] ${
                        idx === 0
                          ? 'left-1/2 right-0'
                          : idx === items.length - 1
                            ? 'left-0 right-1/2'
                            : 'inset-x-0'
                      }`}
                    />
                    {isFirstOfYear ? (
                      <button
                        type="button"
                        onClick={() => scrollToYear(item.sortYear)}
                        aria-label={`Ano ${item.sortYear}: ${item.title}`}
                        className={`relative z-10 w-3.5 h-3.5 rotate-45 border-2 transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853] ${
                          isActiveYear
                            ? 'bg-[#e9b647] border-[#A82853] scale-110'
                            : 'bg-[#FDF6F8] border-[#e9b647] hover:scale-110'
                        }`}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`relative z-10 rounded-full transition-colors duration-150 ${
                          isPhotoOrUni
                            ? 'w-3 h-3 bg-[#A82853] ring-4 ring-[#FDF6F8]'
                            : 'w-2.5 h-2.5 bg-white border-2 border-[#e9b647] group-hover:bg-[#A82853]'
                        }`}
                      />
                    )}
                  </div>

                  {/* Bottom half */}
                  <div className="h-[260px] w-full flex flex-col justify-start items-center relative">
                    {isAbove ? (
                      isFirstOfYear && (
                        <span className="mt-2 font-mono-tabular text-xs font-semibold text-[#A82853]">
                          {item.sortYear}
                        </span>
                      )
                    ) : (
                      <>
                        <div
                          aria-hidden="true"
                          className={`w-[1.5px] h-7 transition-colors duration-200 ${
                            isActiveYear
                              ? 'bg-[#e9b647]'
                              : 'bg-[#EBD4DC] group-hover:bg-[#A82853]'
                          }`}
                        />
                        <div className="relative z-10">{card}</div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom hint and arrow controls */}
      <div className="mt-3 pt-3 border-t border-[#EBD4DC] flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono-tabular text-xs text-[#8A620C]">
          ← arrasta ou desliza na horizontal →
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudgeScroll(-1)}
            aria-label="Deslocar cronograma para a esquerda"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#FDF6F8] hover:bg-[#F8E8EE] border border-[#EBD4DC] hover:border-[#e9b647] text-[#2A111A] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853]"
          >
            <ChevronLeft className="w-4 h-4 text-[#A82853]" />
          </button>
          <button
            type="button"
            onClick={() => nudgeScroll(1)}
            aria-label="Deslocar cronograma para a direita"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#FDF6F8] hover:bg-[#F8E8EE] border border-[#EBD4DC] hover:border-[#e9b647] text-[#2A111A] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853]"
          >
            <ChevronRight className="w-4 h-4 text-[#A82853]" />
          </button>
        </div>
      </div>
    </div>
  );
}
