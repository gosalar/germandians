import { isValidIsoDate, isValidProgrammeUrl, type ApplicationRoute, type DocumentStatus } from '@/utils/applicationPlan';

import { APPLICATION_PLAN_COPY } from './data';

export interface ProgrammeDraftValues {
  name: string;
  university: string;
  url: string;
  route: ApplicationRoute;
}

export interface DateDraftValues {
  date: string;
  label: string;
}

export interface DocumentDraftValues {
  label: string;
  status: DocumentStatus;
}

export const INITIAL_PROGRAMME_VALUES: ProgrammeDraftValues = {
  name: '',
  university: '',
  url: '',
  route: 'direct',
};

export const PROGRAMME_VALIDATE = {
  name: (value: string) => (value.trim() ? null : APPLICATION_PLAN_COPY.form.nameError),
  university: (value: string) => (value.trim() ? null : APPLICATION_PLAN_COPY.form.universityError),
  url: (value: string) => (isValidProgrammeUrl(value) ? null : APPLICATION_PLAN_COPY.form.urlError),
};

export const DATE_VALIDATE = {
  date: (value: string) => (isValidIsoDate(value) ? null : APPLICATION_PLAN_COPY.dates.dateError),
  label: (value: string) => (value.trim() ? null : APPLICATION_PLAN_COPY.dates.labelError),
};

export const DOCUMENT_VALIDATE = {
  label: (value: string) => (value.trim() ? null : APPLICATION_PLAN_COPY.documents.itemError),
};
