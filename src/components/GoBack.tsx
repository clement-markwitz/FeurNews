import {Button} from "primereact/button";
import {useNavigate} from "react-router";
import React, {type JSX} from "react";

/**
 * A button component that navigates back to the previous page or to a specified path.
 *
 * @param path - (Optional) The path to navigate to. If not provided, navigates back to the previous page.
 * @returns {JSX.Element} The GoBack button component.
 */
const GoBack: React.FC<{ path?: string }> = ({ path }): JSX.Element => {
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