import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { TermsBlock, TermsDocument } from '../content/termsDocument.types';
import { TermsInlineText } from './TermsInlineText';

type Props = {
  readonly document: TermsDocument;
};

const headingSx = {
  scrollMarginTop: 96,
  mt: 4,
  mb: 1.5,
} as const;

const renderBlock = (block: TermsBlock, index: number) => {
  if (block.type === 'heading1') {
    return (
      <Typography key={block.id} id={block.id} component="h2" variant="h5" sx={headingSx}>
        {block.text}
      </Typography>
    );
  }

  if (block.type === 'heading2') {
    return (
      <Typography key={block.id} id={block.id} component="h3" variant="h6" sx={{ ...headingSx, mt: 3 }}>
        {block.text}
      </Typography>
    );
  }

  if (block.type === 'list') {
    return (
      <Box
        key={`list-${index}`}
        component={block.ordered ? 'ol' : 'ul'}
        sx={{ pl: 3, my: 1.5, '& li': { mb: 1 } }}
      >
        {block.items.map((item, itemIndex) => (
          <Typography key={itemIndex} component="li" variant="body1" sx={{ lineHeight: 1.7 }}>
            <TermsInlineText runs={item.runs} />
          </Typography>
        ))}
      </Box>
    );
  }

  const isBrand = block.align === 'center' && block.runs[0]?.text === 'ANKOR ATHLETICS';
  const isTitle = block.align === 'center' && block.runs[0]?.text === 'Terms of Service';

  if (isBrand) {
    return (
      <Typography
        key={`p-${index}`}
        variant="overline"
        display="block"
        align="center"
        sx={{ letterSpacing: 2, color: 'primary.main', fontWeight: 700 }}
      >
        <TermsInlineText runs={block.runs} />
      </Typography>
    );
  }

  if (isTitle) {
    return (
      <Typography key={`p-${index}`} component="h1" variant="h3" align="center" sx={{ fontWeight: 700, mb: 1 }}>
        <TermsInlineText runs={block.runs} />
      </Typography>
    );
  }

  const color =
    block.tone === 'draft' ? 'error.main' : block.tone === 'muted' ? 'text.secondary' : 'text.primary';

  return (
    <Typography
      key={`p-${index}`}
      variant="body1"
      align={block.align ?? 'left'}
      sx={{
        mb: 1.5,
        lineHeight: 1.7,
        color,
        fontWeight: block.tone === 'draft' ? 700 : 400,
      }}
    >
      <TermsInlineText runs={block.runs} />
    </Typography>
  );
};

export const TermsDocumentView = ({ document }: Props) => {
  return <Box component="article">{document.blocks.map((block, index) => renderBlock(block, index))}</Box>;
};
