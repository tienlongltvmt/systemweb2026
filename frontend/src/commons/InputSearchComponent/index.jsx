import { Box, TextField, InputAdornment, Typography, CircularProgress } from '@material-ui/core';
import clsx from 'clsx';
import React, { useEffect } from 'react';
import { useController } from 'react-hook-form';
import { icons } from '@assets/index';
import useStyles from './styles';

const InputSearchComponent = (props) => {
    const {
        value, setValue, title, placeholder, require, isNoLabel, disabled, handleSearch, handleOnChange, isLoading,
        showSearchIcon = true, // Mặc định hiển thị icon search
        // custom styles
        labelMarginBottom = 0,
        style = {},
        maxLengthInput = 255,
    } = props;
    const classes = useStyles();

    const handleChange = (event) => {
        setValue && setValue(event.target.value)
        handleOnChange && handleOnChange(event.target.value)
    };

    const handlePressKey = (event) => {
        
        if (event.key === 'Enter') {
            console.log('aaa');
            return handleSearch && handleSearch();
        }
        return null;
    };

    const handleBlur = (event) => {
        const trimmedValue = event.target.value.trim();
        if (trimmedValue !== value) {
            setValue && setValue(trimmedValue);
            handleOnChange && handleOnChange(trimmedValue);
        }
    };

    return (
        <>
            {
                isLoading ? 
                <Box style={{
                    width: '100px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    }} bgcolor='#FFFFFF' borderRadius='10px'>
                    <CircularProgress />
                </Box>
                : 
                <Box
                    className={classes.formContainer}
                    width="100%"
                >
                    {!isNoLabel
                        ? (require
                            ? (<Box display="flex" style={{ justifyContent: 'space-between', marginBottom: labelMarginBottom }}>
                                <div style={{ display: "flex", alignItems: 'center' }}>
                                    <Typography
                                        className={classes.titleVertical}
                                    >{title}</Typography>
                                    <Typography className={classes.required}> &nbsp;*</Typography>
                                    &nbsp;
                                </div>
                            </Box>)
                            : (<Box style={{ display: "flex", justifyContent: 'space-between', position: 'relative', marginBottom: labelMarginBottom }}  >
                                <div style={{ display: "flex", alignItems: 'center' }}>
                                    <Typography
                                        className={classes.titleVertical}
                                    >{title}</Typography>
                                    &nbsp;
                                </div>
                            </Box>)
                        )
                        : null
                    }
                    <TextField
                        value={value}
                        disabled={disabled}
                        className={
                            clsx(classes.contentInput,
                                { [classes.contentInputDisable]: disabled }
                            )
                        }
                        style={style}
                        placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                        InputProps={{
                            disableUnderline: true,
                            className: classes.search,
                            startAdornment: showSearchIcon ?(
                                <InputAdornment InputAdornment position="start"
                                    className={classes.iconLeft}
                                >
                                    <img className={classes.searchIcon} src={icons.inputSearch}
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => handleSearch()}
                                    />
                                </InputAdornment>
                            ) : null,
                        }}
                        inputProps={{
                            maxLength: maxLengthInput,
                        }}
                        onChange={(val) => {
                            handleChange(val);
                        }}
                        onKeyPress={handlePressKey}
                        onBlur={handleBlur}
                    />
                </Box>
            }
        </>
        
    );
};

export default InputSearchComponent;

const styleTextLength = {
    marginLeft: 2,
}

const styleTextError = {
    ...styleTextLength,
    color: "#F64E60",
}