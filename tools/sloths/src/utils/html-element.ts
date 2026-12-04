export default function isHtmlElement<Tag extends keyof HTMLElementTagNameMap>(
  value: unknown,
  tag: Tag,
): value is HTMLElementTagNameMap[Tag] {
  return (
    typeof value === 'object' &&
    value !== null &&
    'namespaceURI' in value &&
    value.namespaceURI === 'http://www.w3.org/1999/xhtml' &&
    'localName' in value &&
    value.localName === tag
  );
}
