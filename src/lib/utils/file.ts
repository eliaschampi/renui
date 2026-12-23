/** Format a finite byte count using binary units and one decimal place. */
export function formatFileSize(bytes: number): string {
	if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
	const units = ['B', 'KB', 'MB', 'GB', 'TB'];
	let index = Math.min(
		units.length - 1,
		Math.max(0, Math.floor(Math.log2(bytes) / 10))
	);
	let value = Number((bytes / 1024 ** index).toFixed(1));
	if (value >= 1024 && index < units.length - 1) {
		index += 1;
		value = Number((bytes / 1024 ** index).toFixed(1));
	}
	return `${value} ${units[index]}`;
}

/** The type a small tile has room for: `pdf`, `docx`. */
export function fileExtension(name: string): string | undefined {
	return /\.(\w{1,4})$/.exec(name)?.[1];
}
