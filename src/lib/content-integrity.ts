import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  CERTIFICATION_CATEGORIES,
  type CertificationEntry,
} from '../data/certifications.ts';
import type { EducationEntry } from '../data/education.ts';
import type { ExperienceEntry } from '../data/experience.ts';
import type { ProfileData } from '../data/profile.ts';
import type { ContentMode } from '../data/site.ts';
import type { StackGroup, StackGroupKey } from '../data/stack.ts';
import {
  REQUIRED_PROJECT_H2,
  hasPlaceholderToken,
  isAllowedMarkdownHref,
} from '../i18n/content-contract.ts';
import { parseIsoYearMonth } from '../i18n/format.ts';
import { LOCALES, type Locale } from '../i18n/locales.ts';

export interface ProjectRecord {
  readonly id: string;
  readonly locale: Locale;
  readonly translationKey: string;
  readonly title: string;
  readonly summary: string;
  readonly role: string;
  readonly year: number;
  readonly stack: readonly string[];
  readonly featured: boolean;
  readonly order: number;
  readonly cover?: unknown;
  readonly coverAlt?: string;
  readonly privateRepo?: boolean;
  readonly links: {
    readonly repo?: string;
    readonly demo?: string;
  };
  readonly seo?: {
    readonly title?: string;
    readonly description?: string;
  };
  readonly draft: boolean;
  readonly body: string;
}

export interface SiteDataBundle {
  readonly profile: ProfileData;
  readonly experience: readonly ExperienceEntry[];
  readonly education: readonly EducationEntry[];
  readonly certifications?: readonly CertificationEntry[];
  readonly stackGroups: readonly StackGroup[];
}

export interface IntegrityCheckOptions {
  readonly contentMode: ContentMode;
  readonly publicDir: string;
}

export interface IntegrityResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export interface RenderedHeading {
  readonly depth: number;
  readonly slug?: string;
  readonly text: string;
}

const PROJECT_ID_RE = /^(es|en)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const TRANSLATION_KEY_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUIRED_STACK_KEYS: readonly StackGroupKey[] = [
  'frontend',
  'backend',
  'databases',
  'tools',
];

export const MAX_CV_PDF_BYTES = 1_500_000;

const LOCAL_PATH_LEAK_RE =
  /(?:[A-Z]:\\Users\\|\/Users\/[a-zA-Z0-9._-]+\/|\/home\/[a-zA-Z0-9._-]+\/)/;

const PDF_METADATA_PLACEHOLDER_RE =
  /(?:CV Placeholder|Sustituir en Fase 8|Replace in Phase 8|\[PLACEHOLDER\])/i;

export function inspectPdfBuffer(
  buffer: Buffer,
  label: string,
  contentMode: ContentMode,
): readonly string[] {
  const errors: string[] = [];

  if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    errors.push(`${label}: file does not have a valid %PDF- header.`);
    return errors;
  }

  if (buffer.byteLength > MAX_CV_PDF_BYTES) {
    errors.push(
      `${label}: PDF size (${buffer.byteLength} bytes) exceeds budget of ${MAX_CV_PDF_BYTES} bytes (1.5 MB).`,
    );
  }

  const latin1 = buffer.toString('latin1');
  const leakMatch = LOCAL_PATH_LEAK_RE.exec(latin1);
  if (leakMatch) {
    errors.push(
      `${label}: PDF appears to leak a local filesystem path ("${leakMatch[0]}"). Strip PDF metadata before publishing.`,
    );
  }

  if (contentMode === 'final') {
    const placeholderMatch = PDF_METADATA_PLACEHOLDER_RE.exec(latin1);
    if (placeholderMatch) {
      errors.push(
        `${label}: Placeholder PDF content ("${placeholderMatch[0]}") is not allowed in final content mode.`,
      );
    }
    const sensitiveMetaMatch = /\/(?:Author|Creator|Producer)\s*\(([^)]+)\)/.exec(latin1);
    if (sensitiveMetaMatch && sensitiveMetaMatch[1]?.trim()) {
      errors.push(
        `${label}: PDF contains unstripped metadata field "${sensitiveMetaMatch[0]}". Strip private PDF metadata before publishing.`,
      );
    }
  }

  return errors;
}

function stripFencedCodeBlocks(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const kept: string[] = [];
  let inFence: string | null = null;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (inFence === null) {
      const openMatch = /^(```+|~~~+)/.exec(trimmed);
      if (openMatch && openMatch[1]) {
        inFence = openMatch[1][0] === '`' ? '`' : '~';
        continue;
      }
      kept.push(line);
    } else {
      const closeRe = inFence === '`' ? /^```+\s*$/ : /^~~~+\s*$/;
      if (closeRe.test(trimmed)) {
        inFence = null;
      }
    }
  }

  return kept.join('\n');
}

function stripInlineCodeSpans(text: string): string {
  return text.replace(/`[^`]*`/g, '');
}

export function extractMarkdownHeadings(
  markdown: string,
): readonly { readonly depth: number; readonly text: string }[] {
  const withoutCode = stripFencedCodeBlocks(markdown);
  const headings: { depth: number; text: string }[] = [];

  for (const line of withoutCode.split('\n')) {
    const match = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line.trim());
    if (match && match[1] && match[2]) {
      headings.push({
        depth: match[1].length,
        text: match[2].trim(),
      });
    }
  }

  return headings;
}

export function inspectMarkdownBody(
  markdown: string,
  locale: Locale,
  contextLabel: string,
): readonly string[] {
  const errors: string[] = [];
  const withoutFences = stripFencedCodeBlocks(markdown);
  const withoutCode = stripInlineCodeSpans(withoutFences);

  const headings = extractMarkdownHeadings(markdown);
  const h1Headings = headings.filter((h) => h.depth === 1);
  if (h1Headings.length > 0) {
    errors.push(
      `${contextLabel}: Markdown body must not include H1 headings (found "${h1Headings[0]?.text ?? ''}").`,
    );
  }

  const h2Texts = headings.filter((h) => h.depth === 2).map((h) => h.text);
  const expectedH2 = REQUIRED_PROJECT_H2[locale];
  const h2Matches =
    h2Texts.length === expectedH2.length &&
    expectedH2.every((expected, idx) => h2Texts[idx] === expected);

  if (!h2Matches) {
    errors.push(
      `${contextLabel}: H2 headings must be [${expectedH2.join(', ')}] in exact order; found [${h2Texts.join(', ')}].`,
    );
  }

  const rawHtmlTagRe = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?\/?>|<!--/;
  const rawHtmlMatch = rawHtmlTagRe.exec(withoutCode);
  if (rawHtmlMatch) {
    errors.push(
      `${contextLabel}: Raw HTML is prohibited in Markdown body (found "${rawHtmlMatch[0]}").`,
    );
  }

  const mdLinkRe = /!?\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+"[^"]*")?\s*\)/g;
  for (const match of withoutCode.matchAll(mdLinkRe)) {
    const rawHref = (match[1] ?? match[2] ?? '').trim();
    if (!isAllowedMarkdownHref(rawHref)) {
      errors.push(
        `${contextLabel}: Disallowed Markdown link destination "${rawHref}". Only https://, mailto:, /, or # are allowed.`,
      );
    }
  }

  const autolinkRe = /<([a-zA-Z][a-zA-Z0-9+.-]*:[^>\s]+)>/g;
  for (const match of withoutCode.matchAll(autolinkRe)) {
    const rawHref = (match[1] ?? '').trim();
    if (!isAllowedMarkdownHref(rawHref)) {
      errors.push(
        `${contextLabel}: Disallowed autolink scheme "${rawHref}".`,
      );
    }
  }

  return errors;
}

function assertHttpsUrl(url: string, label: string, errors: string[]): void {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') {
      errors.push(`${label}: URL "${url}" must use https://.`);
    }
  } catch {
    errors.push(`${label}: Invalid URL "${url}".`);
  }
}

function validateIsoRange(
  startDate: string,
  endDate: string | null,
  label: string,
  errors: string[],
): void {
  let start: { year: number; month: number } | null = null;
  try {
    start = parseIsoYearMonth(startDate);
  } catch (error) {
    errors.push(`${label}: ${(error as Error).message}`);
  }

  if (endDate !== null) {
    try {
      const end = parseIsoYearMonth(endDate);
      if (
        start &&
        (end.year < start.year || (end.year === start.year && end.month < start.month))
      ) {
        errors.push(`${label}: endDate "${endDate}" precedes startDate "${startDate}".`);
      }
    } catch (error) {
      errors.push(`${label}: ${(error as Error).message}`);
    }
  }
}

function checkNoPlaceholders(value: string, label: string, errors: string[]): void {
  const token = hasPlaceholderToken(value);
  if (token) {
    errors.push(`${label}: Placeholder token "${token}" is not allowed in final content mode.`);
  }
}

export function validateProjectsIntegrity(
  projects: readonly ProjectRecord[],
  contentMode: ContentMode,
): readonly string[] {
  const errors: string[] = [];
  const seenSlugsByLocale: Record<Locale, Set<string>> = {
    es: new Set(),
    en: new Set(),
  };

  for (const project of projects) {
    const label = `project(${project.id})`;
    const idMatch = PROJECT_ID_RE.exec(project.id);
    if (!idMatch || !idMatch[1] || !idMatch[2]) {
      errors.push(`${label}: id must follow "<locale>/<kebab-slug>" format.`);
    } else {
      const folderLocale = idMatch[1] as Locale;
      const slug = idMatch[2];
      if (project.locale !== folderLocale) {
        errors.push(
          `${label}: frontmatter locale "${project.locale}" does not match folder "${folderLocale}".`,
        );
      }
      if (seenSlugsByLocale[folderLocale].has(slug)) {
        errors.push(`${label}: duplicate slug "${slug}" in locale "${folderLocale}".`);
      }
      seenSlugsByLocale[folderLocale].add(slug);
    }

    if (!TRANSLATION_KEY_RE.test(project.translationKey)) {
      errors.push(`${label}: invalid translationKey "${project.translationKey}".`);
    }

    if (!project.links.repo && !project.links.demo && !project.privateRepo) {
      errors.push(
        `${label}: must define at least links.repo, links.demo, or privateRepo: true.`,
      );
    }
    if (project.privateRepo && project.links.repo) {
      errors.push(
        `${label}: privateRepo: true must not include links.repo (private repositories return 404).`,
      );
    }
    if (project.links.repo) {
      assertHttpsUrl(project.links.repo, `${label}.links.repo`, errors);
    }
    if (project.links.demo) {
      assertHttpsUrl(project.links.demo, `${label}.links.demo`, errors);
    }

    if (Boolean(project.cover) !== Boolean(project.coverAlt)) {
      errors.push(`${label}: cover and coverAlt must be provided together.`);
    }

    errors.push(...inspectMarkdownBody(project.body, project.locale, label));
  }

  const published = projects.filter((project) => !project.draft);
  const byKey = new Map<string, ProjectRecord[]>();

  for (const project of published) {
    const list = byKey.get(project.translationKey) ?? [];
    list.push(project);
    byKey.set(project.translationKey, list);
  }

  for (const [key, group] of byKey.entries()) {
    const esEntries = group.filter((p) => p.locale === 'es');
    const enEntries = group.filter((p) => p.locale === 'en');

    if (esEntries.length !== 1 || enEntries.length !== 1) {
      errors.push(
        `translationKey("${key}"): expected exactly 1 es and 1 en published entry, found es=${esEntries.length}, en=${enEntries.length}.`,
      );
      continue;
    }

    const es = esEntries[0];
    const en = enEntries[0];
    if (!es || !en) {
      continue;
    }

    if (es.featured !== en.featured) {
      errors.push(
        `translationKey("${key}"): featured mismatch between es (${es.featured}) and en (${en.featured}).`,
      );
    }
    if (Boolean(es.privateRepo) !== Boolean(en.privateRepo)) {
      errors.push(
        `translationKey("${key}"): privateRepo mismatch between es (${Boolean(es.privateRepo)}) and en (${Boolean(en.privateRepo)}).`,
      );
    }
    if (es.order !== en.order) {
      errors.push(
        `translationKey("${key}"): order mismatch between es (${es.order}) and en (${en.order}).`,
      );
    }
    if (es.year !== en.year) {
      errors.push(
        `translationKey("${key}"): year mismatch between es (${es.year}) and en (${en.year}).`,
      );
    }

    const sameStack =
      es.stack.length === en.stack.length &&
      es.stack.every((item, idx) => item === en.stack[idx]);
    if (!sameStack) {
      errors.push(
        `translationKey("${key}"): stack mismatch between es [${es.stack.join(', ')}] and en [${en.stack.join(', ')}].`,
      );
    }
  }

  for (const locale of LOCALES) {
    const localePublished = published.filter((p) => p.locale === locale);
    const seenOrders = new Set<number>();
    for (const p of localePublished) {
      if (seenOrders.has(p.order)) {
        errors.push(`locale("${locale}"): duplicate order ${p.order} in project "${p.id}".`);
      }
      seenOrders.add(p.order);
    }

    const featuredCount = localePublished.filter((p) => p.featured).length;
    if (localePublished.length >= 3 && featuredCount !== 3) {
      errors.push(
        `locale("${locale}"): expected exactly 3 featured published projects when >=3 exist, found ${featuredCount}.`,
      );
    }
  }

  if (contentMode === 'final') {
    for (const project of published) {
      const label = `project(${project.id})`;
      checkNoPlaceholders(project.title, `${label}.title`, errors);
      checkNoPlaceholders(project.summary, `${label}.summary`, errors);
      checkNoPlaceholders(project.role, `${label}.role`, errors);
      if (project.links.repo) {
        checkNoPlaceholders(project.links.repo, `${label}.links.repo`, errors);
      }
      if (project.links.demo) {
        checkNoPlaceholders(project.links.demo, `${label}.links.demo`, errors);
      }
      if (project.seo?.title) {
        checkNoPlaceholders(project.seo.title, `${label}.seo.title`, errors);
      }
      if (project.seo?.description) {
        checkNoPlaceholders(project.seo.description, `${label}.seo.description`, errors);
      }
      if (project.coverAlt) {
        checkNoPlaceholders(project.coverAlt, `${label}.coverAlt`, errors);
      }
      checkNoPlaceholders(project.body, `${label}.body`, errors);
    }
  }

  return errors;
}

export function validateSiteDataIntegrity(
  data: SiteDataBundle,
  options: IntegrityCheckOptions,
): readonly string[] {
  const errors: string[] = [];
  const { profile, experience, education, certifications = [], stackGroups } = data;

  if (!profile.name.trim()) {
    errors.push('profile.name must not be empty.');
  }
  if (!EMAIL_RE.test(profile.email)) {
    errors.push(`profile.email "${profile.email}" is not a valid email address.`);
  }
  assertHttpsUrl(profile.githubUrl, 'profile.githubUrl', errors);
  assertHttpsUrl(profile.linkedinUrl, 'profile.linkedinUrl', errors);

  for (const locale of LOCALES) {
    if (!profile.role[locale].trim()) {
      errors.push(`profile.role.${locale} must not be empty.`);
    }
    if (!profile.heroLead[locale].trim()) {
      errors.push(`profile.heroLead.${locale} must not be empty.`);
    }
    if (!profile.valueProposition[locale].trim()) {
      errors.push(`profile.valueProposition.${locale} must not be empty.`);
    }
    if (!profile.location[locale].trim()) {
      errors.push(`profile.location.${locale} must not be empty.`);
    }
    if (!profile.availability[locale].trim()) {
      errors.push(`profile.availability.${locale} must not be empty.`);
    }

    const cvPath = profile.cv[locale];
    if (!cvPath.startsWith('/cv/') || !cvPath.endsWith('.pdf')) {
      errors.push(`profile.cv.${locale} ("${cvPath}") must point to /cv/<file>.pdf.`);
    } else {
      const diskPath = path.join(options.publicDir, cvPath.slice(1));
      if (!existsSync(diskPath)) {
        errors.push(`profile.cv.${locale}: missing PDF file on disk at "${diskPath}".`);
      } else {
        errors.push(
          ...inspectPdfBuffer(
            readFileSync(diskPath),
            `profile.cv.${locale} (${cvPath})`,
            options.contentMode,
          ),
        );
      }
    }
  }

  if (profile.coreStack.length < 3) {
    errors.push('profile.coreStack must contain at least 3 technologies.');
  }

  const expIds = new Set<string>();
  if (experience.length === 0) {
    errors.push('experience must contain at least one entry.');
  }
  for (const item of experience) {
    const label = `experience(${item.id})`;
    if (expIds.has(item.id)) {
      errors.push(`${label}: duplicate id.`);
    }
    expIds.add(item.id);
    if (!item.company.trim()) {
      errors.push(`${label}: company must not be empty.`);
    }
    validateIsoRange(item.startDate, item.endDate, label, errors);
    for (const locale of LOCALES) {
      if (!item.role[locale].trim()) {
        errors.push(`${label}.role.${locale} must not be empty.`);
      }
      if (!item.location[locale].trim()) {
        errors.push(`${label}.location.${locale} must not be empty.`);
      }
      if (!item.summary[locale].trim()) {
        errors.push(`${label}.summary.${locale} must not be empty.`);
      }
      if (item.highlights[locale].length === 0) {
        errors.push(`${label}.highlights.${locale} must contain at least one item.`);
      }
    }
    if (item.highlights.es.length !== item.highlights.en.length) {
      errors.push(
        `${label}: highlights parity mismatch (es=${item.highlights.es.length}, en=${item.highlights.en.length}).`,
      );
    }
    if (item.stack.length === 0) {
      errors.push(`${label}: stack must not be empty.`);
    }
  }

  const eduIds = new Set<string>();
  if (education.length === 0) {
    errors.push('education must contain at least one entry.');
  }
  for (const item of education) {
    const label = `education(${item.id})`;
    if (eduIds.has(item.id)) {
      errors.push(`${label}: duplicate id.`);
    }
    eduIds.add(item.id);
    validateIsoRange(item.startDate, item.endDate, label, errors);
    for (const locale of LOCALES) {
      if (!item.institution[locale].trim()) {
        errors.push(`${label}.institution.${locale} must not be empty.`);
      }
      if (!item.degree[locale].trim()) {
        errors.push(`${label}.degree.${locale} must not be empty.`);
      }
      if (!item.details[locale].trim()) {
        errors.push(`${label}.details.${locale} must not be empty.`);
      }
    }
  }

  const foundStackKeys = new Set<StackGroupKey>();
  for (const group of stackGroups) {
    if (foundStackKeys.has(group.key)) {
      errors.push(`stackGroups: duplicate group key "${group.key}".`);
    }
    foundStackKeys.add(group.key);
    for (const locale of LOCALES) {
      if (!group.label[locale].trim()) {
        errors.push(`stackGroups(${group.key}).label.${locale} must not be empty.`);
      }
    }
    if (group.items.length === 0) {
      errors.push(`stackGroups(${group.key}).items must not be empty.`);
    }
  }
  for (const key of REQUIRED_STACK_KEYS) {
    if (!foundStackKeys.has(key)) {
      errors.push(`stackGroups: missing required group "${key}".`);
    }
  }

  const certIds = new Set<string>();
  for (const cert of certifications) {
    const label = `certifications(${cert.id})`;
    if (certIds.has(cert.id)) {
      errors.push(`${label}: duplicate id.`);
    }
    certIds.add(cert.id);
    if (!cert.issuer.trim()) {
      errors.push(`${label}: issuer must not be empty.`);
    }
    if (!CERTIFICATION_CATEGORIES.includes(cert.category)) {
      errors.push(`${label}: invalid category "${String(cert.category)}".`);
    }
    validateIsoRange(cert.issueDate, cert.expirationDate ?? null, label, errors);
    if (cert.credentialUrl) {
      assertHttpsUrl(cert.credentialUrl, `${label}.credentialUrl`, errors);
    }
    if (cert.pdfUrl) {
      const validCertPdfPath = /^\/certificates\/[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/.test(cert.pdfUrl);
      if (!validCertPdfPath) {
        errors.push(
          `${label}.pdfUrl ("${cert.pdfUrl}") must point to /certificates/<kebab-slug>.pdf.`,
        );
      } else {
        const diskPath = path.join(options.publicDir, cert.pdfUrl.slice(1));
        if (!existsSync(diskPath)) {
          errors.push(`${label}.pdfUrl: missing PDF file on disk at "${diskPath}".`);
        } else {
          errors.push(
            ...inspectPdfBuffer(
              readFileSync(diskPath),
              `${label}.pdfUrl (${cert.pdfUrl})`,
              options.contentMode,
            ),
          );
        }
      }
    }
    if (cert.skills.length === 0) {
      errors.push(`${label}: skills must not be empty.`);
    }
    for (const locale of LOCALES) {
      if (!cert.title[locale].trim()) {
        errors.push(`${label}.title.${locale} must not be empty.`);
      }
      if (cert.summary && !cert.summary[locale].trim()) {
        errors.push(`${label}.summary.${locale} must not be empty when summary is defined.`);
      }
    }
  }

  if (options.contentMode === 'final') {
    checkNoPlaceholders(profile.name, 'profile.name', errors);
    checkNoPlaceholders(profile.email, 'profile.email', errors);
    checkNoPlaceholders(profile.githubUrl, 'profile.githubUrl', errors);
    checkNoPlaceholders(profile.linkedinUrl, 'profile.linkedinUrl', errors);
    for (const locale of LOCALES) {
      checkNoPlaceholders(profile.role[locale], `profile.role.${locale}`, errors);
      checkNoPlaceholders(profile.heroLead[locale], `profile.heroLead.${locale}`, errors);
      checkNoPlaceholders(
        profile.valueProposition[locale],
        `profile.valueProposition.${locale}`,
        errors,
      );
      checkNoPlaceholders(profile.location[locale], `profile.location.${locale}`, errors);
      checkNoPlaceholders(profile.availability[locale], `profile.availability.${locale}`, errors);
    }
    for (const item of experience) {
      checkNoPlaceholders(item.company, `experience(${item.id}).company`, errors);
      for (const locale of LOCALES) {
        checkNoPlaceholders(item.summary[locale], `experience(${item.id}).summary.${locale}`, errors);
        for (const h of item.highlights[locale]) {
          checkNoPlaceholders(h, `experience(${item.id}).highlights.${locale}`, errors);
        }
      }
    }
    for (const item of education) {
      for (const locale of LOCALES) {
        checkNoPlaceholders(
          item.institution[locale],
          `education(${item.id}).institution.${locale}`,
          errors,
        );
        checkNoPlaceholders(item.degree[locale], `education(${item.id}).degree.${locale}`, errors);
        checkNoPlaceholders(item.details[locale], `education(${item.id}).details.${locale}`, errors);
      }
    }
    for (const cert of certifications) {
      const label = `certifications(${cert.id})`;
      checkNoPlaceholders(cert.issuer, `${label}.issuer`, errors);
      if (cert.credentialId) {
        checkNoPlaceholders(cert.credentialId, `${label}.credentialId`, errors);
      }
      if (cert.credentialUrl) {
        checkNoPlaceholders(cert.credentialUrl, `${label}.credentialUrl`, errors);
      }
      if (cert.pdfUrl) {
        checkNoPlaceholders(cert.pdfUrl, `${label}.pdfUrl`, errors);
      }
      for (const locale of LOCALES) {
        checkNoPlaceholders(cert.title[locale], `${label}.title.${locale}`, errors);
        if (cert.summary) {
          checkNoPlaceholders(cert.summary[locale], `${label}.summary.${locale}`, errors);
        }
      }
    }
  }

  return errors;
}

export function validateAllContent(
  projects: readonly ProjectRecord[],
  data: SiteDataBundle,
  options: IntegrityCheckOptions,
): IntegrityResult {
  const errors = [
    ...validateProjectsIntegrity(projects, options.contentMode),
    ...validateSiteDataIntegrity(data, options),
  ];
  return {
    ok: errors.length === 0,
    errors,
  };
}

export function validateRenderedProjectHeadings(
  headings: readonly RenderedHeading[],
  locale: Locale,
  contextLabel: string,
): readonly string[] {
  const errors: string[] = [];

  const h1Headings = headings.filter((h) => h.depth === 1);
  if (h1Headings.length > 0) {
    errors.push(
      `${contextLabel}: Rendered Markdown must not include H1 headings (found "${h1Headings[0]?.text ?? ''}").`,
    );
  }

  const h2Texts = headings.filter((h) => h.depth === 2).map((h) => h.text.trim());
  const expectedH2 = REQUIRED_PROJECT_H2[locale];
  const matches =
    h2Texts.length === expectedH2.length &&
    expectedH2.every((expected, idx) => h2Texts[idx] === expected);

  if (!matches) {
    errors.push(
      `${contextLabel}: Rendered H2 headings must be [${expectedH2.join(', ')}] in exact order; found [${h2Texts.join(', ')}].`,
    );
  }

  return errors;
}

export function assertRenderedProjectHeadings(
  headings: readonly RenderedHeading[],
  locale: Locale,
  contextLabel: string,
): void {
  const errors = validateRenderedProjectHeadings(headings, locale, contextLabel);
  if (errors.length > 0) {
    throw new Error(
      `Rendered heading check failed for ${contextLabel}:\n- ${errors.join('\n- ')}`,
    );
  }
}

export function assertContentIntegrity(
  projects: readonly ProjectRecord[],
  data: SiteDataBundle,
  options: IntegrityCheckOptions,
): void {
  const result = validateAllContent(projects, data, options);
  if (!result.ok) {
    throw new Error(
      `Content integrity check failed with ${result.errors.length} error(s):\n- ${result.errors.join('\n- ')}`,
    );
  }
}
