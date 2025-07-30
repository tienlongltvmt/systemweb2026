import React from 'react';

import {Box, Typography } from '@material-ui/core';
import useStyles from './styles';

const TypographyCustom = (props) => {
    const classes = useStyles();
    const { icons, title, value,
        iconStyles , titleStyles, valueStyles} = props;
    return (
        <Box className={classes?.container}>
            <img className={classes?.imageClass} style={iconStyles} src={icons} />
            <Typography className={classes?.titleClass} style={titleStyles}>{title}</Typography>
            <Typography className={classes?.valueClass} style={valueStyles}>{value}</Typography>
        </Box>
    );
};

export default TypographyCustom;
