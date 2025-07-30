import * as React from 'react';
import { Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import { Link } from 'react-router-dom';

function BoxStatus(props) {
    const { titleNumber, textNumber, colorNumber, colorText, linkRedirect, level } = props;
    const classes = useStyles();

    return (
        <Link to={{
            pathname: linkRedirect,
            search: '?filter=' + level,
        }}
        className={classes.linkRedirectCSS}
        >
            <Box className={classes.boxStyles}>
                <Typography className={classes.numberStyles} style={{ color: colorNumber }}>
                    {titleNumber}
                </Typography>
                <Typography className={classes.textStyles} style={{ color: colorNumber }}>
                    {textNumber}
                </Typography>
            </Box>
        </Link>
    );
}
export default BoxStatus;