import { Clock, Compass, FolderArchive, ScanEye } from 'lucide-react';
import {
  personalProfileData,
  photographySkillsData,
  skillsSectionMeta,
  transferableSkillsData
} from '../data/cvData';
import { Reveal } from './Reveal';

const pillarIcons = [FolderArchive, ScanEye, Clock, Compass];

export function SkillsSection() {
  return (
    <section
      id="competencias"
      className="py-16 sm:py-24 bg-[#F8E8EE]/55 border-t border-[#EBD4DC]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#8A620C] mb-2">
              04. Competências &amp; Perfil
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#2A111A] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {skillsSectionMeta.sectionTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left column: Technical photography skills + personal profile */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-[#EBD4DC] p-6 sm:p-7">
                <h3 className="font-display text-2xl font-semibold text-[#2A111A] pb-4 mb-5 border-b border-[#EBD4DC]">
                  Competências Técnicas
                </h3>
                <ol className="divide-y divide-[#EBD4DC]/70">
                  {photographySkillsData.map((skill, idx) => (
                    <li
                      key={skill}
                      className="py-3 first:pt-0 last:pb-0 flex items-baseline gap-3.5 text-sm text-[#3E212C]"
                    >
                      <span className="font-mono-tabular text-xs font-medium text-[#8A620C] shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="leading-snug">{skill}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-white rounded-2xl border border-[#EBD4DC] p-6 sm:p-7">
                <h3 className="font-display text-2xl font-semibold text-[#2A111A] pb-4 mb-5 border-b border-[#EBD4DC]">
                  Perfil Pessoal
                </h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-[#3E212C]">
                  {personalProfileData.map((trait) => (
                    <div key={trait} className="flex items-center gap-2">
                      <span aria-hidden="true" className="text-[#e9b647] font-semibold">
                        ·
                      </span>
                      <span>{trait}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right column: 4 Transferable Pillars from Photography CV */}
            <div className="lg:col-span-7">
              <div className="mb-5">
                <h3 className="font-display text-2xl font-semibold text-[#2A111A]">
                  {skillsSectionMeta.transferableTitle}
                </h3>
                <p className="text-sm text-[#583846] mt-1">
                  {skillsSectionMeta.transferableDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {transferableSkillsData.map((pillar, idx) => {
                  const Icon = pillarIcons[idx % pillarIcons.length];
                  return (
                    <article
                      key={pillar.title}
                      className="bg-white rounded-2xl border border-[#EBD4DC] p-6 hover:border-[#e9b647]/70 transition-colors duration-150"
                    >
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="w-10 h-10 rounded-xl bg-[#FDF2F6] border border-[#EBD4DC] text-[#A82853] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="font-mono-tabular text-xs text-[#8A620C]">
                          0{idx + 1}
                        </span>
                      </div>
                      <h4 className="font-display text-xl font-semibold text-[#2A111A] mb-2 leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="text-sm leading-relaxed text-[#4E2E3B]">
                        {pillar.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
