import { createPortal } from "react-dom";
import EmptyDialog from './EmptyDialog';
import { useState } from "react";
import { faFaceSmile, faHeart, faSmile } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function SuccessDialog({ inside }) {
    const [open, setOpen] = useState(true);

    return <EmptyDialog open={open} onClose={() => setOpen(false)}>
        <span className="w-full text-center">
            <FontAwesomeIcon icon={faFaceSmile} className="text-8xl rounded-2xl" />
        </span>
        <div className="w-full text-center py-8">
            <b>{inside}</b>
        </div>
        <div className="self-center button" onClick={() => setOpen(false)}>
            Ok
            <FontAwesomeIcon icon={faHeart} className="pl-2" />
        </div>
    </EmptyDialog>
}