import { Text } from 'slate'

export function serializePlateNodes(nodes: any[]): string {
    if (!nodes || !Array.isArray(nodes)) return ''

    let text = ''
    const traverse = (node: any) => {
        if (Text.isText(node)) {
            text += node.text
        } else if (node.children) {
            node.children.forEach(traverse)
            // Add newline after blocks
            if (node.type !== 'span' && node.type !== 'a') {
                text += '\n'
            }
        }
    }

    nodes.forEach(traverse)
    return text.trim()
}
