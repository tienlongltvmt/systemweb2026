import { Box, FormControl, FormHelperText, Typography } from '@material-ui/core';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import React from 'react';
import { useController } from 'react-hook-form';
import Checkbox from '@material-ui/core/Checkbox';
import TextField from '@material-ui/core/TextField';
import ExpandMoreOutlinedIcon from '@material-ui/icons/ExpandMoreOutlined';
import Autocomplete from '@material-ui/lab/Autocomplete';
import { withStyles } from '@material-ui/styles';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';

const SelectFieldCustom = (props) => {
    const classes = useStyles();
    const {
        error,
        control,
        name,
        data,
        label,
        placeholder,
        require,
        isNoLabel,
        value = '',
        setValue,
        disabled,
        readOnly,
        // key,
    } = props;
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        rules: { required: require },
        defaultValue: value,
    });

    const isError = Boolean(error);
    const { t } = useTranslation();
    return (
        <FormControl className={classes.formControlStyle}>
            {!isNoLabel ? (
                require ? (
                    <Box display="flex">
                        <Typography className={classes.title}>{label}</Typography>
                        <Typography className={classes.required}> &nbsp;*</Typography>
                    </Box>
                ) : (
                    <Typography className={classes.title}>{label}</Typography>
                )
            ) : null}
            <Select
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                readOnly={readOnly}
                className={classes.selectField}
                onChange={(val) => {
                    inputProps.onChange(val);
                    setValue(val.target.value);
                }}
            >
                {data &&
                    Array.isArray(data) &&
                    data.map((item) => (
                        <MenuItem value={item?.value} key={item?.value} style={{ fontSize: 14 }}>
                            {item?.label}
                        </MenuItem>
                    ))}
            </Select>
            {isError && (
                <FormHelperText className={classes.textErrorForm}>
                    {t(error.message)}
                </FormHelperText>
            )}
        </FormControl>
    );
};
export default SelectFieldCustom;
