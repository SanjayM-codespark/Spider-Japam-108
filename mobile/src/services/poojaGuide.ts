/**
 * Step-by-step house pooja guides, shown on the days they are done.
 * Each carries its words in the app's other languages; the app picks when it draws.
 */
import {apiRequest, ApiError} from './api';
import {currentLanguage, t} from '../i18n';

type Lang = 'ta' | 'hi' | 'te' | 'ml';

export type GuideStep = {title: string; detail: string};

type GuideText = {
  title?: string;
  summary?: string;
  materials?: string[];
  steps?: GuideStep[];
};

/** A guide in the day's list. */
export type GuideBrief = {
  id: number;
  title: string;
  deity: string;
  summary: string;
  durationMinutes: number | null;
  translations: Partial<Record<Lang, {title?: string; summary?: string}>>;
};

export type PoojaGuide = {
  id: number;
  title: string;
  deity: string;
  summary: string;
  duration_minutes: number | null;
  materials: string[];
  steps: GuideStep[];
  bhajans: {
    id: number;
    title: string;
    translations: Partial<Record<Lang, {title?: string}>>;
  }[];
  translations: Partial<Record<Lang, GuideText>>;
};

const language = (): Lang | null => {
  const code = currentLanguage();
  return code === 'en' ? null : (code as Lang);
};

export const guideTitle = (guide: GuideBrief | PoojaGuide): string => {
  const l = language();
  return (l && guide.translations?.[l]?.title) || guide.title;
};

export const guideSummary = (guide: GuideBrief | PoojaGuide): string => {
  const l = language();
  return (l && guide.translations?.[l]?.summary) || guide.summary;
};

/** The guide's materials and steps in the app's language, falling back to English. */
export const guideBody = (guide: PoojaGuide): {materials: string[]; steps: GuideStep[]} => {
  const l = language();
  const other = l ? (guide.translations as Record<Lang, GuideText>)?.[l] : undefined;
  const sameSteps = other?.steps && other.steps.length === guide.steps.length;
  const sameMaterials = other?.materials && other.materials.length === guide.materials.length;
  return {
    materials: sameMaterials ? other!.materials! : guide.materials,
    steps: sameSteps ? other!.steps! : guide.steps,
  };
};

export const bhajanTitle = (bhajan: PoojaGuide['bhajans'][number]): string => {
  const l = language();
  return (l && bhajan.translations?.[l]?.title) || bhajan.title;
};

export const fetchPoojaGuide = async (id: number): Promise<PoojaGuide> => {
  const data = await apiRequest<{success: boolean; guide?: PoojaGuide; message?: string}>(
    `/pooja-guides/${encodeURIComponent(String(id))}`,
  );
  if (!data.success || !data.guide) {
    throw new ApiError('server', data.message || t('This guide could not be opened.'));
  }
  return data.guide;
};
