
import { ProgressSpinner } from 'primereact/progressspinner';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { TabView, TabPanel } from 'primereact/tabview';

import 'primeicons/primeicons.css';
import type {UserDTO} from "../types/api.ts";
import {useEffect, useState} from "react";
import {getUser} from "../services/api.ts";
import {useParams} from "react-router";


const UserProfil:React.FC = () => {
    const {id }= useParams();
    const [user,setUser]=useState<UserDTO|null>(null);

    useEffect(() => {
        (async () => {
            try {
                const data = await getUser(id);
                setUser(data);
            } catch (e) {
                console.error(e);
            }
        })();
    }, []);

    if (!user) {
        return <ProgressSpinner />;
    }
    return (
        <div>
            {/* Header */}
            <div>
                <Button icon="pi pi-arrow-left" text aria-label="Retour" />
                <div>
                    <h2>{user.name}</h2>
                    <span>0 posts</span>
                </div>
            </div>

            {/* Bannière (vide pour l'instant) */}
            <div></div>

            {/* Zone Informations Utilisateur */}
            <div>
                <div>
                    <Avatar
                        image={user.avatarUrl}
                        size="xlarge"
                        shape="circle"
                        label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                    />
                </div>

                <div>
                    <h1>{user.name}</h1>
                    <p>@{user.username}</p>

                    <p>
                        {user.bio || "Aucune biographie."}
                    </p>

                    <div>
                        {user.address?.city && (
                            <span>
                                <i className="pi pi-map-marker"></i> {user.address.city}, {user.address.country}
                            </span>
                        )}
                        <br />
                        {user.birthDate && (
                            <span>
                                <i className="pi pi-calendar"></i> Né le {new Date(user.birthDate).toLocaleDateString()}
                            </span>
                        )}
                    </div>

                    <div>
                        <span><strong>142</strong> abonnements</span>
                        {' '}
                        <span><strong>3.5k</strong> abonnés</span>
                    </div>
                </div>
            </div>

            {/* Onglets */}
            <div>
                <TabView>
                    <TabPanel header="Posts">
                        <p>Aucun post pour le moment.</p>
                    </TabPanel>

                    <TabPanel header="Réponses">
                        <p>Aucune réponse.</p>
                    </TabPanel>

                    <TabPanel header="Médias">
                        <p>Aucun média.</p>
                    </TabPanel>

                    <TabPanel header="J'aime">
                        <p>Aucun like.</p>
                    </TabPanel>
                </TabView>
            </div>
        </div>
    );
}

export default UserProfil;