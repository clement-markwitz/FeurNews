/**
 * Represent a post
 */
export interface PostData {
    postId: string;
    text: string;
    theme: string;
    images?: string[];
    likedBy?: string[];
    userId?: string;
}

/**
 * Represent a list of posts
 */
export type PostsData = PostData[];

// === Notes ===

/**
 * Represent a note
 */
export interface NoteDTO {
    score: number;
    comment: string;
    createdAt?: string;
}

/**
 * Represent a post with notes
 */
export interface PostWithNotes {
    text: string;
    theme: string;
    images: string[];
    notes: NoteDTO[];
}
