import React from 'react';
import { Box, Checkbox, Typography } from '@material-ui/core';
import useStyles from './styles';
import clsx from 'clsx';

const ActiveBoxComponent = ({ active, className = '', title = '', style }) => {
    const classes = useStyles();
    return (
        <Box>
            <p
                className={clsx({
                    [classes.activeBoxStyle]: active,
                    [classes.unactiveBoxStyle]: !active,
                    [className]: !!className,
                })}
                style={style}
            >
                {title ? title : active ? 'Hiệu lực' : 'Hết Hiệu lực'}
            </p>
        </Box>
    );
};
export default ActiveBoxComponent;
