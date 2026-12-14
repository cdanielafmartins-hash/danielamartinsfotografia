import { jsPDF } from 'jspdf';
import {
  certificationsData,
  experiencesData,
  otherExperiencesData,
  personalProfileData,
  photographySkillsData,
  profileData,
  timelineData,
  transferableSkillsData,
  universityFormationsData
} from '../data/cvData';

type RGB = [number, number, number];

const PALETTE = {
  canvas: [253, 246, 248] as RGB, // #FDF6F8
  blush: [248, 232, 238] as RGB, // #F8E8EE
  blushSoft: [253, 241, 245] as RGB, // #FDF1F5
  white: [255, 255, 255] as RGB,
  espresso: [42, 17, 26] as RGB, // #2A111A
  inkBody: [78, 46, 59] as RGB, // #4E2E3B
  inkMuted: [101, 65, 79] as RGB, // #65414F
  rose: [184, 69, 108] as RGB, // soft romantic rose (#B8456C)
  rosePrimary: [168, 40, 83] as RGB, // #A82853 for crisp text contrast
  roseDeep: [152, 46, 84] as RGB, // softer deep rose
  roseLight: [242, 220, 228] as RGB, // #F2DCE4
  gold: [233, 182, 71] as RGB, // #e9b647
  goldText: [138, 98, 12] as RGB, // #8A620C
  hairline: [235, 212, 220] as RGB // #EBD4DC
};

function sanitizePdfText(text?: string): string {
  if (!text) return '';
  return text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...');
}

async function loadImageAsDataUrl(
  url: string,
  targetAspect = 3 / 4
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  if (!url) return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });

      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;
      const srcAspect = srcW / srcH;

      let sx = 0;
      let sy = 0;
      let sWidth = srcW;
      let sHeight = srcH;

      // Emulate CSS object-cover object-top so portraits are never stretched
      if (srcAspect > targetAspect) {
        sWidth = Math.round(srcH * targetAspect);
        sx = Math.round((srcW - sWidth) / 2);
      } else if (srcAspect < targetAspect) {
        sHeight = Math.round(srcW / targetAspect);
        sy = 0;
      }

      const outW = 600;
      const outH = Math.round(outW / targetAspect);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, outW, outH);
      return {
        dataUrl: canvas.toDataURL('image/jpeg', 0.9),
        width: outW,
        height: outH
      };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

function paintCanvasBackground(doc: jsPDF) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFillColor(...PALETTE.canvas);
  doc.rect(0, 0, pageW, pageH, 'F');
}

function addPageFooters(doc: jsPDF, rightLabel: string) {
  const totalPages = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PALETTE.hairline);
    doc.setLineWidth(0.35);
    doc.line(14, pageH - 13, pageW - 14, pageH - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...PALETTE.inkMuted);
    doc.text(
      sanitizePdfText(
        `${profileData.fullName} · ${profileData.headlineRole} · ${profileData.shortLocation || 'Santo Tirso'}`
      ),
      14,
      pageH - 8
    );

    doc.setTextColor(...PALETTE.goldText);
    doc.text(sanitizePdfText(`${rightLabel} · Página ${i} de ${totalPages}`), pageW - 14, pageH - 8, {
      align: 'right'
    });
  }
}

function drawSectionHeading(doc: jsPDF, numberLabel: string, title: string, y: number): number {
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...PALETTE.goldText);
  doc.text(sanitizePdfText(numberLabel.toUpperCase()), 14, y);

  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...PALETTE.espresso);
  doc.text(sanitizePdfText(title), 14, y + 6);

  doc.setDrawColor(...PALETTE.gold);
  doc.setLineWidth(0.6);
  doc.line(14, y + 8.5, 42, y + 8.5);
  doc.setDrawColor(...PALETTE.hairline);
  doc.setLineWidth(0.3);
  doc.line(42, y + 8.5, pageW - 14, y + 8.5);

  return y + 14;
}

export async function generateWebsiteCvPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  const bottomLimit = pageH - 18;

  paintCanvasBackground(doc);

  let y = 0;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      paintCanvasBackground(doc);
      // Deep espresso (#2A111A) top accent bar on continuation pages
      doc.setFillColor(...PALETTE.espresso);
      doc.rect(0, 0, pageW, 11, 'F');
      doc.setDrawColor(...PALETTE.gold);
      doc.setLineWidth(0.75);
      doc.line(0, 11, pageW, 11);

      doc.setFont('times', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...PALETTE.white);
      doc.text(sanitizePdfText(profileData.fullName), margin, 7.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...PALETTE.gold);
      doc.text(sanitizePdfText(profileData.headlineRole), pageW - margin, 7.2, { align: 'right' });

      y = 19;
    }
  };

  // --- HERO HEADER BANNER (#2A111A espresso + #e9b647 gold + soft rose surname) ---
  const heroHeight = 64;
  doc.setFillColor(...PALETTE.espresso);
  doc.rect(0, 0, pageW, heroHeight, 'F');

  // Gold bottom border on hero banner
  doc.setDrawColor(...PALETTE.gold);
  doc.setLineWidth(1.0);
  doc.line(0, heroHeight, pageW, heroHeight);

  // Portrait on right of hero banner
  const photo = await loadImageAsDataUrl(profileData.photoUrl);
  const photoW = 36;
  const photoH = 48;
  const photoX = pageW - margin - photoW;
  const photoY = 8;

  if (photo) {
    doc.setFillColor(...PALETTE.espresso);
    doc.roundedRect(photoX, photoY, photoW, photoH, 2.5, 2.5, 'F');
    doc.addImage(photo.dataUrl, 'JPEG', photoX + 0.7, photoY + 0.7, photoW - 1.4, photoH - 1.4);
    doc.setDrawColor(...PALETTE.gold);
    doc.setLineWidth(0.8);
    doc.roundedRect(photoX, photoY, photoW, photoH, 2.5, 2.5, 'S');
  }

  const heroTextW = photo ? contentW - photoW - 8 : contentW;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...PALETTE.gold);
  doc.text(
    sanitizePdfText(
      [profileData.headlineRole, profileData.subRole, profileData.shortLocation || profileData.location]
        .filter(Boolean)
        .join('  ·  ')
    ),
    margin,
    13
  );

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...PALETTE.white);
  const nameParts = (profileData.fullName || '').trim().split(/\s+/).filter(Boolean);
  const splitIndex =
    nameParts.length >= 4 ? 2 : nameParts.length >= 2 ? Math.ceil(nameParts.length / 2) : 1;
  const firstLineName = nameParts.slice(0, splitIndex).join(' ');
  const secondLineName = nameParts.slice(splitIndex).join(' ');
  doc.text(sanitizePdfText(firstLineName), margin, 22);

  if (secondLineName) {
    doc.setFont('times', 'bolditalic');
    doc.setTextColor(242, 165, 193);
    doc.text(sanitizePdfText(secondLineName), margin, 29.5);
  }

  doc.setDrawColor(...PALETTE.gold);
  doc.setLineWidth(0.55);
  doc.line(margin, 33, margin + 26, 33);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(242, 224, 231);
  const leadLines = doc.splitTextToSize(sanitizePdfText(profileData.leadStatement), heroTextW);
  doc.text(leadLines.slice(0, 3), margin, 38.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...PALETTE.gold);
  doc.text(
    sanitizePdfText(
      `${profileData.phoneFormatted}   ·   ${profileData.email}   ·   ${profileData.shortLocation || 'Santo Tirso'}   ·   ${profileData.drivingLicense}`
    ),
    margin,
    57.5
  );

  y = heroHeight + 8;

  // --- 4 KPI HIGHLIGHT CARDS ---
  const highlights = profileData.heroHighlights.slice(0, 4);
  if (highlights.length > 0) {
    const gap = 3.5;
    const cardW = (contentW - gap * (highlights.length - 1)) / highlights.length;
    const cardH = 22;

    highlights.forEach((item, idx) => {
      const cx = margin + idx * (cardW + gap);
      doc.setFillColor(...PALETTE.white);
      doc.setDrawColor(...PALETTE.hairline);
      doc.setLineWidth(0.35);
      doc.roundedRect(cx, y, cardW, cardH, 2, 2, 'FD');

      doc.setFont('times', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(...PALETTE.rose);
      const valLines = doc.splitTextToSize(sanitizePdfText(item.value), cardW - 6);
      doc.text(valLines[0] || '', cx + 3, y + 6.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(...PALETTE.inkBody);
      const lblLines = doc.splitTextToSize(sanitizePdfText(item.label), cardW - 6);
      doc.text(lblLines.slice(0, 3), cx + 3, y + 11.2);
    });

    y += cardH + 9;
  }

  // --- 01. SOBRE MIM & INTERESSES CRIATIVOS ---
  ensureSpace(48);
  y = drawSectionHeading(doc, '01. Sobre mim', profileData.aboutTitle, y);

  const leftColW = contentW * 0.62;
  const rightColW = contentW - leftColW - 6;
  const rightColX = margin + leftColW + 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...PALETTE.inkBody);

  let leftY = y;
  profileData.aboutParagraphs.forEach((p) => {
    const pLines = doc.splitTextToSize(sanitizePdfText(p), leftColW);
    doc.text(pLines, margin, leftY);
    leftY += pLines.length * 4.3 + 3;
  });

  // Right card: Interesses Criativos & Disponibilidade
  const interests = profileData.creativeInterests;
  const rightCardH = Math.max(36, 18 + interests.length * 5.2 + 12);
  doc.setFillColor(...PALETTE.blush);
  doc.setDrawColor(...PALETTE.gold);
  doc.setLineWidth(0.35);
  doc.roundedRect(rightColX, y - 1, rightColW, rightCardH, 2, 2, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...PALETTE.espresso);
  doc.text('Interesses Criativos', rightColX + 4, y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...PALETTE.inkBody);
  let ry = y + 11;
  interests.forEach((item) => {
    doc.setTextColor(...PALETTE.rose);
    doc.text('·', rightColX + 4, ry);
    doc.setTextColor(...PALETTE.inkBody);
    const lines = doc.splitTextToSize(sanitizePdfText(item), rightColW - 11);
    doc.text(lines, rightColX + 7.5, ry);
    ry += lines.length * 4.2 + 1;
  });

  doc.setDrawColor(...PALETTE.hairline);
  doc.line(rightColX + 4, ry + 1, rightColX + rightColW - 4, ry + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...PALETTE.goldText);
  const availLines = doc.splitTextToSize(
    sanitizePdfText(`${profileData.availabilitySchedule} · ${profileData.availabilityRegion}`),
    rightColW - 8
  );
  doc.text(availLines, rightColX + 4, ry + 5.5);

  y = Math.max(leftY, y + rightCardH) + 7;

  // --- 02. EXPERIÊNCIA PROFISSIONAL ---
  ensureSpace(32);
  y = drawSectionHeading(doc, '02. Experiência Profissional', 'Percurso em Fotografia, Direção e Farmácia', y);

  for (const exp of experiencesData) {
    const bulletLinesList = exp.highlights.map((h) =>
      doc.splitTextToSize(sanitizePdfText(`- ${h}`), contentW - 10)
    );
    const bulletsH = bulletLinesList.reduce((acc, lines) => acc + lines.length * 4 + 1, 0);
    const cardH = 16 + (bulletsH > 0 ? bulletsH + 3 : 0);

    ensureSpace(cardH + 3);

    const isPhoto = exp.category === 'fotografia';
    doc.setFillColor(...(isPhoto ? PALETTE.blushSoft : PALETTE.white));
    doc.setDrawColor(...(isPhoto ? PALETTE.gold : PALETTE.hairline));
    doc.setLineWidth(isPhoto ? 0.55 : 0.35);
    doc.roundedRect(margin, y, contentW, cardH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...PALETTE.goldText);
    doc.text(
      sanitizePdfText(
        `${exp.categoryLabel}  ·  ${exp.organization}${exp.location ? `  ·  ${exp.location}` : ''}`
      ),
      margin + 4,
      y + 5.5
    );

    doc.setFont('courier', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...PALETTE.roseDeep);
    doc.text(sanitizePdfText(exp.period), pageW - margin - 4, y + 5.5, { align: 'right' });

    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...PALETTE.espresso);
    doc.text(sanitizePdfText(exp.role), margin + 4, y + 11.5);

    if (bulletLinesList.length > 0) {
      let by = y + 16.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(...PALETTE.inkBody);
      bulletLinesList.forEach((lines) => {
        doc.text(lines, margin + 5, by);
        by += lines.length * 4 + 1;
      });
    }

    y += cardH + 3.5;
  }

  if (otherExperiencesData.length > 0) {
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...PALETTE.goldText);
    doc.text('Outros contextos profissionais anteriores (2007 - 2010):', margin, y + 3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...PALETTE.inkMuted);
    const othersText = otherExperiencesData
      .map((o) => `${o.role} (${o.organization}, ${o.period})`)
      .join('  ·  ');
    const othersLines = doc.splitTextToSize(sanitizePdfText(othersText), contentW);
    doc.text(othersLines, margin, y + 7.5);
    y += 8 + othersLines.length * 3.8 + 4;
  }

  // --- 03. FORMAÇÃO ---
  ensureSpace(35);
  y = drawSectionHeading(
    doc,
    '03. Formação & Passaporte Qualifica',
    'Fotografia, Multimédia, Digital e Formação Universitária',
    y
  );

  // 3A. Fotografia & Digital
  const photoCerts = certificationsData.filter((c) => c.category === 'fotografia-digital');
  ensureSpace(18);
  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...PALETTE.roseDeep);
  doc.text('Fotografia, Multimédia & Ecossistema Digital / IA', margin, y + 2);
  y += 6;

  for (let i = 0; i < photoCerts.length; i += 2) {
    const pair = photoCerts.slice(i, i + 2);
    const colW = (contentW - 4) / 2;

    const heights = pair.map((c) => {
      const tLines = doc.splitTextToSize(sanitizePdfText(c.title), colW - 8);
      return 14 + tLines.length * 4;
    });
    const rowH = Math.max(...heights);

    ensureSpace(rowH + 3);

    pair.forEach((cert, idx) => {
      const cx = margin + idx * (colW + 4);
      doc.setFillColor(...(cert.featured ? PALETTE.blushSoft : PALETTE.white));
      doc.setDrawColor(...(cert.featured ? PALETTE.gold : PALETTE.hairline));
      doc.setLineWidth(cert.featured ? 0.5 : 0.35);
      doc.roundedRect(cx, y, colW, rowH, 2, 2, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.goldText);
      doc.text(
        sanitizePdfText(cert.code ? `UFCD ${cert.code}` : 'Formação Especializada'),
        cx + 4,
        y + 5
      );
      doc.text(sanitizePdfText(cert.date), cx + colW - 4, y + 5, { align: 'right' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...PALETTE.espresso);
      const tLines = doc.splitTextToSize(sanitizePdfText(cert.title), colW - 8);
      doc.text(tLines, cx + 4, y + 9.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.inkMuted);
      doc.text(
        sanitizePdfText(
          `${cert.entity} · ${cert.duration}${cert.credits ? ` (${cert.credits})` : ''}`
        ),
        cx + 4,
        y + rowH - 3
      );
    });

    y += rowH + 3;
  }

  y += 4;

  // 3B. Formação Universitária e Académica (Agrupadas)
  ensureSpace(22);
  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...PALETTE.roseDeep);
  doc.text('Formação Universitária e Académica', margin, y + 2);
  y += 6;

  for (const uni of universityFormationsData) {
    const summaryLines = uni.summary
      ? doc.splitTextToSize(sanitizePdfText(uni.summary), contentW - 8)
      : [];
    const courseLines = (uni.courses ?? []).map((c) =>
      doc.splitTextToSize(sanitizePdfText(`· ${c.title} (${c.period})`), contentW - 10)
    );
    const modCountText =
      uni.subModules && uni.subModules.length > 0
        ? doc.splitTextToSize(
            sanitizePdfText(
              `Módulos: ${uni.subModules.map((m) => `${m.title} (${m.duration})`).join(' · ')}`
            ),
            contentW - 10
          )
        : [];

    const cardH =
      16 +
      summaryLines.length * 4 +
      courseLines.reduce((a, l) => a + l.length * 3.8 + 1, 0) +
      (modCountText.length > 0 ? modCountText.length * 3.8 + 2 : 0) +
      2;

    ensureSpace(cardH + 3);

    doc.setFillColor(...PALETTE.blush);
    doc.setDrawColor(...PALETTE.hairline);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentW, cardH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...PALETTE.goldText);
    doc.text(sanitizePdfText(uni.categoryLabel), margin + 4, y + 5.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...PALETTE.roseDeep);
    doc.text(sanitizePdfText(uni.period), pageW - margin - 4, y + 5.5, { align: 'right' });

    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...PALETTE.espresso);
    doc.text(
      sanitizePdfText(`${uni.title} - ${uni.institution}${uni.location ? ` (${uni.location})` : ''}`),
      margin + 4,
      y + 11
    );

    let uy = y + 15.5;
    if (summaryLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...PALETTE.inkBody);
      doc.text(summaryLines, margin + 4, uy);
      uy += summaryLines.length * 4 + 1.5;
    }

    if (courseLines.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...PALETTE.espresso);
      courseLines.forEach((lines) => {
        doc.text(lines, margin + 5, uy);
        uy += lines.length * 3.8 + 1;
      });
    }

    if (modCountText.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(...PALETTE.inkMuted);
      doc.text(modCountText, margin + 5, uy);
    }

    y += cardH + 3;
  }

  // 3C. Outras Certificações (Comunicação, Liderança, Pedagogia & Produtividade)
  const otherCerts = certificationsData.filter((c) => c.category !== 'fotografia-digital');
  if (otherCerts.length > 0) {
    ensureSpace(22);
    y += 3;
    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...PALETTE.roseDeep);
    doc.text('Outras Certificações Contínuas (SNQ / OFP / CCP)', margin, y + 2);
    y += 6;

    for (let i = 0; i < otherCerts.length; i += 2) {
      const pair = otherCerts.slice(i, i + 2);
      const colW = (contentW - 4) / 2;
      const rowH = 14;
      ensureSpace(rowH + 2.5);

      pair.forEach((cert, idx) => {
        const cx = margin + idx * (colW + 4);
        doc.setFillColor(...PALETTE.white);
        doc.setDrawColor(...PALETTE.hairline);
        doc.setLineWidth(0.3);
        doc.roundedRect(cx, y, colW, rowH, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...PALETTE.espresso);
        const tLines = doc.splitTextToSize(sanitizePdfText(cert.title), colW - 6);
        doc.text(tLines.slice(0, 2), cx + 3, y + 5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...PALETTE.inkMuted);
        doc.text(
          sanitizePdfText(`${cert.entity}${cert.code ? ` · ${cert.code}` : ''}`),
          cx + 3,
          y + 11.5
        );

        doc.setFont('courier', 'bold');
        doc.setTextColor(...PALETTE.goldText);
        doc.text(sanitizePdfText(`${cert.duration} · ${cert.date}`), cx + colW - 3, y + 11.5, {
          align: 'right'
        });
      });

      y += rowH + 2.5;
    }
  }

  // --- 04. COMPETÊNCIAS & PERFIL ---
  ensureSpace(60);
  y += 4;
  y = drawSectionHeading(
    doc,
    '04. Competências & Perfil',
    'Competências Técnicas e Pilares Transferíveis',
    y
  );

  // Left: Technical skills + personal profile
  const skillLeftW = contentW * 0.45;
  const skillRightW = contentW - skillLeftW - 5;
  const skillRightX = margin + skillLeftW + 5;

  const techBoxH = 14 + photographySkillsData.length * 4.8 + 18;
  ensureSpace(techBoxH);

  doc.setFillColor(...PALETTE.white);
  doc.setDrawColor(...PALETTE.hairline);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, skillLeftW, techBoxH, 2, 2, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...PALETTE.espresso);
  doc.text('Competências Técnicas', margin + 4, y + 6);

  let sy = y + 11.5;
  photographySkillsData.forEach((sk, idx) => {
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...PALETTE.goldText);
    doc.text(`${String(idx + 1).padStart(2, '0')}.`, margin + 4, sy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...PALETTE.inkBody);
    const lines = doc.splitTextToSize(sanitizePdfText(sk), skillLeftW - 14);
    doc.text(lines, margin + 10.5, sy);
    sy += lines.length * 4 + 1;
  });

  doc.setDrawColor(...PALETTE.hairline);
  doc.line(margin + 4, sy + 1, margin + skillLeftW - 4, sy + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...PALETTE.roseDeep);
  doc.text('Perfil Pessoal:', margin + 4, sy + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...PALETTE.inkBody);
  const profileLines = doc.splitTextToSize(
    sanitizePdfText(personalProfileData.join('  ·  ')),
    skillLeftW - 8
  );
  doc.text(profileLines, margin + 4, sy + 9.5);

  // Right: 4 Transferable Pillars
  let ty = y;
  transferableSkillsData.forEach((pillar, idx) => {
    const descLines = doc.splitTextToSize(sanitizePdfText(pillar.description), skillRightW - 8);
    const pH = 11 + descLines.length * 3.9;
    doc.setFillColor(...PALETTE.white);
    doc.setDrawColor(...PALETTE.gold);
    doc.setLineWidth(0.35);
    doc.roundedRect(skillRightX, ty, skillRightW, pH, 2, 2, 'FD');

    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...PALETTE.roseDeep);
    doc.text(sanitizePdfText(`0${idx + 1}. ${pillar.title}`), skillRightX + 4, ty + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...PALETTE.inkBody);
    doc.text(descLines, skillRightX + 4, ty + 10.5);

    ty += pH + 3;
  });

  addPageFooters(doc, 'Curriculum Vitae');
  doc.save('CV_Clara_Martins_Fotografia.pdf');
}

export async function generateVerticalTimelinePdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const bottomLimit = pageH - 18;

  const drawTopHeader = () => {
    paintCanvasBackground(doc);
    doc.setFillColor(...PALETTE.espresso);
    doc.rect(0, 0, pageW, 28, 'F');
    doc.setDrawColor(...PALETTE.gold);
    doc.setLineWidth(0.95);
    doc.line(0, 28, pageW, 28);

    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...PALETTE.white);
    doc.text(sanitizePdfText(profileData.fullName), margin, 11.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...PALETTE.gold);
    doc.text(
      sanitizePdfText(
        `CRONOGRAMA VERTICAL (2007 - 2026)  ·  ${profileData.headlineRole.toUpperCase()}`
      ),
      margin,
      18
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(242, 224, 231);
    doc.text(
      sanitizePdfText(
        `${profileData.shortLocation || 'Santo Tirso'}  ·  ${profileData.phoneFormatted}  ·  ${profileData.email}`
      ),
      margin,
      23.5
    );
  };

  drawTopHeader();

  const dateColW = 33;
  const spineX = margin + dateColW + 4;
  const cardX = spineX + 6;
  const cardW = pageW - margin - cardX;

  let y = 36;
  let pageNodes: { y: number; highlighted: boolean }[] = [];

  const flushSpineAndNodes = () => {
    if (pageNodes.length === 0) return;
    if (pageNodes.length > 1) {
      doc.setDrawColor(...PALETTE.gold);
      doc.setLineWidth(0.5);
      doc.line(
        spineX,
        pageNodes[0].y,
        spineX,
        pageNodes[pageNodes.length - 1].y
      );
    }
    pageNodes.forEach((node) => {
      if (node.highlighted) {
        doc.setFillColor(...PALETTE.rose);
        doc.setDrawColor(...PALETTE.gold);
        doc.setLineWidth(0.55);
        doc.circle(spineX, node.y, 1.9, 'FD');
      } else {
        doc.setFillColor(...PALETTE.white);
        doc.setDrawColor(...PALETTE.rose);
        doc.setLineWidth(0.5);
        doc.circle(spineX, node.y, 1.5, 'FD');
      }
    });
    pageNodes = [];
  };

  timelineData.forEach((item, idx) => {
    const titleLines = doc.splitTextToSize(sanitizePdfText(item.title), cardW - 8);
    const metaLines = item.meta
      ? doc.splitTextToSize(sanitizePdfText(item.meta), cardW - 8)
      : [];

    const cardH = 12 + titleLines.length * 4 + metaLines.length * 3.5 + 2;

    if (y + cardH > bottomLimit) {
      flushSpineAndNodes();
      doc.addPage();
      drawTopHeader();
      y = 36;
    }

    const isPhotoOrUni = item.category === 'fotografia-digital' || item.category === 'academica';

    // Date label on the left
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...(isPhotoOrUni ? PALETTE.roseDeep : PALETTE.goldText));
    doc.text(sanitizePdfText(item.date), spineX - 4, y + 6, { align: 'right' });

    // Card on the right
    doc.setFillColor(...(item.category === 'fotografia-digital' ? PALETTE.blushSoft : PALETTE.white));
    doc.setDrawColor(...(isPhotoOrUni ? PALETTE.gold : PALETTE.hairline));
    doc.setLineWidth(isPhotoOrUni ? 0.5 : 0.35);
    doc.roundedRect(cardX, y, cardW, cardH, 2, 2, 'FD');

    // Category + subtitle
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...PALETTE.goldText);
    doc.text(
      sanitizePdfText(`${item.categoryLabel.toUpperCase()}  ·  ${item.subtitle}`),
      cardX + 4,
      y + 5
    );

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...PALETTE.espresso);
    doc.text(titleLines, cardX + 4, y + 9.5);

    if (metaLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.inkMuted);
      doc.text(metaLines, cardX + 4, y + 10.5 + titleLines.length * 4);
    }

    pageNodes.push({ y: y + 5.5, highlighted: isPhotoOrUni });

    y += cardH + 3.2;

    if (idx === timelineData.length - 1) {
      flushSpineAndNodes();
    }
  });

  // Re-draw spine segments cleanly behind nodes? Better yet, draw spine line first per page or keep nodes crisp
  addPageFooters(doc, 'Cronograma Vertical (2007 - 2026)');
  doc.save('Cronograma_Vertical_Clara_Martins.pdf');
}
