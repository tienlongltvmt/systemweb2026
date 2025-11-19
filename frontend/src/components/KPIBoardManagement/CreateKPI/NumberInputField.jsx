import React from 'react';
import { Box, TextField } from '@material-ui/core';
import { useController } from 'react-hook-form';

// Component wrapper đơn giản chỉ dùng cho ZoneLeft
const NumberInputField = ({ name, control, error, type = 'number', center, placeholder = '', disabled = false }) => {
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
                border: isError ? '1px solid #f44336' : '1px solid #e3e3e3',
                borderRadius: 8,
                backgroundColor: disabled ? '#F5F6F8' : '#FFFFFF',
                minHeight: 40,
                height: 40,
                padding: '0px 8px',
                display: 'flex',
                alignItems: 'center',
            }}
            onFocus={(e) => {
                if (!isError) {
                    e.currentTarget.style.borderColor = '#80AFD7';
                }
            }}
            onBlur={(e) => {
                if (!isError) {
                    e.currentTarget.style.borderColor = disabled ? '#e3e3e3' : '#e3e3e3';
                }
            }}
        >
            <TextField
                {...inputProps}
                inputRef={ref}
                type={type}
                placeholder={placeholder}
                error={isError}
                disabled={disabled}
                fullWidth
                InputProps={{
                    disableUnderline: true,
                    style: {
                        fontSize: 14,
                        fontFamily: 'Inter',
                        cursor: disabled ? 'not-allowed' : 'text',
                    },
                    inputProps: {
                        style: {
                            textAlign: center ? 'center' : 'left',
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

export default NumberInputField;






