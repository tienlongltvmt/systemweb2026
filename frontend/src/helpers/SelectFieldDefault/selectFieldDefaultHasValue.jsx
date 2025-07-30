import * as React from 'react';
import { colors } from '@constants/colors';
import { Box, FormHelperText, Typography, FormControl } from '@material-ui/core';
import Select, { components } from 'react-select';
import useStyles from './styles';
import { useController } from 'react-hook-form';
import AsyncSelect from 'react-select/async';
import { useTranslation } from 'react-i18next';

function SelectFieldDefaultHasValue(props) {
    const {
        name,
        dataOption,
        onAddAutoComplete,
        isNotAddNew,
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
        register,
        label,
        require,
        error,
        control,
        handleChange,
        onChangeSearch,
        customClasses,
        isNoLabel,
        notEmpty,
        isSearching,
        menuPosition,
        className,
        id,
        isNoClearable,
        value,
        requireSignal,
        customRequired = false,
    } = props;
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        register,
        name,
        control,
        defaultValue: defaultValue,
        value: value,
        rules: { required: require || requireSignal },
    });
    const { t } = useTranslation();
    const isError = Boolean(error);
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
            minHeight: '40px',
            height: '40px',
            borderWidth: '1px',
            borderRadius: '4px',
            boxShadow: state.isFocused ? 0 : 0,
            '& focus': {
                borderColor: '#CCCCCC',
            },
            '&:hover': {
                borderColor: '#CCCCCC',
            },
        }),
        valueContainer: (provided) => ({
            ...provided,
            height: '40px',
            padding: '0 6px',
        }),
        input: (provided) => ({
            ...provided,
            margin: '0px',
        }),
        dropdownIndicator: (provided) => ({
            ...provided,
        }),
        indicatorSeparator: (provided) => ({
            ...provided,
            display: 'none',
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

    const classes = useStyles();
    const handleChangeSelect = (data) => {
        handleChange(data);
        return data;
    };
    const SelectMenuButton = (props) => {
        return (
            <components.MenuList {...props}>
                {props.children}
                <button>Add new element</button>
            </components.MenuList>
        );
    };
    const formatOptionLabel = ({ description, label }) => (
        <div>
            <div>{label}</div>
            {description ? <div style={{ color: '#a29d9d' }}>{description}</div> : <></>}
        </div>
    );

    return (
        <>
            <FormControl
                className={classes.formControlStyle}
                fullWidth={!isDisableFullWidth}
                id={id}
            >
                {!isNoLabel ? (
                    require ? (
                        <Box display="flex">
                            <Typography className={classes.titleVertical}>{label}</Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                        </Box>
                    ) : (
                        <Typography className={classes.titleVertical}>{label}</Typography>
                    )
                ) : null}

                <Select
                    className={className}
                    {...inputProps}
                    error={isError}
                    inputRef={ref}
                    isDisabled={isDisable}
                    disabled={disabled}
                    defaultValue={defaultValue}
                    formatOptionLabel={formatOptionLabel}
                    value={
                        typeof value === 'object'
                            ? value
                            : dataOption
                            ? dataOption?.find((item) => item.value === value)
                            : ''
                    }
                    onChange={(val) =>
                        inputProps.onChange(handleChange ? handleChangeSelect(val) : val)
                    }
                    // onClick={inputProps.onClick || null}
                    options={isSearching ? [] : dataOption}
                    onInputChange={(inputValue) =>
                        onChangeSearch
                            ? onChangeSearch({ fieldName: name, inputValue: inputValue })
                            : console.log()
                    }
                    classNamePrefix="select"
                    styles={customStyles}
                    autosize
                    menuShouldBlockScroll
                    menuPosition={menuPosition ? menuPosition : false}
                    //comment because add react-draggable->wrong position menu option
                    maxMenuHeight={190}
                    noOptionsMessage={() =>
                        isSearching ? 'Đang tìm kiếm' : 'Không tìm thấy kết quả'
                    }
                    isClearable={!isNoClearable}
                    menuIsOpen={readOnly ? false : undefined}
                    isSearchable={!readOnly}
                    placeholder={
                        <>
                            {require && isNoLabel && !customRequired ? (
                                <Box display="flex">
                                    <Typography className={classes.titleVertical}>
                                        {placeholder}
                                    </Typography>
                                    <Typography className={classes.required}>&nbsp;*</Typography>
                                </Box>
                            ) : (
                                <Typography className={classes.titleVertical}>
                                    {placeholder}
                                </Typography>
                            )}
                        </>
                    }
                    name={name}
                    control={control}
                    // components={{ MenuList: SelectMenuButton }} todo select next page
                />
                <FormHelperText className={classes.textErrorForm}>
                    {isError && t(error.message)}
                </FormHelperText>
            </FormControl>
        </>
    );
}
export default SelectFieldDefaultHasValue;
