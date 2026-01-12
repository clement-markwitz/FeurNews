
/**
 * Represent a page
 */
export interface PageData {
    pageId: string;
    theme: string;
    images?: string[];
    userId?: string;
}

/**
 * Represent the data to create a page
 */
export interface CreatePageData {
    theme: string;
    images?: string[];
}