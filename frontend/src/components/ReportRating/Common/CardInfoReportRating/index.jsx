import iconReport from '@assets/iconReport';
import { Box, Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';

const CardInfoReportRating = (props) => {
    const { value, title, icon } = props;
    const classes = useStyles();
    return (
        <Box className={classes.root}>
            <img src={icon ?? iconReport.iconRequest} alt="" />
            <Box p={1}>
                <Typography className={classes.count}>{value ?? 0}</Typography>
                <Typography className={classes.title}>{title ?? ''}</Typography>
            </Box>
        </Box>
    );
};

export default React.memo(CardInfoReportRating);
