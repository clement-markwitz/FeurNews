import { useNavigate } from "react-router";
import React, {type JSX, useRef, useState} from "react";
import { register } from "../../services";
import { Toast } from 'primereact/toast';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Calendar } from 'primereact/calendar';
import { classNames } from 'primereact/utils';
import { Divider } from "primereact/divider";

/**
 * Props for the Register component.
 */
interface RegisterProps {
    /**
     * Function to set the authentication token.
     *
     * @param token - The new authentication token or null to clear it.
     */
    setToken: (token: string | null) => void;
}

/**
 * Register component that handles user registration.
 *
 * @param setToken - Function to update the authentication token.
 * @returns {JSX.Element} The Register component.
 */
const Register: React.FC<RegisterProps> = ({ setToken }): JSX.Element => {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const today = new Date();

    const [formData, setFormData] = useState({
        name: "",
        username: "",
        mail: "",
        password: "",
        birth_date: null as Date | null
    });

    const [errors, setErrors] = useState<any>({});

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|fr|net|org|edu|gov|io)$/;
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    const mediumPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,}$/;

    const validate = () => {
        let err: any = {};
        if (!formData.name.trim()) err.name = "Le nom complet est obligatoire.";
        if (!formData.username.trim()) {
            err.username = "Le nom d'utilisateur est requis";
        } else if (formData.username.length < 3 || formData.username.length > 50) {
            err.username = "Le nom d'utilisateur doit contenir entre 3 et 50 caractères";
        }
        if (!formData.mail.trim()) {
            err.mail = "L'email est requis";
        } else if (!emailRegex.test(formData.mail)) {
            err.mail = "L'email doit être valide (.com, .fr, .net, etc.)";
        }
        if (!formData.password.trim()) {
            err.password = "Le mot de passe est requis";
        } else if (!strongPasswordRegex.test(formData.password)) {
            err.password = "Le mot de passe doit contenir 8 caractères minimum, une majuscule, un chiffre et un caractère spécial (@$!%*?&).";
        }
        if (!formData.birth_date) {
            err.birth_date = "La date de naissance est requise.";
        } else if (formData.birth_date > today) {
            err.birth_date = "La date de naissance ne peut pas être après la date du jour.";
        }
        setErrors(err);
        return Object.keys(err).length === 0;
    };

    const onInputChange = (field: string, value: any) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            const newErrors = { ...errors };
            delete newErrors[field];
            setErrors(newErrors);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validate()) {
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Veuillez corriger les champs en rouge.', life: 3000 });
            return;
        }
        try {
            const payload = {
                ...formData,
                birth_date: formData.birth_date?.toISOString().split('T')[0]
            };
            const token = await register(payload as any);
            if (token) {
                toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Compte créé avec succès !', life: 3000 });
                setTimeout(() => { setToken(token); navigate("/"); }, 1500);
            }
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: 'Oups !', detail: error.message || "Erreur lors de l'inscription", life: 4000 });
            console.error("Erreur lors de l'inscription", error);
        }
    };

    const passwordHeader = <h6 className="mb-2 font-bold text-sm sm:text-base dark:text-gray-200">Prérequis du mot de passe :</h6>;

    const passwordFooter = (
        <>
            <Divider className="dark:border-gray-600" />
            <ul className="pl-4 ml-2 mt-0 line-height-3 text-xs sm:text-sm list-disc text-gray-600 dark:text-gray-300">
                <li>Au moins une majuscule</li>
                <li>Au moins une minuscule</li>
                <li>Au moins un chiffre</li>
                <li>Au moins un caractère spécial (@$!%*?&)</li>
                <li>Minimum 8 caractères</li>
            </ul>
        </>
    );

    const inputStyle = `
        w-full px-4 py-3 text-base rounded-lg transition-all duration-200 appearance-none
        
        bg-gray-50 text-gray-700 border border-gray-200 
        focus:bg-white focus:outline-none focus:border-[#e63946] focus:ring-1 focus:ring-[#e63946]
        
        dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700 
        dark:focus:bg-gray-950 dark:placeholder-gray-500
    `;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8 sm:px-0 transition-colors duration-300">
            <Toast ref={toast} />

            <div className="w-full max-w-md p-6 sm:p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:border dark:border-gray-700 transition-colors">

                {/* Title */}
                <h2 className="mb-6 sm:mb-8 text-2xl sm:text-3xl font-extrabold text-center text-[#1d3557] dark:text-white">
                    Rejoins <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e63946] to-[#fca311]">FeurNews</span>
                </h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <InputText
                            className={classNames(inputStyle, { 'p-invalid border-red-500': errors.name })}
                            value={formData.name}
                            placeholder="Nom complet"
                            onChange={(e) => onInputChange('name', e.target.value)}
                        />
                        {errors.name && <small className="ml-1 font-bold !text-red-600">{errors.name}</small>}
                    </div>

                    <div className="flex flex-col gap-1">
                        <InputText
                            className={classNames(inputStyle, { 'p-invalid border-red-500': errors.username })}
                            value={formData.username}
                            placeholder="Nom d'utilisateur"
                            onChange={(e) => onInputChange('username', e.target.value)}
                        />
                        {errors.username && <small className="ml-1 font-bold !text-red-600">{errors.username}</small>}
                    </div>

                    <div className="flex flex-col gap-1">
                        <InputText
                            className={classNames(inputStyle, { 'p-invalid border-red-500': errors.mail })}
                            value={formData.mail}
                            type="email"
                            placeholder="Adresse email"
                            onChange={(e) => onInputChange('mail', e.target.value)}
                        />
                        {errors.mail && <small className="ml-1 font-bold !text-red-600">{errors.mail}</small>}
                    </div>

                    <div className="flex flex-col gap-1">
                        <Calendar
                            className="w-full [&>input]:w-full"
                            inputClassName={classNames(inputStyle, { 'p-invalid border-red-500': errors.birth_date })}
                            value={formData.birth_date}
                            placeholder="Date de naissance"
                            onChange={(e) => onInputChange('birth_date', e.value)}
                            dateFormat="dd/mm/yy"
                            showIcon
                            maxDate={today}
                            touchUI={window.innerWidth < 768}
                        />
                        {errors.birth_date && <small className="ml-1 font-bold !text-red-600">{errors.birth_date}</small>}
                    </div>

                    <div className="flex flex-col gap-1">
                        <Password
                            className="w-full [&>input]:w-full"
                            inputClassName={classNames(inputStyle, { 'p-invalid border-red-500': errors.password })}
                            value={formData.password}
                            placeholder="Mot de passe"
                            onChange={(e) => onInputChange('password', e.target.value)}
                            feedback={true}
                            header={passwordHeader}
                            footer={passwordFooter}
                            toggleMask
                            mediumRegex={mediumPasswordRegex.source}
                            strongRegex={strongPasswordRegex.source}
                            promptLabel="Choisissez un mot de passe"
                            weakLabel="Faible"
                            mediumLabel="Moyen"
                            strongLabel="Fort"
                        />
                        {errors.password && <small className="ml-1 font-bold !text-red-600">{errors.password}</small>}
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3.5 mt-4 text-lg font-bold text-white transition-all transform rounded-lg bg-gradient-to-r from-[#e63946] to-[#fca311] cursor-pointer hover:opacity-90 active:scale-95 hover:-translate-y-0.5 shadow-md"
                    >
                        S'inscrire
                    </button>

                    <p className="mt-2 text-sm text-center text-gray-500 dark:text-gray-400">
                        Déjà un compte ? <span onClick={() => navigate("/login")} className="font-bold text-[#e63946] cursor-pointer hover:underline p-1">Se connecter</span>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;