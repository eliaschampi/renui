import type {
	DriveDateFormatter,
	DriveFileType,
	DriveScope,
	DriveServeUrlResolver
} from '../../utils/drive';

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

export type DriveFilePreviewItem = Pick<
	DriveFileItem,
	'code' | 'name' | 'type' | 'size' | 'mime_type' | 'updated_at'
>;

export interface DriveFilePreviewProps<
	T extends DriveFilePreviewItem = DriveFilePreviewItem
> {
	open: boolean;
	file: T | null;
	ondownload?: (file: T) => void;
	formatDate?: DriveDateFormatter;
	serveUrl?: DriveServeUrlResolver;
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
