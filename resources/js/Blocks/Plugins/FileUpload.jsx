
import { faFileArrowUp, faFolderOpen, faFont, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import TextareaAutosize from 'react-textarea-autosize';
import ReactSwitch from "react-switch";
import { Fragment } from "react";
import z from "zod";
import ValidationError from "./ValidationError";
import { useDropzone } from "react-dropzone";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { enqueueSnackbar } from "notistack";

export default class FileUpload {
    static title = "Caricamento di file"
    static icon = faFolderOpen
    static isForm = true
    static isFiles = true

    static getDefaultData() {
        return {
            title: '',
            subtitle: '',
            multiple: false,
            mandatory: false
        }
    }

    static validate = (item, formValue) => {
        if( item.mandatory ) {
            if( formValue?.length == 0 )
                throw new ValidationError(`Carica un file`)
        }
    }

    static mainElementEditable = ({ item, setItemValue }) => {

        return <div
            className="w-full"
            onPointerDown={(e) => e.stopPropagation()}>
            <input value={item.title} onChange={(e) => setItemValue('title', e.target.value)} className="w-full text-xl font-bold" placeholder="Domanda..." />
            <input value={item.subtitle} onChange={(e) => setItemValue('subtitle', e.target.value)} className="w-full" placeholder="Altri dettagli..." />
            <div className="flex flex-row">
                <ReactSwitch
                    height={14} width={28} className="m-2"
                    checked={item.mandatory} onChange={(newState) => setItemValue('mandatory', newState)}
                />
                <p>Obbligatorio</p>
            </div>
            <div className="flex flex-row">
                <ReactSwitch
                    height={14} width={28} className="m-2"
                    checked={item.multiple} onChange={(newState) => setItemValue('multiple', newState)}
                />
                <p>Permetti più file</p>
            </div>
        </div>
    }

    static mainElementReadOnly = ({ item, formValue, setFormValue }) => {
        const onDrop = acceptedFiles => {
            if (acceptedFiles.length == 0) return;

            if (item.multiple) {
                setFormValue([...formValue, ...acceptedFiles])
            } else {
                if (acceptedFiles.length != 1) {
                    enqueueSnackbar("Un solo file permesso", { variant: "error" })
                    return;
                }
                setFormValue(acceptedFiles)
            }

        }
        const { getRootProps, getInputProps } = useDropzone({ onDrop, multiple: item.multiple })

        return <div
            className="w-full">
            <div className="text-xl font-bold">{item.title}</div>
            <div>{item.subtitle}</div>
            {
                formValue?.map && formValue?.map((f, idx) =>
                    <div className="w-full flex flex-row items-center" key={idx}>
                        {f.name}
                        <div className="icon-button ml-2" onClick={() => setFormValue(formValue.toSpliced(idx,1))}><FontAwesomeIcon icon={faTrashCan} /></div>
                    </div>
                )
            }
            { (item.multiple || formValue?.length == 0 ) && <div {...getRootProps()} className="border-2 border-dashed rounded-md flex flex-col items-center py-2">
                <input {...getInputProps()} />
                <FontAwesomeIcon icon={faFileArrowUp} className="text-xl" />
                <div className="text-center text-sm">Trascina qui la ricevuta da caricare, o clicca per selezionarla dal pc.</div>
            </div> }
        </div>
    }
}