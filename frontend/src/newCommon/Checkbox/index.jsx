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

    // Tách style/ restStyle khỏi rest (nếu được truyền từ ngoài)
    const {
        style: checkboxStyle = {},
        restStyle: customCheckboxStyle = {},
        ...restProps
    } = rest || {};

    const borderColor = disabled
        ? '#C7CFDC'
        : checked
        ? '#005FAF'
        : '#7C8694';
    const backgroundColor = disabled ? '#F6F7FB' : '#fff';
    const iconColor = disabled ? '#A8B2C4' : '#005FAF';

    const CustomCheckedIcon = () => (
        <Box
            style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                padding: 4,
                border: `1.5px solid ${borderColor}`,
                background: backgroundColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
            }}
            justifyContent={justifyContent}
        >
            <CheckIcon
                style={{
                    fontSize: 16,
                    color: iconColor,
                }}
            />
        </Box>
    );

    const CustomUncheckedIcon = () => (
        <Box
            style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                padding: 4,
                border: `1px solid ${borderColor}`,
                background: backgroundColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
            }}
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
                    ...(checkboxStyle || {}),
                    ...(customCheckboxStyle || {}),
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
