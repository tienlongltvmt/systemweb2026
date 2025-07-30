import React from 'react';
import { Box } from '@material-ui/core';
import useStyles from './styles';

const FilterReportRating = ({ children }) => {
    const classes = useStyles();
    return <Box className={classes.rootFilter}>{children}</Box>;
};

export default FilterReportRating;
