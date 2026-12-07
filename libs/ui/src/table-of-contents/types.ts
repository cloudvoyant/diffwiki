// types -----------------------------------------------------------------------

export interface TocItem {
  value: string;
  label: string;
  depth: number;
}

export interface TableOfContentsProps {
  items: TocItem[];
  title?: string;
  className?: string;
}
