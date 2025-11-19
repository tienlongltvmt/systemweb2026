import React from 'react';
import CheckIcon from '@material-ui/icons/Check';
import { Box, Checkbox as DefaultCheckbox, Typography } from '@material-ui/core';

const Checkbox = ({ 
    checked, 
    onChange, 
    label, 
    showLabel = true,
    labelStyle = {},
    containerStyle = {},
    disabled = false,
    justifyContent = 'center',
    ...rest 
}) => {
    const onChecked = (e) => {
        onChange && onChange(e);
    };

    // Tách style ra khỏi rest để merge đúng và ghi đè padding mặc định
    const { restStyle = {}, ...restProps } = rest || {};


    const CustomCheckedIcon = () => (
        <Box
            style={{
                width: '24px',
                height: '24px',
                opacity: '1px',
                borderRadius: '8px',
                padding: '4px',
                borderWidth: '1px',
                border: checked ? '1.5px solid #005FAF' : '1px solid #7C8694',
            }}
            display='flex'
            alignItems='center'
            justifyContent={justifyContent}
            bgcolor='#fff'
        >
            <CheckIcon style={{ fontSize: 16, color: '#005FAF' }} />
        </Box>
    );

    const CustomUncheckedIcon = () => (
        <Box
            style={{
                width: '24px',
                height: '24px',
                opacity: '1px',
                borderRadius: '8px',
                padding: '4px',
                borderWidth: '1px',
                border: `1px solid ${disabled ? '#E3E3E3' : '#7C8694'}`,

            }}
            bgcolor='#fff'
        />
    );

    return (
        <Box 
            display="flex" 
            alignItems="center" 
            justifyContent={justifyContent}
            style={containerStyle}
        >
            <DefaultCheckbox
                color='default'
                icon={<CustomUncheckedIcon />}
                checkedIcon={<CustomCheckedIcon />}
                checked={checked}
                onChange={onChecked}
                disabled={disabled}
                {...restProps}
                style={{
                    ...(restProps.style || {}),
                    ...(restStyle || {}),
                }}
            />
            {showLabel && label && (
                <Typography 
                    style={{
                        fontSize: '14px',
                        color: '#151515',
                        marginLeft: '8px',
                        ...labelStyle
                    }}
                >
                    {label}
                </Typography>
            )}
        </Box>
    );
};

export default Checkbox;
