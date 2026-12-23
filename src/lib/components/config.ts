/**
 * Shared semantic scales. Motion has no JavaScript side: durations and curves
 * are the `--ren-duration-*` and `--ren-easing-*` tokens.
 */

export type RenSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type RenColor =
	'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
export type RenCompactSize = Extract<RenSize, 'sm' | 'md'>;
export type RenControlSize = Extract<RenSize, 'sm' | 'md' | 'lg'>;
export type RenDisplaySize = Extract<RenSize, 'sm' | 'md' | 'lg' | 'xl'>;
export type RenExtendedSize = Extract<
	RenSize,
	'xs' | 'sm' | 'md' | 'lg' | 'xl'
>;
