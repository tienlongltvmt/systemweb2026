import React, { useEffect } from 'react';
import { colors } from '@constants/colors';
import { Box, FormHelperText, Typography, FormControl } from '@material-ui/core';
import Select, { components } from 'react-select';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';

function SelectField(props) {
    const {
        name,
        data,
        onAddAutoComplete,
        widthElement,
        selectInTable,
        onClick,
        readOnly,
        validateSearch,
        placeholder,
        isNotRefresh,
        apiName,
        isDisableFullWidth,
        isDisable,
        disabled,
        defaultValue,
        title,
        require,
        error,
        handleOnChange,
        isSearching,
        customClasses,
        length,
        propStyles,
        register,
        control,
        hiddenClear,
        className,
        isDisableSearchLocal,
        handleInputChange,
        stylePlaceHoler,
    } = props;
    const valueOptions = data.filter(
        (option) => option.value === defaultValue || option.value === defaultValue?.value
    );
    // const {
    //     field: { ref, ...inputProps },
    //     fieldState: { invalid, isTouched, isDirty },
    // } = useController({
    //     register,
    //     name,
    //     control,
    //     rules: { required: require },
    //     defaultValue
    // });
    const isError = Boolean(error);
    const { t } = useTranslation();
    const customStyles = {
        control: (provided, state) => ({
            ...provided,
            background: isDisable ? colors.borderGray : colors.white,
            borderColor: validateSearch
                ? colors.borderGray
                : isError
                ? colors.pink
                : disabled
                ? colors.borderGray
                : colors.mediumGray,
            minHeight: '32px',
            height: '32px',
            borderWidth: '1px',
            borderRadius: '5px',
            boxShadow: state.isFocused ? 0 : 0,
            '& focus': {
                borderColor: colors.blue,
            },
            '&:hover': {
                borderColor: colors.blue,
            },
        }),
        valueContainer: (provided) => ({
            ...provided,
            height: '31px',
            padding: '0 6px',
        }),
        input: (provided) => ({
            ...provided,
            margin: '0px',
        }),
        indicatorsContainer: (provided) => ({
            ...provided,
            height: '31px',
        }),
        option: (base) => ({
            ...base,
        }),
        menuList: (base) => ({
            ...base,
            // kill the white space on first and last option
            padding: 0,
            overflowY: 'auto',
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menu: (provided, state) => ({
            ...provided,
            marginTop: 0,
            zIndex: 9999,
        }),
    };
    const customOnTableStyles = {
        ...customStyles,
        control: (provided, state) => ({
            ...provided,
            background: disabled ? colors.gray : colors.white,
            borderColor: isError ? colors.pink : colors.white,
            marginTop: isError ? '10px' : '0px',
            minHeight: '31px',
            height: '31px',
            boxShadow: state.isFocused ? 0 : 0,
            '& focus': {
                borderColor: colors.blue,
            },
            '&:hover': {
                borderColor: colors.blue,
            },
        }),
        dropdownIndicator: (provided, state) => ({
            ...provided,
            display: state.isFocused ? 'flex' : 'none',
        }),
        indicatorSeparator: (provided, state) => ({
            ...provided,
            display: state.isFocused ? 'flex' : 'none',
        }),
        clearIndicator: (provided, state) => ({
            ...provided,
            display: state.isFocused ? 'flex' : 'none',
        }),
        placeholder: (provided, state) => ({
            ...provided,
            fontStyle: 'italic',
            display: state.isFocused ? 'flex' : 'none',
            maxWidth: 'calc(100% - 8px)',
            overflow: 'hidden',
            position: 'absolute',
            textOverFlow: 'ellipsis',
            whiteSpace: 'nowrap',
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    };
    const classes = useStyles();
    return (
        <>
            <FormControl
                className={classes.formControlStyle}
                style={{ width: widthElement ? widthElement : `${90 / length}%`, ...propStyles }}
                fullWidth={!isDisableFullWidth}
            >
                {require ? (
                    <Box display="flex">
                        <Typography className={classes.titleVertical}>{title}</Typography>
                        <Typography className={classes.required}>*</Typography>
                    </Box>
                ) : (
                    <Typography className={classes.titleVertical}>{title}</Typography>
                )}

                <Select
                    // {...inputProps}
                    className={className}
                    fullWidth
                    isDisabled={isDisable}
                    defaultValue={defaultValue || undefined}
                    // value={onChange.value}
                    value={defaultValue?.value ? defaultValue : valueOptions}
                    onChange={handleOnChange ? (val) => handleOnChange(name, val) : null}
                    onInputChange={(event) => handleInputChange(name, event)}
                    // onBlur={() => inputProps.onBlur(inputProps.value)}
                    // onClick={inputProps.onClick || null}
                    options={data}
                    classNamePrefix="select"
                    styles={selectInTable ? customOnTableStyles : customStyles}
                    autosize
                    menuShouldBlockScroll
                    menuPosition="fixed"
                    maxMenuHeight={190}
                    noOptionsMessage={() =>
                        isSearching ? 'Đang tìm kiếm' : 'Không tìm thấy kết quả'
                    }
                    // isClearable={!readOnly}
                    isClearable={!readOnly && !hiddenClear}
                    menuIsOpen={readOnly ? false : undefined}
                    isSearchable={!readOnly}
                    placeholder={
                        <p className={stylePlaceHoler} style={{ color: 'black' }}>
                            {placeholder}
                        </p>
                    }
                    name={name}
                    control={control}
                />
                <FormHelperText className={classes.textErrorForm}>
                    {isError && t(error.message)}
                </FormHelperText>
            </FormControl>
        </>
    );
}
export default SelectField;
