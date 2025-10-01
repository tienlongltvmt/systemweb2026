import { Box, Grid, Typography } from '@material-ui/core';
import React, { useState } from 'react';
import useStyles from './styles';

const ActionApproveSLA = (props) => {
    const { handAccept, selected } = props;
    const classes = useStyles();

    return (
        <Box className={classes.containerAction}>
            <Box style={{ display: 'flex', gap: 5, alignItems: 'center'}}>
                <Typography style={{ fontSize: 20, color: '#151515', fontWeight: 600 }}>Danh sách công việc</Typography>
            </Box>
        </Box>
    );
};

export default ActionApproveSLA;
