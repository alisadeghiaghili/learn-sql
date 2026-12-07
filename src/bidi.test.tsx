import { describe, expect, it } from 'vitest';
import { isolateLatinParentheticals } from './bidi';

type FakeEl = { type: string; props: { children: string } };

describe('isolateLatinParentheticals', () => {
  it('wraps a Latin parenthetical in <bdi>, leaving the rest as text', () => {
    const nodes = isolateLatinParentheticals('استخراج کامل اطلاعات (SELECT *)');
    expect(nodes).toHaveLength(2);
    expect(nodes[0]).toBe('استخراج کامل اطلاعات ');
    const bdi = nodes[1] as unknown as FakeEl;
    expect(bdi.type).toBe('bdi');
    expect(bdi.props.children).toBe('(SELECT *)');
  });

  it('isolates a multi-word Latin parenthetical', () => {
    const nodes = isolateLatinParentheticals(
      'ترتیب منطقی اجرای دستورات (Logical Query Processing)',
    );
    expect(nodes).toHaveLength(2);
    const bdi = nodes[1] as unknown as FakeEl;
    expect(bdi.type).toBe('bdi');
    expect(bdi.props.children).toBe('(Logical Query Processing)');
  });

  it('isolates several parentheticals in one string', () => {
    const nodes = isolateLatinParentheticals('نماها (Views) و (Indexes)');
    expect(nodes).toHaveLength(4);
    expect((nodes[1] as unknown as FakeEl).props.children).toBe('(Views)');
    expect((nodes[3] as unknown as FakeEl).props.children).toBe('(Indexes)');
  });

  it('leaves text without a Latin parenthetical unchanged', () => {
    expect(isolateLatinParentheticals('سلام (مثال)')).toEqual(['سلام (مثال)']);
    expect(isolateLatinParentheticals('Sandbox')).toEqual(['Sandbox']);
    expect(isolateLatinParentheticals('میز کار آزاد')).toEqual(['میز کار آزاد']);
  });
});
