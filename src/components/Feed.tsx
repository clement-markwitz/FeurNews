import { useEffect, useRef, useState } from 'react';
import { Avatar } from "primereact/avatar";
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';

import type { PostsData, PostData } from "../types/api.ts";
import { getPosts, createPost } from "../services/api.ts";

const Feed = () => {

    const [posts, setPosts] = useState<PostsData>([]);
    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const toast = useRef<Toast>(null);
    const fileUploadRef = useRef<FileUpload>(null);
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        (async () => {
            try {
                const data = await getPosts();
                setPosts(Array.isArray(data) ? [...data].reverse() : data);
            } catch (error) {
                console.error("Erreur feed :", error);
            }
        }) ();
    }, []);

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    const onImageSelect = async (e: FileUploadSelectEvent) => {
        if (!e.files?.length) return;

        try {
            const base64Array = await Promise.all(e.files.map(fileToBase64));

            setSelectedImages(prev => [...prev, ...base64Array]);

            toast.current?.show({ severity: 'info', summary: 'Images ajoutées', detail: `${base64Array.length} images prêtes` });
            fileUploadRef.current?.clear();

        } catch (error) {
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Problème lors du chargement des images' });
            fileUploadRef.current?.clear();
        }
    };

    const removeImage = (indexToRemove: number) => {
        setSelectedImages(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handlePostSubmit = async () => {
        if (!text.trim() && selectedImages.length === 0) return;

        setLoading(true);

        const payload: PostData = {
            text: text,
            theme: theme || "Général",
            images: selectedImages,
            likedBy: []
        };

        try {
            await createPost(payload, token);

            setPosts([payload, ...posts]);

            toast.current?.show({ severity: 'success', summary: 'Publié !', detail: 'Votre post est en ligne.' });

            setText('');
            setTheme('');
            setSelectedImages([]);
            fileUploadRef.current?.clear();

        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de publier.' });
        } finally {
            setLoading(false);
        }
    };

    const renderImageGrid = (images: string[]) => {
        const count = images.length;
        if (count === 1) return <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in"><img src={images[0]} alt="Post" className="w-full h-auto object-cover max-h-[600px]" /></div>;
        if (count === 2) return <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in grid grid-cols-2 gap-1 h-[300px]">{images.map((src, i) => <div key={i} className="h-full overflow-hidden"><img src={src} className="w-full h-full object-cover" /></div>)}</div>;
        if (count === 3) return <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in grid grid-cols-2 gap-1 h-[300px]"><div className="row-span-2 h-full overflow-hidden"><img src={images[0]} className="w-full h-full object-cover" /></div><div className="flex flex-col gap-1 h-full"><div className="h-1/2 overflow-hidden"><img src={images[1]} className="w-full h-full object-cover" /></div><div className="h-1/2 overflow-hidden"><img src={images[2]} className="w-full h-full object-cover" /></div></div></div>;

        return (
            <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in grid grid-cols-3 gap-1">
                <div className="col-span-3 h-[300px] overflow-hidden"><img src={images[0]} className="w-full h-full object-cover" /></div>
                {images.slice(1, 4).map((src, i) => (
                    <div key={i} className="h-[120px] overflow-hidden relative">
                        <img src={src} className="w-full h-full object-cover" />
                        {i === 2 && count > 4 && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl backdrop-blur-sm">+{count - 4}</div>}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div>
            <Toast ref={toast} />
            <div className="flex justify-between sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-100 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
                <h2 className="text-xl font-bold text-black">Accueil</h2>
            </div>

            <div className="p-4 border-b border-gray-100 bg-white">
                <div className="flex gap-4">
                    <div className="flex-shrink-0">
                        <Avatar icon="pi pi-user" size="large" shape="circle" className="bg-gray-200 text-gray-500" />
                    </div>

                    <div className="flex-1 flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <i className="pi pi-tag text-primary text-gray-400"></i>
                            <InputText value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Thème (ex: Tech, News)" className="p-inputtext-sm border-none shadow-none text-primary font-bold p-0 w-full focus:ring-0" />
                        </div>

                        <InputTextarea value={text} onChange={(e) => setText(e.target.value)} rows={2} autoResize placeholder="Quoi de neuf ?!" className="w-full border-none shadow-none text-xl p-0 focus:ring-0" />

                        {selectedImages.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto py-2">
                                {selectedImages.map((img, i) => (
                                    <div key={i} className="relative w-20 h-20 flex-shrink-0">
                                        <img src={img} alt="Preview" className="w-full h-full object-cover rounded-lg border border-gray-200" />
                                        <button
                                            onClick={() => removeImage(i)}
                                            className="absolute -top-1 -right-1 bg-gray-800 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs cursor-pointer hover:bg-gray-600 transition"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-between items-center mt-2 border-t border-gray-50 pt-3">
                            <div className="flex gap-2">
                                <FileUpload
                                    mode="basic"
                                    ref={fileUploadRef}
                                    name="images[]"
                                    accept="image/*"
                                    maxFileSize={2000000}
                                    multiple
                                    auto={false}
                                    onSelect={onImageSelect}
                                    chooseLabel=" "
                                    chooseOptions={{
                                        icon: 'pi pi-image',
                                        className: 'p-button-rounded p-button-text p-button-secondary text-primary',
                                        iconOnly: true
                                    }}
                                    className="p-0 custom-upload-btn"
                                />
                            </div>
                            <Button label="Poster" className="border-none px-5 py-2 font-bold rounded-full text-sm" style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }} onClick={handlePostSubmit} loading={loading} disabled={!text.trim() && selectedImages.length === 0} />
                        </div>
                    </div>
                </div>
            </div>

            <div>
                {posts.map((post, index) => (
                    <div key={index} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
                        <div className="flex gap-4">
                            <div className="flex-shrink-0"><Avatar icon="pi pi-user" size="large" shape="circle" className="bg-gray-200 text-gray-500 hover:brightness-90 transition" /></div>
                            <div className="flex-1 min-w-0">
                                <div className="gap-2 mb-1">
                                    <span className="font-bold text-black hover:underline">Utilisateur -</span>
                                    <span className="text-gray-500 text-sm ml-auto px-2 py-0.5 bg-gray-100 rounded-full text-xs">{post.theme || "Général"}</span>
                                </div>
                                <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">{post.text}</p>
                                {post.images && post.images.length > 0 && renderImageGrid(post.images)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Feed;