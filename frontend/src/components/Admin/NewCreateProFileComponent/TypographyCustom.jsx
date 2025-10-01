import React from 'react';
import { Box, Typography } from '@mui/material';

const TypographyCustom = ({ title = '', content = '', styleContent = {}, maxRow }) => {
    return (
        <Box
            sx={{
                minHeight: '51px',
                maxHeight: maxRow ? 'unset' : '75px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
            }}
        >
            {/* Title */}
            <Typography
                sx={{
                    fontSize: '14px',
                    color: '#64768B',
                    maxHeight: '21px',
                    fontWeight: 400,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}
                title={title}
            >
                {title}
            </Typography>

            {/* Content */}
            <Typography
                sx={{
                    fontSize: '16px',
                    fontWeight: 400,
                    color: '#151515',
                    maxHeight: maxRow ? 'unset' : '48px',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: maxRow ? maxRow : 2,
                    WebkitBoxOrient: 'vertical',
                    textOverflow: 'ellipsis',
                    ...styleContent
                }}
                title={content}
            >
                {content}
            </Typography>
        </Box>
    );
};

export default TypographyCustom;
