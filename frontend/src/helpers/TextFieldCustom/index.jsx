import React from 'react';

import { useController } from 'react-hook-form';
import {TextField ,FormHelperText} from '@material-ui/core';
import useStyles from './styles';

const TextFieldCustom = (props) => {
    const {
        id,title, defaultValue, placeholder, disableUnderline,disabled,
        value,name,fullWidth,type,require,
        control,error,
    } = props;
    const classes = useStyles();
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields }
    } = useController({
        name,
        value,
        control,
        defaultValue: defaultValue || '',
        rules: { required: require },
    });
    const isError = Boolean(error);
    return (
        <fieldset className={
            !disabled ? classes?.fieldsetCustom : classes?.fieldsetCustomDisable}>
            <legend className={classes.titleLegend}>{title}</legend>
            <TextField
                inputRef={ref}
                {...inputProps}
                id={id}
                type={type}
                fullWidth={fullWidth}
                required={require}
                disabled={disabled}
                className={classes.contentInput}
                defaultValue={defaultValue}
                value={value}

                placeholder={placeholder}
                control={control}
                InputProps={{
                    disableUnderline: { disableUnderline },
                    classes: { input: classes.input }
                }}
            />
            <FormHelperText className={classes.textErrorForm}>
                {isError}
            </FormHelperText>
        </fieldset>
    );
};

export default TextFieldCustom;