import { FormEvent, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send
} from 'lucide-react';
import { profileData } from '../data/cvData';
import {
  generateVerticalTimelinePdf,
  generateWebsiteCvPdf
} from '../utils/generateWebsitePdfs';
import { Reveal } from './Reveal';

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subjectType, setSubjectType] = useState('Reportagem Fotográfica');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState<'cv' | 'timeline' | null>(null);
  const [pdfError, setPdfError] = useState('');

  const handleDownloadPdf = async (kind: 'cv' | 'timeline') => {
    if (downloadingPdf !== null) return;
    setPdfError('');
    setDownloadingPdf(kind);
    try {
      if (kind === 'cv') {
        await generateWebsiteCvPdf();
      } else {
        await generateVerticalTimelinePdf();
      }
    } catch {
      setPdfError('Não foi possível gerar o ficheiro PDF. Tente novamente.');
    } finally {
      setDownloadingPdf(null);
    }
  };

  const handleCopy = async (value: string, field: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setErrorMsg('Por favor, preencha o seu nome, email e mensagem.');
      return;
    }
    setErrorMsg('');

    const subject = encodeURIComponent(`[Portefólio] ${subjectType} — ${name.trim()}`);
    const body = encodeURIComponent(
      `Nome: ${name.trim()}\nEmail: ${senderEmail.trim()}\nAssunto: ${subjectType}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${profileData.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <footer
      id="contactos"
      className="relative z-10 bg-[#2A111A] text-[#FDF6F8] border-t border-[#4B2231]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left column: Direct contact channels */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-[#e9b647] mb-2">
                05. Contactos
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-white leading-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                {profileData.contactTitle}
              </h2>
              <p className="text-base text-[#E6CED7] leading-relaxed mb-8 max-w-lg">
                {profileData.contactDescription}
              </p>

              <div className="space-y-4">
                {/* Phone */}
                <div className="rounded-2xl border border-[#4B2231] bg-[#361723]/75 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-[#A82853] text-white flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs text-[#e9b647]">Telemóvel</p>
                      <a
                        href={profileData.phoneHref}
                        className="font-mono-tabular text-base font-semibold text-white hover:text-[#e9b647] transition-colors"
                      >
                        {profileData.phoneFormatted}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(profileData.phone, 'phone')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#5D2C3E] text-[#F5E1E8] hover:border-[#e9b647] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9b647]"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#e9b647]" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#e9b647]" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Email */}
                <div className="rounded-2xl border border-[#4B2231] bg-[#361723]/75 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#A82853] text-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-[#e9b647]">Email</p>
                      <a
                        href={`mailto:${profileData.email}`}
                        className="text-sm sm:text-base font-semibold text-white hover:text-[#e9b647] transition-colors break-all"
                      >
                        {profileData.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(profileData.email, 'email')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#5D2C3E] text-[#F5E1E8] hover:border-[#e9b647] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9b647]"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#e9b647]" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#e9b647]" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Location — same color scheme as Phone & Email, showing only Santo Tirso */}
                <div className="rounded-2xl border border-[#4B2231] bg-[#361723]/75 p-4 sm:p-5 flex items-center gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-[#A82853] text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs text-[#e9b647]">Localização</p>
                    <p className="text-sm sm:text-base font-semibold text-white">
                      {profileData.shortLocation || 'Santo Tirso'}
                    </p>
                  </div>
                </div>

                {/* Action buttons below Location: Download CV PDF & Vertical Timeline PDF */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf('cv')}
                    disabled={downloadingPdf !== null}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#A82853] hover:bg-[#871C40] disabled:opacity-65 rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9b647]"
                  >
                    {downloadingPdf === 'cv' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>
                      {downloadingPdf === 'cv' ? 'A gerar CV...' : 'Descarregar CV (PDF)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadPdf('timeline')}
                    disabled={downloadingPdf !== null}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#e9b647] bg-[#361723] hover:bg-[#461D2D] disabled:opacity-65 border border-[#e9b647]/60 hover:border-[#e9b647] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9b647]"
                  >
                    {downloadingPdf === 'timeline' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                    <span>
                      {downloadingPdf === 'timeline'
                        ? 'A gerar...'
                        : 'Cronograma Vertical (PDF)'}
                    </span>
                  </button>
                </div>

                {pdfError && (
                  <p role="alert" className="text-xs font-medium text-[#F5B0C4]">
                    {pdfError}
                  </p>
                )}
              </div>
            </div>

            {/* Right column: Direct message composer */}
            <div className="lg:col-span-6">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-[#4B2231] bg-[#361723]/75 p-6 sm:p-8 space-y-5"
              >
                <div className="pb-3 border-b border-[#4B2231]">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    Enviar Mensagem Direta
                  </h3>
                  <p className="text-xs text-[#D7B8C4] mt-1">
                    Prepara automaticamente uma mensagem no seu cliente de email.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#e9b647] mb-1.5"
                    >
                      O seu nome
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: Ana Silva"
                      className="w-full rounded-xl border border-[#5D2C3E] bg-[#240E16] px-4 py-2.5 text-sm text-white placeholder:text-[#9E7886] focus:border-[#e9b647] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#e9b647] mb-1.5"
                    >
                      O seu email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="nome@exemplo.pt"
                      className="w-full rounded-xl border border-[#5D2C3E] bg-[#240E16] px-4 py-2.5 text-sm text-white placeholder:text-[#9E7886] focus:border-[#e9b647] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#e9b647] mb-1.5"
                  >
                    Motivo do contacto
                  </label>
                  <select
                    id="contact-subject"
                    value={subjectType}
                    onChange={(e) => setSubjectType(e.target.value)}
                    className="w-full rounded-xl border border-[#5D2C3E] bg-[#240E16] px-4 py-2.5 text-sm text-white focus:border-[#e9b647] focus:outline-none"
                  >
                    <option value="Reportagem Fotográfica">Reportagem Fotográfica</option>
                    <option value="Edição de Imagem & Portfólio">Edição de Imagem &amp; Portfólio</option>
                    <option value="Oportunidade Profissional">Oportunidade Profissional</option>
                    <option value="Outro Assunto">Outro Assunto</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#e9b647] mb-1.5"
                  >
                    Mensagem
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Indique a data, local ou contexto do projeto..."
                    className="w-full rounded-xl border border-[#5D2C3E] bg-[#240E16] px-4 py-2.5 text-sm text-white placeholder:text-[#9E7886] focus:border-[#e9b647] focus:outline-none resize-y"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[#F5B0C4]">
                    {errorMsg}
                  </p>
                )}

                {submitted && !errorMsg && (
                  <p className="text-xs font-medium text-[#e9b647]">
                    A abrir o seu cliente de email para enviar a mensagem para{' '}
                    {profileData.email}.
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#2A111A] bg-[#e9b647] hover:bg-[#d8a434] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Send className="w-4 h-4" />
                  <span>Preparar Email</span>
                </button>
              </form>
            </div>
          </div>

          {/* Quiet Footer Bar */}
          <div className="mt-16 pt-8 border-t border-[#4B2231] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C9A8B5]">
            <p>
              © {new Date().getFullYear()} {profileData.fullName} · {profileData.headlineRole}
            </p>
            <div className="flex items-center gap-6">
              <a href="#sobre-mim" className="hover:text-white transition-colors">
                Sobre mim
              </a>
              <a href="#experiencia" className="hover:text-white transition-colors">
                Experiência
              </a>
              <a href="#formacao" className="hover:text-white transition-colors">
                Formação
              </a>
              <a
                href="#topo"
                className="inline-flex items-center gap-1.5 text-[#e9b647] hover:text-white transition-colors"
              >
                <span>Topo</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
