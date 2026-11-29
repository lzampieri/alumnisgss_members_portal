
import { faListCheck } from "@fortawesome/free-solid-svg-icons";
import { usePage } from "@inertiajs/react";
import Editor from "../../Libs/Editor";
import ReactSwitch from "react-switch";
import ValidationError from "./ValidationError";

export default class LargeSelectQuestion {
    static title = "Scelta multipla"
    static icon = faListCheck
    static isForm = true

    static getDefaultData() {
        return {
            title: '',
            subtitle: '',
            options: [],
            multiple: false,
            map: true,
            min_r: 0,
            max_r: 0
        }
    }

    static validate = (item, formValue) => {
        if( item.multiple ) {
            let count = String(formValue).split("|").length;
            if( count < item.min_r || count > item.max_r )
                throw new ValidationError(`Seleziona tra ${item.min_r} e ${item.max_r} opzioni`)
        } else {
            if( !item.options.map((o) => o.label ).includes(formValue) )
                throw new ValidationError(`Seleziona un'opzione`)
        }
    }

    static mainElementEditable = ({ item, setItemValue }) => {

        const setFieldValue = (field, value, idx) => {
            let options = [...item.options]
            options[idx][field] = value
            setItemValue('options', options)
        }

        const addOption = () =>
            setItemValue('options', [
                ...item.options,
                { label: '', text: '' }
            ])

        const removeOption = (i) =>
            setItemValue('options', item.options.toSpliced(i, 1))


        return <div
            className="w-full"
            onPointerDown={(e) => e.stopPropagation()}>
            <input value={item.title} onChange={(e) => setItemValue('title', e.target.value)} className="w-full text-xl font-bold" placeholder="Domanda..." />
            <input value={item.subtitle} onChange={(e) => setItemValue('subtitle', e.target.value)} className="w-full" placeholder="Altri dettagli..." />
            <div className="flex flex-row items-center">
                <ReactSwitch
                    height={14} width={28} className="m-2"
                    checked={item.multiple} onChange={(newState) => setItemValue('multiple', newState)}
                />
                <p>Permetti risposte multiple</p>
                {item.multiple && <>
                    <p className="ml-3">Min.</p>
                    <input type="number" min={0} step={1} value={item.multiple ? item.min_r || 1 : 1} disabled={!item.multiple} onChange={(e) => setItemValue('min_r', e.target.value)} className="text-sm w-16" />
                    <p>max.</p>
                    <input type="number" min={0} step={1} value={item.multiple ? item.max_r || 1 : 1} disabled={!item.multiple} onChange={(e) => setItemValue('max_r', e.target.value)} className="text-sm w-16" />
                    <p>risposte</p></>}
            </div>
            {item.options.map((o, i) => <div className="flex flex-col my-3" key={i}>
                <b>Opzione {i + 1}</b>
                <a href="#" onClick={() => removeOption(i)}>Elimina opzione</a>
                <label className="unspaced">Valore: (visualizzato nelle risposte e nell'excel)</label>
                <input type="text" value={o.label} onChange={(e) => setFieldValue('label', e.target.value.replace("|", "/"), i)} />
                <Editor
                    value={o.text}
                    setValue={(v) => setFieldValue('text', v, i)}
                    url_for_uploading={route('resources.upload_img_editor', { resource: usePage().props.resource?.id })}
                    route_for_retriving={'resources.retrive_img_editor'} />
            </div>)}
            <div className="button self-center" onClick={addOption}>Aggiungi opzione</div>
        </div>
    }

    static mainElementReadOnly = ({ item, formValue, setFormValue }) => {
        const update = (value) => {
            if (!item.multiple) {
                setFormValue(value)
                return
            }
            if (formValue.split("|").includes(value)) {
                setFormValue(String(formValue).split("|").filter((v) => (v != value) && (String(v).length > 0)).join("|"))
                return
            }
            setFormValue([...String(formValue).split("|").filter((v) => (String(v).length > 0)), value].join("|"))
        }

        return <div
            className="w-full">
            <div className="text-xl font-bold">{item.title}</div>
            <div>{item.subtitle}</div>
            {
                item.options.map((o, i) =>
                    <div className="w-full border rounded bg-pink-100 aria-checked:bg-pink-500 hover:bg-pink-300 p-2" aria-checked={String(formValue).split("|").includes(o.label)} onClick={() => update(o.label)} key={i}>
                        <label className="unspaced">{o.label}</label>
                        <div className="w-full" dangerouslySetInnerHTML={{ __html: o.text }} />
                    </div>
                )
            }
        </div>
    }
}