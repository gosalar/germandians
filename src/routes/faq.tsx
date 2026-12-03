import type { Route } from './+types/faq';
import { pageMetadata } from '@/utils/metadata';
import { ROUTES } from '@/utils/constants';

export const meta: Route.MetaFunction = () => pageMetadata(ROUTES.faq);

export { default } from '@/pages/Faq';
