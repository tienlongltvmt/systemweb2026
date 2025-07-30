import React from 'react';
import { TextField, Typography } from '@material-ui/core';
import { useController } from 'react-hook-form';
import {Box} from '@material-ui/core';
import useStyles from './styles';
function CustomInput(props) {
    const { control, name , label ,id, defaultValue, type, title, error, isDisable,placeholder} = props;
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
    } = useController({
        name,
        control,
        rules: { required: true },
        defaultValue: defaultValue ?  defaultValue  : '',
    });
    const classes = useStyles();
    const isError = Boolean(error);

    return (
        <TextField 
            {...inputProps}
            className={ isError ? classes.blockInputError : classes.blockInput}
            type={type}
            required
            fullWidth
            name={name}
            id={id}
            placeholder={placeholder||''}
            inputRef={ref}
            InputProps={{ disableUnderline: true}}
        />
    );
}

export default CustomInput;