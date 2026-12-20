import { hangingIndent } from './hanging-indent'
import { HighlightedLine } from './highlight'

type Props = {
    code: string
    renderLine?: (line: string) => React.ReactNode
}

function renderCode(line: string) {
    return <HighlightedLine line={line} />
}

export function CodeLines({ code, renderLine = renderCode }: Props) {
    return (
        <code>
            {code.split('\n').map((line, index) => (
                <span
                    className='block min-h-5.5 [overflow-wrap:anywhere] whitespace-pre-wrap'
                    key={`${index}-${line}`}
                    style={hangingIndent(line)}
                >
                    {renderLine(line)}
                </span>
            ))}
        </code>
    )
}
