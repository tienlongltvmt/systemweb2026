import { TextField, InputAdornment } from '@material-ui/core';
import clsx from 'clsx';
import React from 'react';
import { icons } from '@assets/index';
import useStyles from './styles';

const InputSearchOutline = (props) => {
    const {
        value, 
        setValue, 
        placeholder, 
        disabled, 
        handleSearch,
        handleOnChange, 
        showSearchIcon = true,
        isShowSearchIcon,
        height = 24,
        maxLength = 255,
        readonly,
        cursor
    } = props;
    const classes = useStyles();

    const handleChange = (event) => {
        setValue && setValue(event.target.value);
        handleOnChange && handleOnChange(event.target.value);
    };

    const handlePressKey = (event) => {
        if (event.key === 'Enter') {
            return handleSearch && handleSearch();
        }
    };

    const shouldShowSearchIcon =
        typeof isShowSearchIcon === 'boolean' ? isShowSearchIcon : showSearchIcon;

    return (
        <TextField
            value={value}
            disabled={disabled}
            className={clsx(classes.contentInput, {
                [classes.contentInputDisable]: disabled,
            })}
            placeholder={placeholder}
            inputProps={{
                maxLength,
                style: cursor ? { cursor } : undefined,
            }}
            InputProps={{
                disableUnderline: true,
                className: classes.search,
                style: { 
                    height: height,
                    cursor: cursor,
                },
                readOnly: readonly,
                endAdornment: shouldShowSearchIcon ? (
                    <InputAdornment position='end' className={classes.iconRight}>
                        <img
                            className={classes.searchIcon}
                            src={icons.magniferBlack}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleSearch()}
                        />
                    </InputAdornment>
                ) : null,
            }}
            onChange={(val) => {
                handleChange(val);
            }}
            onKeyPress={handlePressKey}
        />
    );
};

export default InputSearchOutline;
