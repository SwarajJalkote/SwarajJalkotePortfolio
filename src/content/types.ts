export interface TabInfo {
  id: string;
  label: string;
}

export interface Stage {
  start: string;
  end: string | null;
  name: string;
  summary: string;
  highlights?: string[];
}

export interface Company {
  id: string;
  company: string;
  /** Compact label for the timeline rail. */
  shortName?: string;
  role: string;
  start: string;
  end: string | null;
  location: string;
  domain: string;
  highlights: string[];
  skills: string[];
  stages?: Stage[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issued: string | null;
  expires: string | null;
  credlyBadgeId?: string;
  credentialId?: string;
  verifyUrl: string | null;
}

export interface LinkItem {
  id: string;
  label: string;
  url: string;
}

export interface ProjectItem {
  id: string;
  /** The latest year the project covers; lists are shown newest first. */
  year: number;
  name: string;
  summary: string;
  stack: string[];
  repoUrl: string;
  demoUrl: string | null;
}

export interface CaseStudy {
  id: string;
  /** The latest year the work covers; lists are shown newest first. */
  year: number;
  title: string;
  context: string;
  problem: string;
  approach: string;
  result: string;
  stack: string[];
}

export interface Content {
  site: { url: string };
  profile: {
    name: string;
    fullName: string;
    title: string;
    company: string;
    location: string;
    headline: string;
    tagline: string;
    yearsOfExperience: number;
  };
  ui: {
    tabs: TabInfo[];
    labels: {
      present: string;
      close: string;
      mainNav: string;
      impact: string;
      quickFacts: string;
      languages: string;
      education: string;
      findMeOnline: string;
      resume: string;
      contact: string;
      contactNote: string;
      email: string;
      sendEmail: string;
      copyEmail: string;
      copied: string;
      copyFailed: string;
      links: string;
      selectedWork: string;
      personalProjects: string;
      repository: string;
      demo: string;
      problem: string;
      approach: string;
      result: string;
      chalkboardTitle: string;
      skills: string;
      engagements: string;
      employers: string;
      previousProject: string;
      nextProject: string;
      projectPosition: string;
      previousRole: string;
      nextRole: string;
      certColumns: [string, string, string, string, string];
      verify: string;
      credentialId: string;
      issued: string;
      expires: string;
      notProvided: string;
      notFound: { title: string; body: string };
    };
    audio: { label: string; play: string; pause: string };
    hint: string;
    rotate: { title: string; body: string; dismiss: string };
    loading: string;
    plate: { cta: string; plain: string };
    privacy: string;
    updated: string;
    plainBack: string;
    credits: { music: string; musicUrl: string };
    meow: string[];
    projectsEmpty: { title: string; body: string };
  };
  about: {
    paragraphs: string[];
    impact: { value: number; prefix: string; suffix: string; label: string }[];
    quickFacts: { label: string; value: string }[];
    languages: string[];
    education: { degree: string; school: string; years: string; detail?: string }[];
  };
  skills: {
    chalkboard: string[];
    groups: { name: string; items: string[] }[];
  };
  experience: { companies: Company[] };
  projects: { caseStudies: CaseStudy[]; items: ProjectItem[] };
  certifications: { items: Certification[] };
  links: { items: LinkItem[]; resume: { label: string; file: string } };
}

export type HotspotAction =
  | { type: 'tab'; id: string; section?: string }
  | { type: 'audio-toggle' }
  | { type: 'download-resume' }
  | { type: 'easter-egg'; id: string }
  | { type: 'none' };

export interface Hotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  action: HotspotAction;
}

export interface HotspotConfig {
  stage: { aspect: string; navHeightPercent: number };
  hotspots: Hotspot[];
}
