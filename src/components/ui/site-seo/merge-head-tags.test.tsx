import { Children, createElement, Fragment, isValidElement } from 'react'

import { markReplaceableHeadTags, omitOverriddenHeadTags } from './merge-head-tags'

const siteTags = [
  createElement('title', { key: 'title' }, 'Site'),
  createElement('meta', { key: 'description', name: 'description', content: 'Site' }),
  createElement('meta', { key: 'og', property: 'og:image', content: '/og.jpg' }),
  createElement('link', { key: 'canonical', rel: 'canonical', href: 'https://a.b' }),
]
const keysOf = (headNodes: React.ReactNode) =>
  omitOverriddenHeadTags(siteTags, headNodes).map((tag) => tag.key)

describe('omitOverriddenHeadTags', () => {
  it('keeps every site tag when the route sets no metadata', () => {
    const headNodes = [createElement('link', { key: 'css', rel: 'stylesheet', href: '/a.css' })]
    expect(keysOf(headNodes)).toEqual(['title', 'description', 'og', 'canonical'])
    expect(keysOf(undefined)).toHaveLength(4)
  })

  it('drops the tags the route overrides, also inside fragments', () => {
    const headNodes = [
      createElement('title', { key: 't' }, 'Page'),
      createElement(
        Fragment,
        { key: 'f' },
        createElement('meta', { name: 'description', content: 'Page' }),
        createElement('link', { rel: 'canonical', href: 'https://a.b/page' }),
      ),
    ]
    expect(keysOf(headNodes)).toEqual(['og'])
  })
})

describe('markReplaceableHeadTags', () => {
  it('marks page meta tags and leaves stylesheets and the title alone', () => {
    const nodes = markReplaceableHeadTags([
      createElement('title', { key: 't' }, 'Page'),
      createElement('meta', { key: 'd', name: 'description', content: 'Page' }),
      createElement('link', { key: 'c', rel: 'canonical', href: 'https://a.b/page' }),
      createElement('link', { key: 'css', rel: 'stylesheet', href: '/a.css' }),
    ])
    const marks = Children.toArray(nodes).map((node) =>
      isValidElement<{ 'data-rh'?: string }>(node) ? node.props['data-rh'] : null,
    )
    expect(marks).toEqual([undefined, 'true', 'true', undefined])
  })
})
