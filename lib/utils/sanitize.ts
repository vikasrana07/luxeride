import DOMPurify from 'isomorphic-dompurify';
export const safeHTML = (content: string) => DOMPurify.sanitize(content);