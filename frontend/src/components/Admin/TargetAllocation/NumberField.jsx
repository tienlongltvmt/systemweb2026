import React from 'react';
import { Box, TextField, makeStyles } from '@material-ui/core';
import { useController } from 'react-hook-form';

const useStyles = makeStyles(() => ({
    inputBase: {
        fontSize: 14,
        fontFamily: 'Inter',
        fontStyle: 'normal',
        '&::placeholder': {
            fontStyle: 'normal',
            fontSize: '13px'
        },
    },
}));

// Component wrapper đơn giản chỉ dùng cho ZoneLeft
const NumberField = ({
    name,
    control,
    error,
    type = 'number',
    center,
    placeholder = '',
    disabled = false,
    defaultValue = '',
    max,
    hideIfViewModeAndZero = false,
    inputStyle = {},
}) => {
    const classes = useStyles();

    const {
        field: { ref, ...inputProps },
    } = useController({
        name,
        control,
        defaultValue: defaultValue ?? '',
    });

    const isError = Boolean(error);

    // Nếu hideIfViewModeAndZero = true và giá trị = 0, không hiển thị gì
    if (hideIfViewModeAndZero && (inputProps.value === 0 || inputProps.value === '0' || inputProps.value === '')) {
        return null;
    }

    return (
        <Box
            style={{
                width: '100%',
                border: isError 
                    ? '1px solid #f44336' 
                    : disabled 
                        ? 'none' 
                        : '1px solid #e3e3e3',
                borderRadius: 8,
                backgroundColor: disabled ? 'transparent' : '#FFFFFF',
                minHeight: 30,
                height: 30,
                padding: '0px 8px',
                display: 'flex',
                alignItems: 'center',
                cursor: disabled ? 'auto' : 'text',
            }}
            onFocus={(e) => {
                if (!isError && !disabled) {
                    e.currentTarget.style.borderColor = '#80AFD7';
                }
            }}
            onBlur={(e) => {
                if (!isError && !disabled) {
                    e.currentTarget.style.borderColor = '#e3e3e3';
                }
            }}
        >
            <TextField
                {...inputProps}
                inputRef={ref}
                type={type}
                placeholder={disabled ? '' : placeholder}  
                error={isError}
                disabled={disabled}
                fullWidth
                InputProps={{
                    disableUnderline: true,
                    classes: {
                        input: classes.inputBase,
                    },
                }}
                inputProps={{
                    min: 0,
                    max: max,
                    style: {
                        textAlign: center ? 'center' : 'left',
                        cursor: disabled ? 'auto' : 'text',
                        color: disabled ? 'black' : '',
                        ...inputStyle,
                    },
                }}
                style={{
                    border: 'none',
                }}
                onKeyDown={(e) => {
                    if (e.key === '-' || e.key === '+' || e.key === 'e' || e.key === 'E') {
                        e.preventDefault();
                    }
                }}
                onInput={(e) => {
                    const value = e.target.value;
                    // Chặn số âm
                    if (value && parseFloat(value) < 0) {
                        e.target.value = inputProps.value || '';
                        return;
                    }
                    // Chặn số lớn hơn max (nếu có max)
                    if (max !== undefined && value && parseFloat(value) > max) {
                        e.target.value = inputProps.value || '';
                        return;
                    }
                }}
                onChange={(e) => {
                    inputProps.onChange(e.target.value);
                }}
            />
        </Box>
    );
};

export default NumberField;






