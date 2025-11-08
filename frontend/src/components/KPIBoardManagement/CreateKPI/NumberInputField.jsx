import React from 'react';
import { Box, TextField } from '@material-ui/core';
import { useController } from 'react-hook-form';

// Component wrapper đơn giản chỉ dùng cho ZoneLeft
const NumberInputField = ({ name, control, error, type = 'number', center, placeholder = '' }) => {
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
                backgroundColor: '#FFFFFF',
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
                    e.currentTarget.style.borderColor = '#e3e3e3';
                }
            }}
        >
            <TextField
                {...inputProps}
                inputRef={ref}
                type={type}
                placeholder={placeholder}
                error={isError}
                fullWidth
                InputProps={{
                    disableUnderline: true,
                    style: {
                        textAlign: center ? 'center' : 'left',
                        fontSize: 14,
                        fontFamily: 'Inter',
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





