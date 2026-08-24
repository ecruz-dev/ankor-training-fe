export type LegalInlineRun = {
  readonly text: string;
  readonly bold?: boolean;
  readonly href?: string;
};

export type LegalListItem = {
  readonly runs: readonly LegalInlineRun[];
};

export type LegalParagraphBlock = {
  readonly type: 'paragraph';
  readonly runs: readonly LegalInlineRun[];
  readonly align?: 'center';
  readonly tone?: 'muted';
};

export type LegalHeadingBlock = {
  readonly type: 'heading1' | 'heading2';
  readonly id: string;
  readonly text: string;
};

export type LegalListBlock = {
  readonly type: 'list';
  readonly ordered: boolean;
  readonly items: readonly LegalListItem[];
};

export type LegalBlock = LegalHeadingBlock | LegalParagraphBlock | LegalListBlock;

export type LegalDocument = {
  readonly title: string;
  readonly brand: string;
  readonly company: string;
  readonly blocks: readonly LegalBlock[];
};
