import React from 'react';
import { Checkbox } from '@material-ui/core';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import { makeStyles } from '@material-ui/core/styles';
import FormControlLabel from '@material-ui/core/FormControlLabel';

const useStyle = makeStyles((theme) => ({
    root: {
        padding: '0px 20px',
    },
    checkedCustom: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: '#000000',
        },
    }
}));

const CustomizedCheckedLabel = props => {
    const classes = useStyle();
    const { label, checked, setChecked, readOnly = false } = props;
    const handleChange = (event) => {
        setChecked(event.target.checked);
    };
    return (
        <FormControlLabel
            className={classes.checkedCustom}
            onChange={(e) => handleChange(e)}
            name='isProject'
            control={<Checkbox disabled={readOnly} icon={<img src={borderCheckBox} alt='' />}
                checkedIcon={<img src={iconChecked} alt='' />} />}
            label={label}
            checked={checked}
        />
    );
};
export default CustomizedCheckedLabel;