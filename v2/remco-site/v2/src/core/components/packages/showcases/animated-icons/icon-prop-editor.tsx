import { Choice, editorClass, toggleOptions } from '../wall/choice'
import type { IconEntry } from './entries'
import { iconSizes, iconStrokes, iconTriggers, parseTrigger, type IconValues } from './usage'

type Props = {
    entry: IconEntry
    values: IconValues
    onChange: (change: Partial<IconValues>) => void
}

export function IconPropEditor({ entry, values, onChange }: Props) {
    return (
        <div className={editorClass} id='prop-editor'>
            <Choice
                label='Plays on'
                onChange={(value) => onChange({ trigger: parseTrigger(value) })}
                options={iconTriggers}
                value={values.trigger}
            />
            <Choice
                label='Size'
                onChange={(size) => onChange({ size })}
                options={iconSizes}
                value={values.size}
            />
            <Choice
                label='Stroke width'
                onChange={(stroke) => onChange({ stroke })}
                options={iconStrokes}
                value={values.stroke}
            />
            {entry.state ? (
                <Choice
                    label={entry.state.label}
                    onChange={(value) => onChange({ on: value === 'on' })}
                    options={toggleOptions}
                    value={values.on ? 'on' : 'off'}
                />
            ) : null}
        </div>
    )
}
