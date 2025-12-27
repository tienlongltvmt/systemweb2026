import { Box, FormHelperText, FormControl, Typography } from '@material-ui/core';
import clsx from 'clsx';
import React, { memo } from 'react';
import { NumericFormat } from 'react-number-format';
import { useController } from 'react-hook-form';
import useStyles from './styles';

function NumbericTextField(props) {
    const {
        id,
        title,
        defaultValue,
        placeholder,
        readOnly,
        value,
        name,
        fullWidth,
        type,
        require,
        isNoLabel,
        handleOnChange,
        control,
        error,
        isInteger,
        decimalPlaces,
        disabled,
        styleInput,
        requireSignal,
        idError,
        modifyValueOnWheel = false,
        styleTitle,
        maxlength = 10,
    } = props;

    const classes = useStyles();

    // React Hook Form controller
    const {
        field: { ref, value: formValue, onChange, ...inputProps },
        fieldState: { invalid },
    } = useController({
        name,
        control,
        defaultValue: defaultValue || '',
        rules: { required: require || requireSignal },
    });

    const isError = Boolean(error);

    return (
        <FormControl fullWidth className={classes.formControlStyle}>
            {/* Label */}
            {!isNoLabel ? (
                require ? (
                    <Box display='flex'>
                        <Typography className={classes.titleVertical} style={styleTitle}>
                            {title}
                        </Typography>
                        <Typography className={classes.required}> &nbsp; *</Typography>
                    </Box>
                ) : (
                    <Box className={classes.titleField} style={styleTitle}>
                        <Box className={classes.title}>{title}</Box>
                    </Box>
                )
            ) : null}

            {/* Input container */}
            <Box
                className={classes.container}
                onDragStart={(e) => {
                    e.preventDefault();
                    return false;
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    return false;
                }}
            >
                <NumericFormat
                    {...inputProps}
                    value={formValue}
                    thousandSeparator=','
                    decimalScale={decimalPlaces ?? 0}
                    allowNegative={false}
                    disabled={disabled}
                    readOnly={Boolean(readOnly)}
                    placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                    customInput="input"
                    style={styleInput}
                    className={clsx(
                        classes.blockInput,
                        { [classes.blockInputError]: !readOnly && isError },
                        { [classes.blockInputDisable]: readOnly }
                    )}
                    onValueChange={(values, sourceInfo) => {
                        const raw = values.value;
                        if (raw.length > maxlength) return;
                        if (handleOnChange) {
                            handleOnChange(name, Number(raw));
                        }
                        onChange(Number(raw));
                    }}
                    isAllowed={(values) => {
                        const { value } = values;
                        return value.length <= maxlength;
                    }}
                />
            </Box>

            {/* Hiển thị lỗi */}
            {
                isError && (
                    <FormHelperText className={classes.textErrorForm} id={idError}>
                        {error?.message}
                    </FormHelperText>
                )
            }
           
        </FormControl>
    );
}

export default memo(NumbericTextField);
