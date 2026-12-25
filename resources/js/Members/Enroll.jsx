import { Head, useForm } from "@inertiajs/react";
import Backdrop from "../Layout/Backdrop";
import SmartSelect from "../Libs/SmartSelect";
import { useDropzone } from "react-dropzone";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileArrowUp, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { enqueueSnackbar } from "notistack";
import TextareaAutosize from 'react-textarea-autosize';

export default function Enroll() {
    const { data, setData, processing, errors, post } = useForm({
        name: '',
        surname: '',
        coorte: '',
        class: '',
        type: '',
        role: '',
        email: '',
        province: '',
        degree: '',
        master: '',
        id: null,
        note: ''
    })

    const onDrop = acceptedFiles => {
        if (acceptedFiles.length == 0) return;

        if (acceptedFiles.length != 1) {
            enqueueSnackbar("Un solo file permesso", { variant: "error" })
            return;
        }
        setData('id', acceptedFiles[0])
    }
    const { getRootProps, getInputProps } = useDropzone({ onDrop, accept: { "image/*": [], "application/pdf": [] } })

    const submit = () => {
        post(
            route('members.enroll'), {
            preserveState: "errors",
            onError: () => enqueueSnackbar('C\'è stato un errore, verifica tutti i campi', { variant: 'error' })
        });
    }

    return (
        <div className="flex flex-col w-full md:w-3/5 items-start gap-2">
            <Head title="Richiesta di iscrizione" />
            <h1>Richiesta di iscrizione all’associazione</h1>

            <label>Nome</label>
            <input type="text" className="w-full" value={data.name} onChange={(e) => setData('name', e.target.value)} />
            <label className="error">{errors.name}</label>

            <label>Cognome</label>
            <input type="text" className="w-full" value={data.surname} onChange={(e) => setData('surname', e.target.value)} />
            <label className="error">{errors.surname}</label>

            <label>Coorte</label>
            <input type="text" className="w-full" value={data.coorte} onChange={(e) => setData('coorte', e.target.value)} />
            <label className="error">{errors.coorte}</label>

            <label>Classe di Scienze</label>
            <SmartSelect
                list={['Morali', 'Naturali', 'Sociali']}
                value={data.class}
                setValue={(value) => setData('class', value)}
                getLabel={(v) => v}
                getValue={(v) => v} />
            <label className="error">{errors.class}</label>

            <label>Bando</label>
            <SmartSelect
                list={['Bando quinquennale', 'Bando magistrale', 'Bando dottorati']}
                value={data.type}
                setValue={(value) => setData('type', value)}
                getLabel={(v) => v}
                getValue={(v) => v} />
            <label className="error">{errors.type}</label>

            <label>Chiede all’Associazione Alumni della Scuola Galileiana:</label>
            <div className="flex flex-row">
                <input type="radio" checked={data.role == 'pre_enrolled'} onChange={() => setData('role', 'pre_enrolled')} />
                <p className="ml-2">
                    La <b>preiscrizione</b>, e la successiva iscrizione in qualità di Studente o Socio al raggiungimento dei requisiti
                    <label className="unspaced ml-2">Allievi regolarmente iscritti ai primi tre anni presso la Scuola</label>
                </p>
            </div>
            <div className="flex flex-row">
                <input type="radio" checked={data.role == 'student_member'} onChange={() => setData('role', 'student_member')} />
                <p className="ml-2">
                    L’iscrizione in qualità di <b>Studente</b>, e la successiva iscrizione in qualità di Socio al raggiungimento dei requisiti
                    <label className="unspaced ml-2">Allievi regolarmente iscritti al quarto anno o successivi presso la Scuola</label>
                </p>
            </div>
            <div className="flex flex-row">
                <input type="radio" checked={data.role == 'member'} onChange={() => setData('role', 'member')} />
                <p className="ml-2">
                    L’iscrizione in qualità di <b>Socio</b>
                    <label className="unspaced ml-2">Alumno della Scuola, ammesso almeno al secondo anno di corso e non più studente.</label>
                </p>
            </div>
            <label className="error">{errors.role}</label>

            <label>Indirizzo email:</label>
            <input type="text" className="w-full" value={data.email} onChange={(e) => setData('email', e.target.value)} />
            <label className={"unspaced " + (data.email.includes("studenti.unipd.it") ? "font-bold text-error" : "")}>Ai fini di mantenere il contatto anche al di fuori della scuola, si consiglia di fornire un indirizzo mail personale, e non l’indirizzo @studenti.unipd.it</label>
            <label className="error">{errors.email}</label>

            <label className="mb-2">Dati opzionali a fini statistici</label>

            <label>Provincia di provenienza (opzionale):</label>
            <input type="text" className="w-full" value={data.province} onChange={(e) => setData('province', e.target.value)} />
            <label className="error">{errors.province}</label>

            <label>Corso di laurea (triennale o a ciclo unico) (opzionale):</label>
            <input type="text" className="w-full" value={data.degree} onChange={(e) => setData('degree', e.target.value)} />
            <label className="error">{errors.degree}</label>

            <label>Corso di laurea (magistrale, se pertinente) (opzionale):</label>
            <input type="text" className="w-full" value={data.master} onChange={(e) => setData('master', e.target.value)} />
            <label className="error">{errors.master}</label>

            <label>Documento d'identità</label>
            <small>È necessario caricare un documento per verificare l'identità; sostituisce la firma sul modulo cartaceo.</small>
            <div {...getRootProps()} className="border-2 border-dashed rounded-md my-4 flex flex-col items-center p-4 w-full">
                <input {...getInputProps()} />
                {data.id ? <>
                    <b>{data.id.name}</b>
                    <small>Trascina qui o clicca per cambiare</small>
                </> : <>
                    <FontAwesomeIcon icon={faFileArrowUp} className="text-4xl" />
                    <small>Trascina qui il file o clicca per selezionare</small>
                </>}
            </div>
            <label className="error">{errors.id}</label>

            <label>Inviando questa domanda, si accetta l'informativa sulla protezione dei dati personali disponibile su <a href="https://soci.alumniscuolagalileiana.it/public/p/diventa-socio">https://soci.alumniscuolagalileiana.it/public/p/diventa-socio</a> e che sarà allegata alla domanda.</label>

            <label>Ulteriori note</label>
            <TextareaAutosize
                className="w-full pretendToBeInput mt-4"
                minRows={3}
                value={data.note}
                onChange={(e) => setData('note', e.target.value)} />
            <label className="error">{errors.note}</label>


            <div className="button self-center mt-4" onClick={submit}><FontAwesomeIcon icon={faPaperPlane} className="mr-2" />Invia</div>

            <Backdrop open={processing} />
        </div>

    );
}