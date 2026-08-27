import type { ReactElement } from 'react';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import type { ReportVideo } from '../data/mockEvaluationReports';

const MEDIA_HEIGHT = 160;

export type ReportVideoGalleryProps = {
  readonly videos: readonly ReportVideo[];
  readonly emptyLabel: string;
  readonly onVideoClick?: (video: ReportVideo) => void;
};

export const ReportVideoGallery = ({ videos, emptyLabel, onVideoClick }: ReportVideoGalleryProps): ReactElement => {
  if (videos.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {emptyLabel}
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          md: 'repeat(3, minmax(0, 1fr))',
        },
      }}
    >
      {videos.map((video) => (
        <Card
          key={video.id}
          variant="outlined"
          onClick={onVideoClick ? () => onVideoClick(video) : undefined}
          onKeyDown={
            onVideoClick
              ? (event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onVideoClick(video);
                  }
                }
              : undefined
          }
          role={onVideoClick ? 'button' : undefined}
          tabIndex={onVideoClick ? 0 : undefined}
          sx={{ cursor: onVideoClick ? 'pointer' : 'default' }}
        >
          <Box
            sx={{
              position: 'relative',
              height: MEDIA_HEIGHT,
              width: '100%',
              overflow: 'hidden',
              bgcolor: 'grey.900',
            }}
          >
            {video.thumbnailUrl ? (
              <Box
                component="img"
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'grey.300',
                  fontSize: 12,
                  letterSpacing: 0.5,
                }}
              >
                No preview
              </Box>
            )}

            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)',
              }}
            />

            <PlayCircleOutlineIcon
              sx={{
                position: 'absolute',
                inset: 0,
                margin: 'auto',
                color: 'common.white',
                fontSize: 52,
                opacity: 0.9,
              }}
            />

            {video.tag ? (
              <Chip
                label={video.tag}
                size="small"
                sx={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  bgcolor: 'rgba(0,0,0,0.6)',
                  color: 'common.white',
                }}
              />
            ) : null}

            {video.duration ? (
              <Box
                sx={{
                  position: 'absolute',
                  right: 8,
                  bottom: 8,
                  px: 0.75,
                  py: 0.25,
                  bgcolor: 'rgba(0,0,0,0.7)',
                  color: 'common.white',
                  borderRadius: 0.75,
                  fontSize: '0.75rem',
                }}
              >
                {video.duration}
              </Box>
            ) : null}
          </Box>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={700}>
              {video.title}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};
