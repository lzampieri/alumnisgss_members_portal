
import { faFont } from "@fortawesome/free-solid-svg-icons";
import TextareaAutosize from 'react-textarea-autosize';
import ReactSwitch from "react-switch";
import { Fragment } from "react";
import z from "zod";
import ValidationError from "./ValidationError";

export default class OpenQuestion {
    static title = "Domanda aperta"
    static icon = faFont
    static isForm = true

    static getDefaultData() {
        return {
            large: false,
            title: '',
            subtitle: '',
            placeholder: '',
            mandatory: false,
            autocomplete: ''
        }
    }

    static validate = (item, formValue) => {
        if( item.mandatory ) {
            if( !String(formValue).trim().length > 0 )
                throw new ValidationError(`Campo obbligatorio`)
        }
        if( String(formValue).trim().length > 0 && item.autocomplete == "email" ) {
            try {
                z.email().parse(formValue)
            } catch( e ) {
                throw new ValidationError(`Inserisci un indirizzo email valido`)
            }
        }
    }

    static mainElementEditable = ({ item, setItemValue }) => {

        const autocomplete_opts = {
            '': 'Nessuno',
            'email': 'Email',
            'name': 'Nome e cognome'
        }

        return <div
            className="w-full"
            onPointerDown={(e) => e.stopPropagation()}>
            <input value={item.title} onChange={(e) => setItemValue('title', e.target.value)} className="w-full text-xl font-bold" placeholder="Domanda..." />
            <input value={item.subtitle} onChange={(e) => setItemValue('subtitle', e.target.value)} className="w-full" placeholder="Altri dettagli..." />
            <div className="flex flex-row">
                <ReactSwitch
                    height={14} width={28} className="m-2"
                    checked={item.large} onChange={(newState) => setItemValue('large', newState)}
                />
                <p>Lascia tanto spazio per il testo</p>
            </div>
            <div className="flex flex-row">
                <ReactSwitch
                    height={14} width={28} className="m-2"
                    checked={item.mandatory} onChange={(newState) => setItemValue('mandatory', newState)}
                />
                <p>Obbligatorio</p>
            </div>
            <div className="flex flex-row flex-wrap">
                <p>Autocompletamento:</p>
                { Object.entries(autocomplete_opts).map(([k,v]) => <Fragment key={k}>
                    <input type="radio" checked={item.autocomplete == k} onChange={(checked) => { checked && setItemValue('autocomplete',k)}} className="ml-2" />
                    <label className="unspaced">{v}</label>
                </Fragment>)}
            </div>
        </div>
    }

    static mainElementReadOnly = ({ item, formValue, setFormValue }) => {
        return <div
            className="w-full">
            <div className="text-xl font-bold">{item.title}</div>
            <div>{item.subtitle}</div>
            {item.large ?
                <TextareaAutosize
                    className="w-full pretendToBeInput mt-4"
                    minRows={3}
                    value={formValue}
                    onChange={(e) => setFormValue(e.target.value)} />
                : <input type="text" value={formValue} onChange={(e) => setFormValue(e.target.value)} className="w-full" autoComplete={item.autocomplete} />
            }
        </div>
    }
}