import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Rating } from 'primereact/rating';
import { getPostWithNotes } from '../services/api';
import type {PostWithNotes} from '../types/api';

const PostDetail: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState<PostWithNotes | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            getPostWithNotes(id)
                .then(data => {
                    setPost(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [id]);

    if (loading) return <div className="flex justify-center p-8"><i className="pi pi-spin pi-spinner text-2xl"></i></div>;
    if (!post) return <div className="text-center p-8">Post introuvable</div>;

    return (
        <div className="bg-white min-h-screen pb-10">
            <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-gray-100 p-3 flex items-center gap-4">
                <Button
                    icon="pi pi-arrow-left"
                    rounded text severity="secondary"
                    onClick={() => navigate(-1)}
                    aria-label="Retour"
                />
                <h2 className="text-xl font-bold">Post</h2>
            </div>

            <div className="p-4 border-b border-gray-100">
                <div className="flex gap-3 mb-3">
                    <Avatar icon="pi pi-user" size="large" shape="circle" className="bg-gray-200 text-gray-500" />
                    <div className="flex flex-col justify-center">
                        <span className="font-bold text-black">Utilisateur</span>
                        <span className="text-gray-500 text-sm">@{post.theme || 'Général'}</span>
                    </div>
                </div>

                <div className="text-xl text-gray-900 leading-normal whitespace-pre-wrap mb-4">
                    {post.text}
                </div>
                {post.images && post.images.length > 0 && (
                    <div className="flex flex-col gap-2 mb-4">
                        {post.images.map((img, idx) => (
                            <img key={idx} src={img} alt="Post content" className="w-full rounded-xl border border-gray-100" />
                        ))}
                    </div>
                )}

                <div className="text-gray-500 text-sm py-3 border-t border-gray-100 mt-2">
                    {post.notes?.length || 0} commentaire(s)
                </div>
            </div>
            <div className="">
                <h3 className="p-4 font-bold text-lg bg-gray-50/50 border-b border-gray-100">Réponses</h3>

                {(!post.notes || post.notes.length === 0) ? (
                    <div className="p-8 text-center text-gray-500">
                        Aucune note pour le moment.
                    </div>
                ) : (
                    post.notes.map((note, idx) => (
                        <div key={idx} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition">
                            <div className="flex gap-3">
                                <Avatar icon="pi pi-user" shape="circle" className="bg-gray-100 text-gray-400" />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <span className="font-bold text-sm">Utilisateur</span>
                                        {note.score !== null && (
                                            <Rating value={note.score} readOnly stars={5} cancel={false} className="text-yellow-500 text-xs" />
                                        )}
                                    </div>
                                    <div className="text-gray-800 mt-1 whitespace-pre-wrap">{note.comment}</div>
                                    {note.createdAt && (
                                        <div className="text-gray-400 text-xs mt-2">
                                            {new Date(note.createdAt).toLocaleDateString()}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PostDetail;