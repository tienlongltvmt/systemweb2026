import React from 'react';
import { Box, Typography } from '@material-ui/core';

export const InfoItem = ({ label, value, visible = true, classes, extraClass = '' }) => {
    if (!visible) return null;

    return (
        <Box className={`${classes.containerItem} ${extraClass}`}>
            <Typography className={classes.titleItem}>{label}</Typography>
            <p className={classes.valueItem}>{value || ''}</p>
        </Box>
    );
};
