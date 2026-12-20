const deepestHang = 18

/**
 * @name hangingIndent
 * @description Style that lines up the wrapped part of a code line with the start of its first string, or one step deeper than the line.
 * @example
 * <span style={hangingIndent(line)}>{line}</span>
 */
export function hangingIndent(line: string): React.CSSProperties {
    const textStart = line.indexOf('"') + 1
    const indent = line.length - line.trimStart().length + 2
    const width = `${textStart > 0 && textStart <= deepestHang ? textStart : indent}ch`
    return { paddingLeft: width, textIndent: `-${width}` }
}
