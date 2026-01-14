import {Button} from "primereact/button";
import {useNavigate} from "react-router";

const GoBack: React.FC<{ path?: string }> = ({ path }) => {
    const navigate = useNavigate();

    return (
        <Button
            icon="pi pi-arrow-left"
            text
            rounded
            aria-label="Retour"
            className="!text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-800 !w-9 !h-9"
            onClick={() => path ? navigate(path) : navigate(-1)}
        />
    );

}

export default GoBack;