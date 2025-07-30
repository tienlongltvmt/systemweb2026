import React from 'react';
import { Checkbox } from '@material-ui/core';

const CustomizedChecked = props => {
    const { checked, setChecked} = props;
    const handleChange = (event) => {
        setChecked(event.target.checked);
    };
    return (
        <Checkbox
            color="primary"
            checked={checked}
            onChange={handleChange}
            inputProps={{
                'aria-label': 'select all desserts',
            }}
            sx={{
                '& .MuiSvgIcon-root': { fontSize: 24 },
                color: '#B3B3B3',
                '&.Mui-checked': {
                    color: '#4F4F4F',
                },
                '& .MuiCheckbox-indeterminate': {
                    color: '#4F4F4F !important',
                    background: '#4F4F4F !important',
                },
            }}
        />
    );
};
export default CustomizedChecked;