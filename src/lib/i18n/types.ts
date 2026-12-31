/**
 * Built-in copy for RenUI components. Keys are grouped by owner; shared verbs
 * come first. Messages that interpolate values are functions.
 */
export interface RenMessages {
	// Shared
	close: string;
	cancel: string;
	clear: string;
	search: string;
	loading: string;
	noData: string;
	noResults: string;
	/** Fallback accessible name for option groups (SegmentedControl, ToggleGroup) */
	options: string;

	// Feedback and surfaces
	alertDismiss: string;
	notificationDismiss: string;
	/** Accessible name of the toast region */
	notifications: string;
	chipRemove: string;
	dialog: string;
	dialogClose: string;
	emptyTitle: string;
	imageError: string;
	progress: string;

	// ErrorState (titles exclude the status code)
	errorBadRequestKicker: string;
	errorBadRequestTitle: string;
	errorBadRequestDescription: string;
	errorNotFoundKicker: string;
	errorNotFoundTitle: string;
	errorNotFoundDescription: string;
	errorServerKicker: string;
	errorServerTitle: string;
	errorServerDescription: string;
	errorBack: string;
	errorHome: string;
	errorRetry: string;

	// Identity
	avatar: string;
	/** Accessible summary of an avatar group */
	avatarGroup: (count: number) => string;
	/** Fallback name when a person row has no name (UserInfo) */
	unnamed: string;

	// Forms
	numberDecrease: string;
	numberIncrease: string;
	selectPlaceholder: string;
	selectEmpty: string;
	selectLoading: string;
	selectClear: string;
	selectOpen: string;
	selectClose: string;
	slider: string;
	datePlaceholder: string;
	dateRangePlaceholder: string;
	monthPlaceholder: string;
	monthRangePlaceholder: string;
	timePlaceholder: string;
	calendarPrevious: string;
	calendarNext: string;
	calendarPreviousYear: string;
	calendarNextYear: string;
	calendarMonth: string;
	calendarYear: string;
	fileUploadTitle: string;
	fileUploadHint: string;
	fileUploadAddMore: string;
	fileUploadList: string;
	fileUploadRemove: (name: string) => string;
	fileUploadMaxSize: (size: string) => string;
	/** FileUpload rejection for a file outside `accept` */
	fileUploadType: (name: string) => string;
	/** RemoteSelect hint before the minimum query length is reached */
	selectMinQuery: (count: number) => string;
	/** RemoteSelect fallback when a search request fails */
	selectSearchError: string;

	// Data
	tableSelectAll: string;
	tableSelectRow: (row: number) => string;
	pagination: string;
	paginationPrevious: string;
	paginationNext: string;
	paginationPage: (page: number) => string;
	/** "Showing 1–10 of 42" */
	paginationRange: (from: number, to: number, total: number) => string;
	/** "Page 2 of 5" — compact pagination status */
	paginationStatus: (page: number, pages: number) => string;
	chart: string;
	chartBar: string;
	chartDonut: string;
	chartSeries: string;
	chartEmpty: string;

	// Navigation and overlays
	tabs: string;
	contextMenu: string;
	navigation: string;
	skipToContent: string;
	pageActions: string;
	pageSidebarTitle: string;
	pageSidebarClose: string;
	workspacePanels: string;
	workspaceResize: (panel: string) => string;

	// Conversation
	messages: string;
	messagesLatest: string;
	messagesLoadingEarlier: string;
}

/** Copy for the Drive workspace (`@renui/svelte/drive`). */
export interface RenDriveMessages {
	driveFolder: string;
	driveImage: string;
	driveVideo: string;
	driveAudio: string;
	driveDocument: string;
	driveArchive: string;
	driveFile: string;
	driveNameRequired: string;
	driveNameTooLong: (max: number) => string;
	driveNameInvalid: string;
	driveNameInvalidChars: string;
	driveTagFavorite: string;
	driveTagHighlight: string;
	driveTagWork: string;
	driveTagPersonal: string;
	driveRecent: string;
	driveRecentHint: string;
	driveHeavy: string;
	driveHeavyHint: string;
	driveTrash: string;
	driveTrashHint: string;
	driveNavigation: string;
	driveStorage: string;
	driveStorageUsage: (used: string, total: string) => string;
	driveMyDrive: string;
	driveMyDriveHint: string;
	driveScopeLabel: string;
	driveScopeShared: string;
	driveScopeSharedHint: string;
	driveScopePrivate: string;
	driveScopePrivateHint: string;
	driveColumnName: string;
	driveColumnType: string;
	driveColumnSize: string;
	driveColumnModified: string;
	drivePreview: string;
	driveNoSelection: string;
	drivePreviewUnavailable: string;
	drivePreviewFailed: string;
	driveOpenInNewTab: string;
	driveDownload: string;
	driveUploadTitle: string;
	/** Upload button label; `count` is the number of queued files */
	driveUpload: (count: number) => string;
	driveUploadHint: (maxSize: string, optimizeAbove: string) => string;
	driveUploadEmptyFile: (name: string) => string;
	driveUploadTooLarge: (name: string, maxSize: string) => string;
	driveUploadUnavailable: string;
	driveUploadFailed: string;
}

/** App-level locale configuration passed to `setRenLocale`. */
export interface RenLocaleOptions {
	/** BCP 47 tag for number and date formatting. @default 'en-US' */
	locale?: string;
	/** ISO 4217 code for currency formatting. @default 'USD' */
	currency?: string;
	/**
	 * IANA time zone for date-times. Set it when pages render on the server:
	 * unset, the server and the browser format in their own zones, so the
	 * hydrated text can differ (and dates near midnight shift a day).
	 */
	timeZone?: string;
	/**
	 * The instant that counts as now. Set it where the server and the browser
	 * draw the same thing: each has a clock of its own. @default the clock
	 */
	now?: Date;
	/** Copy overrides; missing keys fall back to English */
	messages?: Partial<RenMessages & RenDriveMessages>;
}

/** Formatting settings shared by locale-aware helpers. */
export interface RenFormatLocale {
	locale: string;
	currency: string;
	timeZone?: string;
}

/** What `useRenLocale` returns; read fields during render to stay reactive. */
export interface RenLocale<
	T extends object = RenMessages
> extends RenFormatLocale {
	readonly now?: Date;
	readonly t: T;
}
