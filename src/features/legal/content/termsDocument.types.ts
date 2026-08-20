export type TermsInlineRun = {
  readonly text: string;
  readonly bold?: boolean;
};

export type TermsListItem = {
  readonly runs: readonly TermsInlineRun[];
};

export type TermsParagraphBlock = {
  readonly type: 'paragraph';
  readonly runs: readonly TermsInlineRun[];
  readonly align?: 'center';
  readonly tone?: 'draft' | 'muted';
};

export type TermsHeadingBlock = {
  readonly type: 'heading1' | 'heading2';
  readonly id: string;
  readonly text: string;
};

export type TermsListBlock = {
  readonly type: 'list';
  readonly ordered: boolean;
  readonly items: readonly TermsListItem[];
};

export type TermsBlock = TermsHeadingBlock | TermsParagraphBlock | TermsListBlock;

export type TermsDocument = {
  readonly title: string;
  readonly brand: string;
  readonly company: string;
  readonly blocks: readonly TermsBlock[];
};
