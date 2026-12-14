import { useState } from 'react';
import { Camera, X } from 'lucide-react';
import { projectsData, ProjectItem } from '../data/cvData';
import { Reveal } from './Reveal';

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  if (!projectsData.items || projectsData.items.length === 0) {
    return null;
  }

  return (
    <section id="projetos" className="py-16 sm:py-24 border-t border-[#EBD4DC]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#8A620C] mb-2">
              Portefólio &amp; Reportagens
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#2A111A] leading-tight mb-3"
              style={{ textWrap: 'balance' }}
            >
              {projectsData.sectionTitle}
            </h2>
            {projectsData.sectionDescription && (
              <p className="text-base text-[#583846] leading-relaxed">
                {projectsData.sectionDescription}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projectsData.items.map((project) => (
              <article
                key={project.id}
                className="group bg-white rounded-2xl border border-[#EBD4DC] overflow-hidden hover:border-[#e9b647]/70 transition-colors duration-150 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="text-left w-full flex-1 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853]"
                >
                  <div className="aspect-[4/3] w-full bg-[#2A111A] overflow-hidden relative">
                    {project.coverImage ? (
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#e9b647] p-6">
                        <Camera className="w-8 h-8 mb-2" />
                        <span className="font-display text-lg text-white">{project.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {(project.category || project.date || project.location) && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A620C] mb-1.5">
                          {project.category && <span>{project.category}</span>}
                          {project.category && project.date && <span aria-hidden="true">·</span>}
                          {project.date && (
                            <span className="font-mono-tabular">{project.date}</span>
                          )}
                          {project.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{project.location}</span>
                            </>
                          )}
                        </div>
                      )}
                      <h3 className="font-display text-2xl font-semibold text-[#2A111A] leading-snug mb-2">
                        {project.title}
                      </h3>
                      {project.description && (
                        <p className="text-sm text-[#4E2E3B] leading-relaxed line-clamp-3">
                          {project.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Lightbox modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="fixed inset-0 z-50 bg-[#1A0B11]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#e9b647]/50 max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#EBD4DC]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A620C] mb-1">
                  {selectedProject.category && <span>{selectedProject.category}</span>}
                  {selectedProject.date && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{selectedProject.date}</span>
                    </>
                  )}
                  {selectedProject.location && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedProject.location}</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-3xl font-semibold text-[#2A111A]">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Fechar projeto"
                className="w-10 h-10 rounded-xl border border-[#EBD4DC] flex items-center justify-center text-[#2A111A] hover:border-[#e9b647] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedProject.coverImage && (
              <div className="rounded-xl overflow-hidden bg-[#1D1518] mb-5">
                <img
                  src={selectedProject.coverImage}
                  alt={selectedProject.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[60vh] object-contain mx-auto"
                />
              </div>
            )}

            {selectedProject.description && (
              <p className="text-base text-[#4E2E3B] leading-relaxed mb-5">
                {selectedProject.description}
              </p>
            )}

            {selectedProject.gallery && selectedProject.gallery.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EBD4DC]">
                {selectedProject.gallery.map((imgUrl, idx) => (
                  <div key={`${imgUrl}-${idx}`} className="rounded-xl overflow-hidden bg-[#1D1518]">
                    <img
                      src={imgUrl}
                      alt={`${selectedProject.title} — imagem ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-64 object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
