import profileJson from '../content/profile.json';
import experienceJson from '../content/experience.json';
import educationJson from '../content/education.json';
import skillsJson from '../content/skills.json';
import projectsJson from '../content/projects.json';

export interface HighlightStat {
  value: string;
  label: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location?: string;
  period: string;
  category: 'fotografia' | 'direcao' | 'farmacia';
  categoryLabel: string;
  featured?: boolean;
  highlights: string[];
}

export interface OtherExperienceItem {
  role: string;
  organization: string;
  period: string;
}

export interface SubModule {
  title: string;
  duration: string;
  date: string;
  objective?: string;
}

export interface UniversityCourse {
  title: string;
  period: string;
}

export interface UniversityFormation {
  id: string;
  title: string;
  institution: string;
  location?: string;
  period: string;
  categoryLabel: string;
  summary?: string;
  subModules?: SubModule[];
  courses?: UniversityCourse[];
}

export interface CertificationItem {
  id: string;
  code?: string;
  title: string;
  entity: string;
  duration: string;
  credits?: string;
  date: string;
  category: 'fotografia-digital' | 'comunicacao-lideranca' | 'pedagogia-produtividade';
  categoryLabel: string;
  objective?: string;
  featured?: boolean;
}

export interface TransferableSkill {
  title: string;
  description: string;
}

export interface TimelineEntry {
  id: string;
  date: string;
  sortYear: number;
  title: string;
  subtitle: string;
  meta?: string;
  category: 'fotografia-digital' | 'experiencia' | 'academica' | 'continua';
  categoryLabel: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category?: string;
  date?: string;
  location?: string;
  description?: string;
  coverImage?: string;
  gallery?: string[];
}

export function resolveAssetPath(path?: string): string {
  if (!path) return '';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('/')
  ) {
    return path;
  }
  return `/${path}`;
}

export const profileData = {
  ...profileJson,
  photoUrl: resolveAssetPath(profileJson.photoUrl),
  cvPdfUrl: resolveAssetPath(profileJson.cvPdfUrl),
  timelinePdfUrl: resolveAssetPath(profileJson.timelinePdfUrl),
  heroHighlights: (profileJson.heroHighlights ?? []) as HighlightStat[]
};

export const experienceSectionTitle: string = experienceJson.sectionTitle;
export const experiencesData: ExperienceItem[] =
  (experienceJson.experiences ?? []) as ExperienceItem[];
export const otherExperiencesData: OtherExperienceItem[] =
  (experienceJson.otherExperiences ?? []) as OtherExperienceItem[];

export const educationSectionMeta = {
  sectionTitle: educationJson.sectionTitle,
  sectionDescription: educationJson.sectionDescription
};
export const universityFormationsData: UniversityFormation[] =
  (educationJson.universityFormations ?? []) as UniversityFormation[];
export const certificationsData: CertificationItem[] =
  (educationJson.certifications ?? []) as CertificationItem[];
export const timelineData: TimelineEntry[] =
  (educationJson.timeline ?? []) as TimelineEntry[];

export const skillsSectionMeta = {
  sectionTitle: skillsJson.sectionTitle,
  transferableTitle: skillsJson.transferableTitle,
  transferableDescription: skillsJson.transferableDescription
};
export const photographySkillsData: string[] = skillsJson.photographySkills ?? [];
export const personalProfileData: string[] = skillsJson.personalProfile ?? [];
export const transferableSkillsData: TransferableSkill[] =
  (skillsJson.transferableSkills ?? []) as TransferableSkill[];

export const projectsData = {
  sectionTitle: projectsJson.sectionTitle,
  sectionDescription: projectsJson.sectionDescription,
  items: ((projectsJson.items ?? []) as ProjectItem[]).map((item) => ({
    ...item,
    coverImage: resolveAssetPath(item.coverImage),
    gallery: (item.gallery ?? []).map((img) => resolveAssetPath(img))
  }))
};
