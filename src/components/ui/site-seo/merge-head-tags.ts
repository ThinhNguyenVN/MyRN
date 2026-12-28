import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'

type HeadTagProps = {
  name?: string
  property?: string
  rel?: string
  children?: ReactNode
  'data-rh'?: string
}

/** Identity of a head tag that may appear once per page; `null` for tags that may repeat. */
function headTagKey(tag: ReactElement<HeadTagProps>): string | null {
  const { name, property, rel } = tag.props
  if (tag.type === 'title') return 'title'
  if (tag.type === 'meta' && name) return `name:${name}`
  if (tag.type === 'meta' && property) return `property:${property}`
  if (tag.type === 'link' && rel === 'canonical') return 'link:canonical'
  return null
}

function collectKeys(nodes: ReactNode, keys: Set<string>) {
  Children.forEach(nodes, (node) => {
    if (!isValidElement<HeadTagProps>(node)) return
    const key = headTagKey(node)
    if (key) keys.add(key)
    else if (typeof node.type !== 'string') collectKeys(node.props.children, keys)
  })
}

/** Site defaults minus the tags a route already set with `generateMetadata()` (`headNodes`). */
export function omitOverriddenHeadTags(
  siteTags: ReactElement[],
  headNodes: ReactNode,
): ReactElement[] {
  const routeKeys = new Set<string>()
  collectKeys(headNodes, routeKeys)
  return siteTags.filter((tag) => {
    const key = headTagKey(tag as ReactElement<HeadTagProps>)
    return !key || !routeKeys.has(key)
  })
}

/** Marks a route's static meta tags so `<PageHead>` replaces them after hydration, not adds copies. */
export function markReplaceableHeadTags(headNodes: ReactNode): ReactNode {
  return Children.map(headNodes, (node) => {
    if (!isValidElement<HeadTagProps>(node) || node.type === 'title' || !headTagKey(node)) {
      return node
    }
    return cloneElement(node, { 'data-rh': 'true' })
  })
}
