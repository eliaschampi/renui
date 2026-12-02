import type { IconSource } from '../../utils/icons';
import type { RenColor } from '../config';

export interface StatCardProps {
	/** Card title */
	title: string;
	/** Numeric or string value to display */
	value: number | string;
	/** Icon component or registered icon name */
	icon: IconSource;
	/** Semantic color */
	color?: RenColor;
	/** Whether card shows hover effects */
	hoverable?: boolean;
	/** Optional link href */
	href?: string;
	/** Optional subtitle text */
	subtitle?: string;
	/** Additional CSS classes */
	class?: string;
}
