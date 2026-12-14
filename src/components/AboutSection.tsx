import { Aperture, Calendar, Compass, Heart, MapPin, Utensils } from 'lucide-react';
import { profileData } from '../data/cvData';
import { Reveal } from './Reveal';

const interestIcons = [Compass, Aperture, Calendar, Utensils];

export function AboutSection() {
  return (
    <section id="sobre-mim" className="py-16 sm:py-24 border-t border-[#EBD4DC]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: Narrative profile */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-[#8A620C] mb-2">
                01. Sobre mim
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#2A111A] leading-tight mb-6"
                style={{ textWrap: 'balance' }}
              >
                {profileData.aboutTitle}
              </h2>

              <div className="space-y-5 text-base leading-relaxed text-[#4E2E3B]">
                {profileData.aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Right: Creative interests & logistics card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-[#EBD4DC] p-6 sm:p-7">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#EBD4DC]">
                  <h3 className="font-display text-2xl font-semibold text-[#2A111A]">
                    Interesses Criativos
                  </h3>
                  <Heart className="w-4 h-4 text-[#A82853]" aria-hidden="true" />
                </div>

                <ul className="space-y-3.5 mb-7">
                  {profileData.creativeInterests.map((interest, idx) => {
                    const Icon = interestIcons[idx % interestIcons.length];
                    return (
                      <li
                        key={interest}
                        className="flex items-center gap-3 text-sm sm:text-base text-[#3E212C]"
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#F8E8EE] text-[#A82853] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span>{interest}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-5 border-t border-[#EBD4DC] space-y-2.5 text-sm text-[#583846]">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#e9b647] mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-[#2A111A]">Base &amp; Mobilidade: </span>
                      <span>
                        {profileData.location} · Disponível para {profileData.availabilityRegion}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 text-xs text-[#65414F]">
                    <span>Regime: Tempo inteiro</span>
                    <span aria-hidden="true">·</span>
                    <span>{profileData.drivingLicense}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
