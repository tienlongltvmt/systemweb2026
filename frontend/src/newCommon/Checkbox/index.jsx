import React, { useState } from 'react';
import CheckIcon from '@material-ui/icons/Check';
import { Box, Checkbox as DefaultCheckbox, makeStyles } from '@material-ui/core';

const Checkbox = ({ checked, onChange, ...rest }) => {
    const onChecked = (e) => {
        onChange && onChange(e);
    };

    const CustomCheckedIcon = () => (
        <Box
            style={{
                width: '24px',
                height: '24px',
                opacity: '1px',
                borderRadius: '8px',
                padding: '4px',
                borderWidth: '1px',
                border: checked ? '1.5px solid #005FAF' : '1px solid #E3E3E3',
            }}
            display='flex'
            alignItems='center'
            justifyContent='center'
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
                border: '1px solid #E3E3E3',
            }}
            bgcolor='#fff'
        />
    );

    return (
        <DefaultCheckbox
            {...rest}
            color='default'
            icon={<CustomUncheckedIcon />}
            checkedIcon={<CustomCheckedIcon />}
            checked={checked}
            onChange={onChecked}
        />
    );
};

export default Checkbox;
