import type { Route } from './+types/terms';
import { pageMetadata } from '@/utils/metadata';
import { ROUTES } from '@/utils/constants';

export const meta: Route.MetaFunction = () => pageMetadata(ROUTES.terms);
export { default } from '@/pages/Terms';
