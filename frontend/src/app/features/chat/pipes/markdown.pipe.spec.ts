import { MarkdownPipe } from './markdown.pipe';

describe('MarkdownPipe', () => {
  const pipe = new MarkdownPipe();

  it('renders markdown to sanitized HTML', () => {
    const html = pipe.transform('Hello **world**');
    expect(html).toContain('<strong>world</strong>');
  });

  it('strips script tags', () => {
    const html = pipe.transform('Safe <script>alert(1)</script> text');
    expect(html.toLowerCase()).not.toContain('<script');
    expect(html).toContain('Safe');
  });

  it('returns empty string for nullish input', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
