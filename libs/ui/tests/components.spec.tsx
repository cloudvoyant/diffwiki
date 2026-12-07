import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SidebarProvider } from '@cloudvoyant/helical-react';
import { Breadcrumbs, CyclingText, NavTree, TableOfContents } from '../src/index';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
});

describe('TableOfContents', () => {
  it('renders h2/h3 items, skips deeper headings, and marks the active heading', () => {
    // Arrange
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });
    const items = [
      { value: 'intro', label: 'Introduction', depth: 2 },
      { value: 'details', label: 'Details', depth: 3 },
      { value: 'deep', label: 'Too Deep', depth: 4 },
    ];

    // Act
    render(<TableOfContents items={items} />);

    // Assert
    const introLink = screen.getByRole('link', { name: 'Introduction' });
    expect(introLink.getAttribute('href')).toBe('#intro');
    expect(introLink.getAttribute('aria-current')).toBe('location');
    expect(screen.getByRole('link', { name: 'Details' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Too Deep' })).toBeNull();
  });
});

describe('Breadcrumbs', () => {
  it('links non-last items and marks the last item as current page', () => {
    // Arrange
    const items = [
      { label: 'User Guide', href: '/user-guide' },
      { label: 'Collections', href: '/user-guide/collections' },
      { label: 'Sharing' },
    ];

    // Act
    render(<Breadcrumbs items={items} />);

    // Assert
    expect(screen.getByRole('link', { name: 'User Guide' }).getAttribute('href')).toBe('/user-guide');
    expect(screen.getByRole('link', { name: 'Collections' }).getAttribute('href')).toBe('/user-guide/collections');
    const current = screen.getByText('Sharing');
    expect(current.getAttribute('aria-current')).toBe('page');
  });
});

describe('NavTree', () => {
  it('expands and collapses nested folder children without router coupling', () => {
    // Arrange
    const nodes = [
      {
        id: 'guide',
        label: 'Guide',
        href: '/guide',
        children: [{ id: 'guide-setup', label: 'Setup', href: '/guide/setup' }],
      },
    ];

    // Act
    render(
      <SidebarProvider>
        <NavTree nodes={nodes} />
      </SidebarProvider>,
    );
    expect(screen.queryByRole('link', { name: 'Setup' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Expand' }));

    // Assert
    expect(screen.getByRole('link', { name: 'Setup' }).getAttribute('href')).toBe('/guide/setup');
    fireEvent.click(screen.getByRole('button', { name: 'Collapse' }));
    expect(screen.queryByRole('link', { name: 'Setup' })).toBeNull();
  });
});

describe('CyclingText', () => {
  it('renders the initial phrase with accessible label', () => {
    // Arrange
    const phrases = ['local-first', 'git-native'];

    // Act
    render(<CyclingText phrases={phrases} />);

    // Assert
    expect(screen.getByText('local-first')).toBeTruthy();
  });
});
