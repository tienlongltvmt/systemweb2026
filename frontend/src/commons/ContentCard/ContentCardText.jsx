import { Typography, Box } from '@mui/material';

export default function ContentCardText({ title, summary, titleConfig, summaryConfig }) {
    return (
        <Box>
            <Typography
                variant='h6'
                sx={{
                    width: titleConfig.width,
                    height: titleConfig.height,
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitBoxOrient: 'vertical',
                    WebkitLineClamp: 2,
                }}
            >
                {title}
            </Typography>
            {summary && (
                <Typography
                    variant='body2'
                    sx={{
                        width: summaryConfig.width,
                        height: summaryConfig.height,
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitBoxOrient: 'vertical',
                        WebkitLineClamp: 2,
                    }}
                >
                    {summary}
                </Typography>
            )}
        </Box>
    );
}
