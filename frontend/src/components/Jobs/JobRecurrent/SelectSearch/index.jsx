import { Box, CircularProgress, FormControl, FormHelperText, Typography } from '@material-ui/core';
import * as React from 'react';
import { useController } from 'react-hook-form';
import Select, { components } from 'react-select';
import useStyles from './styles';
import clsx from 'clsx';
import { colors } from '@constants/colors';
import { useTranslation } from 'react-i18next';

function SelectSearch(props) {
    const {
        name,
        error,
        control,
        id,
        isLoadMore,
        checkBoxDepartment,
        value,
        setValue,
        dataOption,
        label,
        placeholder,
        isNoLabel,
        isLoading,
        isSearching,
        require,
        isClearable = true,
        isDisable,
        isMulti,
        showCheckBox,
        onChangeSearch,
        handleFocus,
        handleChange,
        menuPosition,
        styles = {},
        onScroll,
        totalRecord,
        titleClassName,
        labelMarginBottom = 0,
        inputMaxLength = 255,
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

    const { t } = useTranslation();
    const isError = Boolean(error);
    const classes = useStyles();

    // controlled input value for react-select to enforce external max length
    const [searchInput, setSearchInput] = React.useState('');

    const SelectMenuButton = (props) => {
        const menuListRef = React.useRef(null);
        React.useEffect(() => {
            if (menuListRef.current) {
                menuListRef.current.querySelector('div').onscroll = (event) => {
                    const target = event.target;
                    const distanceScroll = target.scrollHeight - (target.scrollTop + target.clientHeight);
                    Number(totalRecord) > dataOption?.length &&onScroll && onScroll(name, distanceScroll);
                };
            }
        }, [menuListRef]);
        return (
            <>
                <div
                    className={classes.divLoadMore}
                    style={{ visibility: isLoadMore ? 'visible' : 'hidden' }}
                >
                    <CircularProgress />
                    {/* <Typography style={{textAlign: "center"}}>Đang tải thêm dữ liệu xin vui lòng đợi </Typography> */}
                </div>
                <div ref={menuListRef}>
                    <components.MenuList {...props} className={name}>
                        {props.children}
                    </components.MenuList>
                </div>
            </>
        );
    };

    const Option = (props) => {
        const ref = React.useRef();

        React.useEffect(() => {
            props.isSelected &&
                ref.current.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'start',
                });
        }, [props.isSelected]);

        return <components.Option {...props} innerRef={ref} />;
    };

    const formatOptionLabel = ({ description, label, isDisabled, text }) => {
        const newLabel = typeof label === 'string' ? label?.split('==') : [];

        return (
            <div style={{ zIndex: 100000 }}>
                {isDisabled ? (
                    <div>{t(text)}</div>
                ) : (
                    <div>{newLabel?.length > 0 ? t(newLabel[0]) : t(label)}</div>
                )}
                {description ? <div style={{ color: '#a29d9d' }}>{t(description)}</div> : <></>}
            </div>
        );
    };

    const customStyles = {
        indicatorSeparator: () => ({
            display: 'none',
        }),
        control: (provided, state) => ({
            ...provided,
            cursor: 'pointer',
            minHeight: 40,
            borderRadius: 8,
            border: `1px solid ${isError ? colors.redC1 : state.isFocused ? '#B3CFE7' : '#E3E3E3'}`,
            boxShadow: 'none',
            outline: 'none',
            '&:focus': { outline: 'none', boxShadow: 'none' },
            '&:focus-visible': { outline: 'none', boxShadow: 'none' },
            // keep border color unchanged on hover
            '&:hover': {
                border: `1px solid ${isError ? colors.redC1 : state.isFocused ? '#B3CFE7' : '#E3E3E3'}`,
                boxShadow: 'none',
            },
            // keep focus blue only when focused
            '&:focus-within': { border: '1px solid #B3CFE7' },
        }),
        multiValue: (base) => ({
            ...base,
            backgroundColor: '#CCDFEF',
            borderRadius: 8,
        }),
        multiValueLabel: (base) => ({
            ...base,
            color: '#1C2D44',
            fontWeight: 400,
            paddingRight: 6,
            fontSize: 14,
            paddingTop: 1,
            paddingBottom: 1,
        }),
        placeholder: (base) => ({
            ...base,
            color: '#7C8694 !important',
        }),
        valueContainer: (provided) => ({
            ...provided,
            // padding: '6px 8px',
            paddingLeft: 16,
        }),
        input: () => ({
            display: 'inline',
        }),
        menu: (provided, state) => ({
            ...provided,
            border: '1px solid #D8D8D8',
            borderRadius: 16,
            marginTop: 8,
            zIndex: 9999,
            boxShadow: 'unset',
        }),
        option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected ? 'rgba(25, 118, 210, 0.08)' : '',
            cursor: 'pointer',
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
            color: colors.systemBlack,
            fontWeight: 400,
            paddingTop: 10,
            paddingBottom: 10,
            paddingLeft: 12,
            paddingRight: 12,
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menuList: (base) => ({
            ...base,
            // kill the white space on first and last option
            padding: 0,
            overflowY: 'auto',
        }),
    };

    return (
        <>
            <FormControl className={classes.formControlStyle} id={id}>
                {!isNoLabel ? (
                    require ? (
                        <Box
                            display='flex'
                            className={clsx({
                                [classes.BoxCheckboxDepartment]: checkBoxDepartment,
                            })}
                            style={{ marginBottom: labelMarginBottom }}
                        >
                            <Typography className={clsx(classes.title, titleClassName)}>
                                {label}
                            </Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            {checkBoxDepartment && checkBoxDepartment()}
                        </Box>
                    ) : (
                        <Typography
                            className={classes.title}
                            style={{ marginBottom: labelMarginBottom }}
                        >
                            {label}
                        </Typography>
                    )
                ) : null}

                <Select
                    styles={{ ...customStyles, ...styles }}
                    isDisabled={isDisable}
                    value={isMulti ? (Array.isArray(value) ? value : []) : value}
                    isMulti={isMulti}
                    formatOptionLabel={formatOptionLabel}
                    onFocus={(val) => (handleFocus ? handleFocus(val) : val)}
                    onChange={(val) => {
                        inputProps.onChange(val);
                        setValue && setValue(val);
                        handleChange && handleChange(val, name);
                    }}
                    options={isSearching ? [] : Array.isArray(dataOption) ? dataOption : []}
                    inputValue={searchInput}
                    onInputChange={(inputValue, { action }) => {
                        if (typeof inputValue !== 'string') return;
                        if (onChangeSearch) {
                            const limited = inputValue.slice(0, Number(inputMaxLength) || 0);
                            setSearchInput(limited.trim());
                            onChangeSearch({
                                fieldName: name,
                                inputValue: inputValue.trim(),
                            });
                        }
                    }}
                    //comment because add react-draggable->wrong position menu option
                    noOptionsMessage={() =>
                        isSearching
                            ? 'Đang tìm kiếm'
                            : isLoading
                            ? 'Đang tải dữ liệu'
                            : 'Không tìm thấy kết quả'
                    }
                    isClearable={isClearable}
                    isSearchable={true}
                    placeholder={
                        <>
                            {require && isNoLabel ? (
                                <Box display='flex'>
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
                    maxMenuHeight={220}
                    menuPosition={menuPosition ? menuPosition : false}
                    components={{ MenuList: SelectMenuButton, Option }}
                    hideSelectedOptions={false}
                    // defaultMenuIsOpen={true}
                    // focus error
                    error={isError}
                    theme={(theme) => ({
                        ...theme,
                        colors: {
                            ...theme.colors,
                            primary: '#B3CFE7',
                            primary25: 'rgba(0,0,0,0.04)',
                            primary50: 'rgba(0,0,0,0.08)'
                        },
                    })}
                />
                <FormHelperText className={classes.textErrorForm}>
                    {isError && t(error.message)}
                </FormHelperText>
            </FormControl>
        </>
    );
}
export default SelectSearch;
