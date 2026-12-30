// Small, safe markdown for admin-written copy: **bold**, `code`, [links](https://…), _italic_
// Links are pulled out first so underscores inside URLs (leetcode.com/u/Harshit_Shakya)
// are never turned into italics, and only http(s), mailto and relative links are allowed.

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SAFE_URL = /^(https?:\/\/|mailto:|\/|#)/i;

export function renderMarkdown(text, { strongClass = 'font-medium text-foreground' } = {}) {
    if (!text) return null;

    const links = [];
    let html = escape(text).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
        const token = `\u0000${links.length}\u0000`;
        links.push(
            SAFE_URL.test(url)
                ? `<a href="${url}" ${url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="link">${label}</a>`
                : label
        );
        return token;
    });

    html = html
        .replace(/\*\*(.+?)\*\*/g, `<strong class="${strongClass}">$1</strong>`)
        .replace(/__(.+?)__/g, `<strong class="${strongClass}">$1</strong>`)
        .replace(/`([^`]+)`/g, '<code class="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">$1</code>')
        .replace(/(^|[\s(])\*(?!\s)([^*\n]+?)\*(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>')
        .replace(/(^|[\s(])_(?!\s)([^_\n]+?)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>')
        .replace(/\n/g, '<br />')
        .replace(/\u0000(\d+)\u0000/g, (_, i) => links[Number(i)]);

    return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
