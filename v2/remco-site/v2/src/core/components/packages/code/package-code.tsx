import { CodeFrame, codeClass } from './code-frame'
import { CodeLines } from './code-lines'

type Props = {
    code: string
    fileName: string
    className?: string
}

export function PackageCode({ code, fileName, className }: Props) {
    return (
        <CodeFrame className={className} text={code} title={fileName}>
            <pre className={codeClass}>
                <CodeLines code={code} />
            </pre>
        </CodeFrame>
    )
}
