import { describe, it, expect } from 'vitest';
import { content } from '../../src/content';
import { loadDenylist } from '../denylist';

/**
 * The latest resume (Dec 2026) is the source of truth for the site, plus additions the author asked for after it
 * (marked below).  This file pins what the site says to what the
 * resume says, and records the few places where the site deliberately differs (client anonymity, no phone number).
 */
const SKILLS: Record<string, string[]> = {
  'Languages & Backend': [
    'Python',
    'SQL',
    'FastAPI',
    'Django (DRF)',
    'Flask',
    'Pydantic',
    'SQLAlchemy',
  ],
  'AI & LLM Engineering': [
    'Agentic Solution Architecture',
    'Context Engineering',
    'LLM Evals',
    'Guardrails',
    'GenAI Observability',
    'Claude',
    'Gemini',
    'OpenAI API',
  ],
  'APIs & Distributed Systems': [
    'RESTful APIs',
    'OpenAPI',
    'Protocol Buffers (Protobuf)',
    'Microservices',
    'Apache Kafka',
    'Redis',
    'AWS EventBridge',
  ],
  'Cloud (AWS)': ['Lambda', 'ECS', 'EKS', 'Fargate', 'EC2', 'API Gateway', 'S3'],
  'Databases & Data Engineering': [
    'PostgreSQL',
    'MySQL',
    'AWS Aurora',
    'DynamoDB',
    'MongoDB',
    'Snowflake',
    'Redshift Spectrum',
    'AWS Glue',
    'AWS Athena',
    'Apache Airflow',
    'dbt',
  ],
  'DevOps, Observability & Security': [
    'Docker',
    'Terraform',
    'Serverless Framework', // added by the author after the resume: infrastructure tooling, not a service
    'GitHub Actions',
    'Jenkins',
    'Datadog',
    'Splunk',
    'Prometheus',
    'HashiCorp Vault',
    'OAuth 2.0',
    'pytest',
  ],
};

const company = (id: string) => content.experience.companies.find((c) => c.id === id)!;
const allText = (id: string) => {
  const c = company(id);
  return [
    ...c.highlights,
    ...(c.stages ?? []).flatMap((s) => [s.summary, ...(s.highlights ?? [])]),
  ].join(' ');
};

describe('skills follow the resume, group by group', () => {
  it('has exactly the resume groups, in order', () => {
    expect(content.skills.groups.map((g) => g.name)).toEqual(Object.keys(SKILLS));
  });

  for (const [group, items] of Object.entries(SKILLS)) {
    it(`${group} lists the resume items`, () => {
      expect(content.skills.groups.find((g) => g.name === group)?.items).toEqual(items);
    });
  }
});

describe('chalkboard', () => {
  it("lists today's menu as chosen by the author", () => {
    expect(content.skills.chalkboard).toEqual([
      'Python',
      'Amazon Web Services',
      'PostgreSQL',
      'Event-Driven Architecture',
      'Infrastructure',
      'FastAPI',
    ]);
  });
});

describe('summary', () => {
  const about = content.about.paragraphs.join(' ');
  it('states the resume facts', () => {
    expect(content.profile.title).toBe('Senior Software Engineer');
    expect(about).toMatch(/7 years|seven years/);
    expect(about).toMatch(/four Anthropic Claude certifications/);
    expect(about).toMatch(/Evals/);
  });

  it('is short enough to read at a glance: one paragraph, no "now" list', () => {
    expect(content.about.paragraphs).toHaveLength(1);
    expect(about.length).toBeLessThanOrEqual(320);
    expect(content.about).not.toHaveProperty('now');
  });
});

describe('experience follows the resume bullet by bullet', () => {
  it('has the resume roles, employers, dates and places', () => {
    const rows = content.experience.companies.map((c) => [
      c.company,
      c.role,
      c.start,
      c.end,
      c.location,
    ]);
    expect(rows).toEqual([
      ['Tata Consultancy Services', 'Software Engineer', '2019-06', '2022-03', 'Mumbai, India'],
      [
        'Deloitte India (Offices of the US)',
        'Software Engineer',
        '2022-03',
        '2023-08',
        'Bengaluru, India',
      ],
      ['Pluralsight', 'Software Engineer 2', '2023-09', '2025-07', 'Bengaluru, India'],
      ['Thoughtworks', 'Senior Software Engineer', '2025-08', null, 'Hyderabad, India'],
    ]);
  });

  it('TCS: six bullets with the resume numbers', () => {
    expect(company('tcs').highlights).toHaveLength(6);
    const t = allText('tcs');
    for (const n of ['75%', '80%', '50%', '60%', '95%', '70%']) expect(t, n).toContain(n);
  });

  it('Deloitte: six bullets with the resume numbers', () => {
    expect(company('deloitte').highlights).toHaveLength(6);
    const t = allText('deloitte');
    for (const n of ['90%', '60%', '15 days to 2 minutes']) expect(t, n).toContain(n);
  });

  it('Pluralsight: six bullets, including 30+ APIs and 98% coverage', () => {
    expect(company('pluralsight').highlights).toHaveLength(6);
    const t = allText('pluralsight');
    for (const n of ['30', '98%', 'Swagger', 'Materialize', 'dbt']) expect(t, n).toContain(n);
  });

  it('Thoughtworks: one anonymised client engagement with the four resume bullets', () => {
    const stage = company('thoughtworks').stages!;
    expect(stage).toHaveLength(1);
    expect(stage[0].highlights).toHaveLength(4);
    const t = allText('thoughtworks');
    for (const n of [
      '33,000+',
      '90%',
      '18 reporting attributes',
      '6 AWS security posture metrics',
      'EventBridge',
      'TDD',
    ]) {
      expect(t, n).toContain(n);
    }
  });
});

describe('certifications and education follow the resume', () => {
  const certs = content.certifications.items;
  it('Anthropic issue dates', () => {
    const issued = (id: string) => certs.find((c) => c.id === id)?.issued;
    expect(issued('claude-architect-professional')).toBe('2026-11-01');
    expect(issued('claude-developer-professional')).toBe('2026-12-19');
    expect(issued('claude-architect-foundations')).toBe('2026-11-14');
    expect(issued('claude-developer-foundations')).toBe('2026-11-15');
  });

  it('AWS Cloud Practitioner was issued 31 Jul 2025', () => {
    expect(certs.find((c) => c.id === 'aws-cloud-practitioner')?.issued).toBe('2025-07-31');
  });

  it('lists exactly the resume certifications: four from Anthropic and AWS Cloud Practitioner', () => {
    expect(certs.map((c) => c.id).sort()).toEqual([
      'aws-cloud-practitioner',
      'claude-architect-foundations',
      'claude-architect-professional',
      'claude-developer-foundations',
      'claude-developer-professional',
    ]);
  });

  it('no longer mentions the API Designer certificate anywhere in the content', () => {
    expect(JSON.stringify(content)).not.toMatch(/API Designer|API Academy|155818569/i);
  });

  it('education lists the resume grades', () => {
    const [be, diploma] = content.about.education;
    expect(be.detail).toBe('CGPA 8.82');
    expect(diploma.detail).toBe('Aggregate 74.24%');
  });
});

describe('what the site must not take from the resume', () => {
  it('never contains a phone number, the client name or its product', () => {
    const all = JSON.stringify(content);
    expect(all).not.toMatch(/\+\d{1,3}[\s-]?\(?\d{2,5}\)?[\s-]?\d{3,5}[\s-]?\d{3,5}/); // +91-... style
    expect(all).not.toMatch(/(?<![\w-])\d{10}(?![\w-])/); // a bare 10-digit number
    expect(all).not.toMatch(/\bMSP\b|WAFR/i);
    for (const term of loadDenylist())
      expect(all.toLowerCase().includes(term), 'a denylisted word is in the content').toBe(false);
  });
});
