import { Box, Typography } from '@mui/material';
import Stat from './Stat';

export default function ContentCardMeta({ author, views, likes, comments }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
            {author && (
                <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {author}
                </Typography>
            )}
            <Stat iconType='view' value={views} />
            <Stat iconType='like' value={likes} />
            <Stat iconType='comment' value={comments} />
        </Box>
    );
}
