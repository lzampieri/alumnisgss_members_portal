import { createElement } from "react";
import RegisteredTools from "./RegisteredTools";

export default class BlockParser {

    static render(item, setItemValue, isEditable, dndContextId = null, data = null, setData = null ) {

        if (RegisteredTools[item.type] !== undefined) {

            if (isEditable)
                return createElement(RegisteredTools[item.type].mainElementEditable, { item: item, setItemValue: setItemValue, dndContextId: dndContextId });

            return createElement(RegisteredTools[item.type].mainElementReadOnly, { item: item, formValue: data, setFormValue: setData });
        }

        return <label className="error">{item.type} not defined</label>
    }

    static preProcess(item) {

        if (RegisteredTools[item.type] !== undefined)
            if (RegisteredTools[item.type].preProcess !== undefined)
                return { id: item.id, type: item.type, ...RegisteredTools[item.type].preProcess(item) }

        return item

    }

    
    static isForm(item) {

        if (RegisteredTools[item.type] !== undefined)
            if (RegisteredTools[item.type].isForm !== undefined)
                return RegisteredTools[item.type].isForm

        return false

    }

    static isFiles(item) {
        if (RegisteredTools[item.type] !== undefined)
            if (RegisteredTools[item.type].isFiles !== undefined)
                return RegisteredTools[item.type].isFiles

        return false
    }

    static validate(item, formValue) {
        if (RegisteredTools[item.type] !== undefined)
            if (RegisteredTools[item.type].validate !== undefined)
                RegisteredTools[item.type].validate(item, formValue)

    }

    static postProcess(item) {

        if (RegisteredTools[item.type] !== undefined)
            if (RegisteredTools[item.type].postProcess !== undefined)
                return { id: item.id, type: item.type, ...RegisteredTools[item.type].postProcess(item) }

        return item

    }

}

