import { useState } from 'react';
import { ArrowDownRight, Camera, Mail, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { profileData } from '../data/cvData';

export function HeroSection() {
  const [imgError, setImgError] = useState(false);

  const nameParts = (profileData.fullName || '').trim().split(/\s+/).filter(Boolean);
  const splitIndex =
    nameParts.length >= 4 ? 2 : nameParts.length >= 2 ? Math.ceil(nameParts.length / 2) : 1;
  const firstNameLine = nameParts.slice(0, splitIndex).join(' ');
  const lastNameLine = nameParts.slice(splitIndex).join(' ');

  return (
    <section id="topo" className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Split-screen hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Typographic hierarchy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between py-2"
          >
            <div>
              {/* Quiet unboxed kicker */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-wide text-[#8A620C] mb-6">
                <span>{profileData.headlineRole}</span>
                {profileData.subRole && (
                  <>
                    <span aria-hidden="true" className="text-[#e9b647]">
                      ·
                    </span>
                    <span>{profileData.subRole}</span>
                  </>
                )}
                {profileData.location && (
                  <>
                    <span aria-hidden="true" className="text-[#e9b647]">
                      ·
                    </span>
                    <span>{profileData.location}</span>
                  </>
                )}
              </div>

              <h1
                className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.03] tracking-tight text-[#2A111A] mb-6"
                style={{ textWrap: 'balance' }}
              >
                {firstNameLine}
                {lastNameLine && (
                  <>
                    {' '}
                    <span className="block italic font-medium text-[#A82853]">
                      {lastNameLine}
                    </span>
                  </>
                )}
              </h1>

              <div className="w-24 h-px gold-hairline-gradient mb-6" aria-hidden="true" />

              <p className="text-base sm:text-lg leading-relaxed text-[#4E2E3B] max-w-xl mb-8">
                {profileData.leadStatement}
              </p>

              {/* Primary and secondary actions */}
              <div className="flex flex-wrap items-center gap-4 mb-10">
                <a
                  href="#contactos"
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#A82853] hover:bg-[#871C40] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9b647] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDF6F8]"
                >
                  <Mail className="w-4 h-4" />
                  <span>Contactar</span>
                </a>

                <a
                  href="#formacao"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#2A111A] border border-[#DFC2CD] bg-white hover:border-[#e9b647] hover:text-[#A82853] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A82853]"
                >
                  <span>Formação &amp; Qualificações</span>
                  <ArrowDownRight className="w-4 h-4 text-[#e9b647]" />
                </a>
              </div>
            </div>

            {/* Clean unboxed availability strip at bottom of left column */}
            <div className="pt-6 border-t border-[#EBD4DC] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#65414F]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#e9b647] shrink-0" />
                <span>{profileData.availabilityRegion}</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#D4B3BF]">
                /
              </span>
              <span>{profileData.availabilitySchedule}</span>
              <span aria-hidden="true" className="hidden sm:inline text-[#D4B3BF]">
                /
              </span>
              <span>{profileData.drivingLicense}</span>
            </div>
          </motion.div>

          {/* Right column: Studio portrait matching column height */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] rounded-2xl overflow-hidden border border-[#e9b647]/45 bg-[#1D1518] shadow-sm group">
              {!imgError ? (
                <img
                  src={profileData.photoUrl}
                  alt={profileData.photoAlt || `Retrato de ${profileData.fullName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#351622] to-[#1D1015] text-[#FDF6F8]">
                  <Camera className="w-12 h-12 text-[#e9b647] mb-3" />
                  <p className="font-display text-2xl font-semibold">
                    {profileData.fullName}
                  </p>
                  <p className="text-sm text-[#E9CBD6] mt-1">{profileData.headlineRole}</p>
                </div>
              )}

              {/* Subtle inner gold hairline frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-xl border border-[#e9b647]/30"
              />

              {/* Measured scrim overlay at bottom for legible caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#1A0B11]/90 via-[#1A0B11]/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-[#FDF6F8]">
                <p className="font-display text-xl font-semibold tracking-tight">
                  {profileData.photoCaptionTitle}
                </p>
                <p className="text-xs text-[#F2DCE4] mt-1">
                  {profileData.photoCaptionSubtitle}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column key highlights strip below hero split */}
        <div className="mt-12 pt-10 border-t border-[#EBD4DC]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {profileData.heroHighlights.map((item, idx) => (
              <div
                key={item.value}
                className="bg-white rounded-2xl border border-[#EBD4DC] p-5 transition-colors duration-150 hover:border-[#e9b647]/70"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="font-display text-2xl sm:text-[1.65rem] font-semibold text-[#A82853] leading-tight">
                    {item.value}
                  </span>
                  <span className="font-mono-tabular text-xs text-[#8A620C]">
                    0{idx + 1}
                  </span>
                </div>
                <p className="text-sm text-[#583846] leading-relaxed">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
