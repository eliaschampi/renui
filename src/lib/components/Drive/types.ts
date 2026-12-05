import type { DriveFileType, DriveScope } from '../../utils/drive';

export interface DriveFileItem {
	code: string;
	scope: DriveScope;
	name: string;
	type: DriveFileType;
	size: number;
	tag?: string | null;
	mime_type: string | null;
	parent_code: string | null;
	user_code: string;
	deleted_at: string | null;
	created_at: string;
	updated_at: string;
}

export interface DriveFileViewProps {
	files: DriveFileItem[];
	selectedFiles: string[];
	isTrash?: boolean;
	onfileclick?: (file: DriveFileItem) => void;
	onfiledblclick?: (file: DriveFileItem) => void;
	onfilecontextmenu?: (event: MouseEvent, file: DriveFileItem) => void;
	onfiledragstart?: (event: DragEvent, file: DriveFileItem) => void;
	onfiledragend?: () => void;
	onfiledrop?: (event: DragEvent, file: DriveFileItem) => void;
}
