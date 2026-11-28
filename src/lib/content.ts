import { getCollection, type CollectionEntry } from 'astro:content';
import path from 'node:path';
import { CERTIFICATIONS } from '../data/certifications.ts';
import { EDUCATION } from '../data/education.ts';
import { EXPERIENCE } from '../data/experience.ts';
import { PROFILE } from '../data/profile.ts';
import { getContentMode } from '../data/site.ts';
import { STACK_GROUPS } from '../data/stack.ts';
import type { Locale } from '../i18n/locales.ts';
import {
  resolveAlternateProjectPath,
  type TranslatableProjectRef,
} from '../i18n/routes.ts';
import {
  assertContentIntegrity,
  type ProjectRecord,
} from './content-integrity.ts';

export type ProjectEntry = CollectionEntry<'projects'>;

const publicDir = path.resolve(process.cwd(), 'public');

let validatedPromise: Promise<readonly ProjectEntry[]> | null = null;

export function getProjectSlug(entry: Pick<ProjectEntry, 'id'>): string {
  const parts = entry.id.split('/');
  const slug = parts[1];
  if (parts.length !== 2 || !slug) {
    throw new Error(`Invalid project entry id "${entry.id}". Expected "<locale>/<slug>".`);
  }
  return slug;
}

function toProjectRecord(entry: ProjectEntry): ProjectRecord {
  return {
    id: entry.id,
    locale: entry.data.locale,
    translationKey: entry.data.translationKey,
    title: entry.data.title,
    summary: entry.data.summary,
    role: entry.data.role,
    year: entry.data.year,
    stack: entry.data.stack,
    featured: entry.data.featured,
    order: entry.data.order,
    cover: entry.data.cover,
    coverAlt: entry.data.coverAlt,
    privateRepo: entry.data.privateRepo,
    links: entry.data.links,
    seo: entry.data.seo,
    draft: entry.data.draft,
    body: entry.body ?? '',
  };
}

export async function getAllValidatedProjects(): Promise<readonly ProjectEntry[]> {
  if (!validatedPromise) {
    validatedPromise = (async () => {
      const entries = await getCollection('projects');
      const records = entries.map(toProjectRecord);
      assertContentIntegrity(
        records,
        {
          profile: PROFILE,
          experience: EXPERIENCE,
          education: EDUCATION,
          certifications: CERTIFICATIONS,
          stackGroups: STACK_GROUPS,
        },
        {
          contentMode: getContentMode(),
          publicDir,
        },
      );
      return entries;
    })();
  }

  return validatedPromise;
}

export async function getPublishedProjects(locale: Locale): Promise<readonly ProjectEntry[]> {
  const all = await getAllValidatedProjects();
  return all
    .filter((entry) => !entry.data.draft && entry.data.locale === locale)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getFeaturedProjects(locale: Locale): Promise<readonly ProjectEntry[]> {
  const published = await getPublishedProjects(locale);
  return published.filter((entry) => entry.data.featured);
}

export async function getOtherProjects(locale: Locale): Promise<readonly ProjectEntry[]> {
  const published = await getPublishedProjects(locale);
  return published.filter((entry) => !entry.data.featured);
}

export async function getAlternateProjectPathFor(entry: ProjectEntry): Promise<string> {
  const all = await getAllValidatedProjects();
  const refs: TranslatableProjectRef[] = all
    .filter((item) => !item.data.draft)
    .map((item) => ({
      locale: item.data.locale,
      slug: getProjectSlug(item),
      translationKey: item.data.translationKey,
    }));

  return resolveAlternateProjectPath(
    entry.data.translationKey,
    entry.data.locale,
    refs,
  );
}
