import { describe, it, expect } from 'vitest';
import { tabForKey, isTypingTarget } from '../../src/ui/shortcuts';

const tabs = ['about', 'skills', 'experience', 'certifications', 'projects', 'links'];

describe('tabForKey', () => {
  it('maps 1..n to the tabs in order', () => {
    expect(tabForKey('1', tabs)).toBe('about');
    expect(tabForKey('4', tabs)).toBe('certifications');
    expect(tabForKey('6', tabs)).toBe('links');
  });

  it('ignores everything else', () => {
    for (const k of ['0', '7', '9', 'a', 'Enter', 'Escape', ''])
      expect(tabForKey(k, tabs)).toBeNull();
  });
});

describe('isTypingTarget', () => {
  it('is true for form fields and editable content', () => {
    expect(isTypingTarget(document.createElement('input'))).toBe(true);
    expect(isTypingTarget(document.createElement('textarea'))).toBe(true);
    const div = document.createElement('div');
    div.contentEditable = 'true';
    Object.defineProperty(div, 'isContentEditable', { value: true });
    expect(isTypingTarget(div)).toBe(true);
  });

  it('is false for buttons, links and null', () => {
    expect(isTypingTarget(document.createElement('button'))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});
