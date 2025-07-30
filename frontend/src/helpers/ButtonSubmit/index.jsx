import React from 'react';
import { icons } from '@assets/index';
import useStyles from './styles';
import { Button,Box } from '@material-ui/core';

const ButtonSubmit = (props) => {
    const {titleButton} = props;
    const classes = useStyles();
    return (
        <Button type='submit' className={classes.buttonRight}>
            <Box className={classes.titleButton}>
                {titleButton}
            </Box>
        </Button>
    );  
};

export default ButtonSubmit;