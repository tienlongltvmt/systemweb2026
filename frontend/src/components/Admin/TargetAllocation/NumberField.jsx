import React from 'react';
import { Box, TextField } from '@material-ui/core';
import { useController } from 'react-hook-form';

// Component wrapper đơn giản chỉ dùng cho ZoneLeft
const NumberField = ({ name, control, error, type = 'number', center, placeholder = '', disabled = false }) => {
    const {
        field: { ref, ...inputProps },
    } = useController({
        name,
        control,
        defaultValue: '',
    });

    const isError = Boolean(error);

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
                    style: {
                        fontSize: 14,
                        fontFamily: 'Inter',
                        cursor: disabled ? 'auto' : 'text',
                    },
                    inputProps: {
                        style: {
                            textAlign: center ? 'center' : 'left',
                            cursor: disabled ? 'auto' : 'text',
                        },
                    },
                }}
                style={{
                    border: 'none',
                }}
            />
        </Box>
    );
};

export default NumberField;






