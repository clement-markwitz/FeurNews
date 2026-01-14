import type {JSX} from "react";

/**
 * Component to display post images in different layouts based on the number of images.
 *
 * @param images - An array of image URLs to be displayed.
 * @returns {JSX.Element | null} The PostImages component or null if no images are provided.
 */
const PostImages = ({ images }: { images: string[] }): JSX.Element | null => {
    const count = images.length;
    if (count === 0) return null;
    const imgClass = "absolute inset-0 w-full h-full object-cover hover:opacity-95 cursor-pointer transition-opacity";

    // 1 image
    if (count === 1) {
        return (
            <div className="mt-3 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
                <img src={images[0]} alt="Post" className="w-full h-auto max-h-[400px] object-cover hover:opacity-95 cursor-pointer" />
            </div>
        );
    }

    // 2 images
    if (count === 2) {
        return (
            <div className="mt-3 flex gap-0.5 h-64 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800">
                {images.map((src, i) => (
                    <div key={i} className="w-1/2 relative h-full"><img src={src} className={imgClass} alt="Post 1"/></div>
                ))}
            </div>
        );
    }

    // 3 images
    if (count === 3) {
        return (
            <div className="mt-3 flex gap-0.5 h-64 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800">
                <div className="w-1/2 relative h-full"><img src={images[0]} alt="Post 1" className={imgClass} /></div>
                <div className="w-1/2 flex flex-col gap-0.5 h-full">
                    <div className="relative h-1/2 w-full"><img src={images[1]} className={imgClass} alt="Post 2"/></div>
                    <div className="relative h-1/2 w-full"><img src={images[2]} className={imgClass} alt="Post 3"/></div>
                </div>
            </div>
        );
    }

    // 4+ images
    return (
        <div className="mt-3 grid grid-cols-2 gap-0.5 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800">
            {images.slice(0, 4).map((src, i) => (
                <div key={i} className="relative w-full h-36">
                    <img src={src} className={imgClass} alt="Post"/>
                    {i === 3 && count > 4 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl pointer-events-none">+{count - 4}</div>
                    )}
                </div>
            ))}
        </div>
    );
}

export default PostImages;