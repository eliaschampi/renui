import type { IconSource } from '../../utils/icons';
import type { Snippet } from 'svelte';
import type { CardProps } from '../Card';
import type { TitleColor } from '../Title/types';

export interface DashboardSectionProps extends Pick<
	CardProps,
	'spaced' | 'children' | 'footer' | 'class'
> {
	title: string;
	subtitle?: string;
	icon?: IconSource;
	titleColor?: TitleColor;
	actions?: Snippet;
}
