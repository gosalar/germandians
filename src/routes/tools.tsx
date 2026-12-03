import type { Route } from './+types/tools';
import { ROUTES } from '@/utils/constants';
import { pageMetadata } from '@/utils/metadata';

export const meta: Route.MetaFunction = () => pageMetadata(ROUTES.tools);

export { default } from '@/pages/Tools';
