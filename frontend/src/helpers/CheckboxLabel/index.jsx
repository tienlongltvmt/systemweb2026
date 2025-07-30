import React from 'react';
import {
    Box, Divider, Grid, Collapse,
    LinearProgress, TextField, Checkbox, FormControlLabel, Input
} from '@material-ui/core';
import useStyles from './styles';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import icons from '@assets/icon';
import clsx from 'clsx';

const CheckboxLabelcustom = props => {
    const classes = useStyles();
    const { checked, handleChange, label ,disabled} = props;
    return (
        <FormControlLabel
            className={clsx(classes.checkedCustom,{[classes.disabled]:disabled})}
            name='checkbox'
            control={<Checkbox
                checked={checked}
                onClick={(e) => handleChange(e)}
                disabled={disabled}
                icon={<img src={disabled ? icons.disabledCheckbox : borderCheckBox} alt='' />}
                checkedIcon={<img src={disabled? icons.disableChecked : iconChecked} alt='' />} />}
            label={label || ''}
            disabled={disabled}
        />
    );
};

export default CheckboxLabelcustom;