import { Box, Typography } from '@material-ui/core';
import React from 'react';
import ActionButtonReportRating from '../ActionButtonReportRating';
import useStyles from './styles';

const HeaderReportRating = (props) => {
    const classes = useStyles();
    const { title = '', ...other } = props;

    return (
        <Box className={classes.rootHeader}>
            <Typography className={classes.headerTitle}>{title}</Typography>
            <ActionButtonReportRating {...other} />
        </Box>
    );
};

export default HeaderReportRating;
