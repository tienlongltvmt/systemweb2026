import React from 'react';
import { Stack, Typography } from '@mui/material';
import viewIcon from '@assets/icon/iconView.svg';
import heartIcon from '@assets/icon/iconHeart.svg';
import commentIcon from '@assets/icon/iconComment.svg';

const iconMap = {
    view: viewIcon,
    like: heartIcon,
    comment: commentIcon,
};

function Stat({ iconType, value, altText }) {
    const iconSrc = iconMap[iconType] || iconType;
    return (
        <Stack direction='row' alignItems='center' spacing={0.5}>
            <img
                src={iconSrc}
                alt={altText || `${iconType} icon`}
                style={{ width: 16, height: 16, marginBottom: 3 }}
            />
            <Typography variant='caption'>{value}</Typography>
        </Stack>
    );
}

export default Stat;
