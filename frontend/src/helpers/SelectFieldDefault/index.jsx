import * as React from 'react';
import { colors } from '@constants/colors';
import clsx from 'clsx';
import { Box, FormHelperText, Typography, FormControl } from '@material-ui/core';
import Select, { components } from 'react-select';
import useStyles from './styles';
import { useController } from 'react-hook-form';
import AsyncSelect from 'react-select/async';
import { useTranslation } from 'react-i18next';

const SingleValueWithTitle = (props) => {
	const { t } = useTranslation();
  const label = props?.data?.label;
  const newLabel = typeof label === 'string' ? label?.split('==') : [];
  const display = newLabel?.length > 0 ? t(newLabel[0]) : t(label);
  return (
      <components.SingleValue {...props} title={display}>
          {props.children}
      </components.SingleValue>
  );
};
const MultiValueLabelWithTitle = (props) => {
	const { t } = useTranslation();
  const label = props?.data?.label;
  const newLabel = typeof label === 'string' ? label?.split('==') : [];
  const display = newLabel?.length > 0 ? t(newLabel[0]) : t(label);
  return (
      <components.MultiValueLabel {...props} title={display}>
          {props.children}
      </components.MultiValueLabel>
  );
};
const ControlWithTitle = (props) => {
	const { t } = useTranslation();
  try {
      const values = props.getValue ? props.getValue() : [];
      const title = Array.isArray(values)
          ? values
              .map((v) => {
                  const label = v?.label;
                  const newLabel = typeof label === 'string' ? label?.split('==') : [];
                  return newLabel?.length > 0 ? t(newLabel[0]) : t(label);
              })
              .filter(Boolean)
              .join(', ')
          : '';
      const innerProps = { ...(props.innerProps || {}), title };
      return <components.Control {...props} innerProps={innerProps} />;
  } catch (e) {
      return <components.Control {...props} />;
  }
};

function SelectFieldDefault(props) {
    const {
        name,
        dataOption,
        onAddAutoComplete,
        isNotAddNew,
        selectInTable,
        onClick,
        readOnly,
        checkBoxDepartment,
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
        requireSignal,
        handleFocus,
        isLoading,
        isMulti,
        onScroll,
        disableLocalFilter = false,
        triggerSearchOnBlur = false,
        hideClearIndicator = false,
        styles = {},
        placeholderNoData = 'Không tìm thấy kết quả',
        styleLabel
    } = props;
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        register,
        name,
        control,
        rules: { required: require || requireSignal },
        defaultValue: defaultValue,
    });
    const { t } = useTranslation();
    const isError = Boolean(error && (error.message || error.type || error));
    const customStyles = {
        indicatorSeparator: () => ({
            display: 'none',
        }),
        control: (provided, state) => {
            const externalStyles = styles?.control ? styles.control(provided, state) : {};
            return {
                ...provided,
                ...externalStyles,
                // height: 36,
                minHeight: 40,
                borderRadius: 8,
                border: `1px solid ${
                    isError 
                        ? '#EE0000' 
                        : state.isFocused 
                            ? '#B3CFE7' 
                            : '#e3e3e3'
                }`,
                boxShadow: 'none !important',
                outline: 'none !important',
                '&:focus': { outline: 'none !important', boxShadow: 'none !important' },
                '&:focus-visible': { outline: 'none !important', boxShadow: 'none !important' },
                '&:focus-within': {
                    border: `1px solid ${isError ? '#EE0000' : '#B3CFE7'}`,
                },
            };
        },
        placeholder: (base) => ({
            ...base,
            color: '#B3CFE7',
        }),
        valueContainer: (provided) => ({
            ...provided,
            padding: '6px 8px',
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
        option: (base, state) => {
            const externalOption = styles?.option ? styles.option(base, state) : {};
            return {
                ...base,
                backgroundColor: state.isSelected ? 'rgba(25, 118, 210, 0.08)' : '',
                cursor: 'pointer',
                '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
                color: colors.systemBlack,
                fontWeight: 400,
                fontSize: 14,
                paddingTop: 10,
                paddingBottom: 10,
                paddingLeft: 12,
                paddingRight: 12,
                ...externalOption,
            };
        },
        menuList: (base) => ({
            ...base,
            padding: 0,
            overflowY: 'auto',
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        // Allow external styles.singleValue override/merge with sensible defaults
        singleValue: (base, state) => {
            const externalSingle = styles?.singleValue ? styles.singleValue(base, state) : {};
            return {
                ...base,
                fontSize: 14,
                fontWeight: 400,
                color: '#333333',
                ...externalSingle,
            };
        },
    };
    const classes = useStyles();
    const handleChangeSelect = (data) => {
        if (data?.label) {
            data = {
                ...data,
                id: data?.id,
                label: data?.label?.trim(),
                value: data?.value,
                is_fund: data?.is_fund,
            };
        }
        handleChange(data);
        return data;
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
    const SelectMenuButton = (props) => {
        const menuListRef = React.useRef(null);
        React.useEffect(() => {
            if (menuListRef.current) {
                menuListRef.current.querySelector('div').onscroll = (event) => {
                    const scrollHeight = parseInt(event.target.scrollHeight);
                    const isScrollView = document.getElementsByClassName(name)[0].scrollTop + 190;
                    const distanceScroll = Number(scrollHeight) - Number(isScrollView);
                    onScroll && onScroll(name, distanceScroll);
                };
            }
        }, [menuListRef]);
        return (
            <div ref={menuListRef}>
                <components.MenuList {...props} className={name}>
                    {props.children}
                </components.MenuList>
            </div>
        );
    };
    const formatOptionLabel = ({ description, label, isDisabled, text }) => {
        const newLabel = typeof label === 'string' ? label?.split('==') : [];

        return (
            <div style={{ zIndex: 100000 }}>
                {isDisabled ? (
                    <div>{text}</div>
                ) : (
                    <div>{newLabel?.length > 0 ? t(newLabel[0]) : t(label)}</div>
                )}
                {description ? <div style={{ color: '#a29d9d' }}>{description}</div> : <></>}
            </div>
        );
    };

    const handleInputChange = (inputValue, { action }) => {
        if (action === 'input-change' && onChangeSearch) {
            onChangeSearch({
                fieldName: props.name,
                inputValue: inputValue || '',
            });
            return;
        }
        if (triggerSearchOnBlur && (action === 'input-blur' || action === 'menu-close')) {
            onChangeSearch({
                fieldName: props.name,
                inputValue: '',
            });
        }
    };
    return (
        <>
            <FormControl
                className={clsx(classes.formControlStyle, {
                    [classes.formControlDisable]: isDisable,
                })}
                fullWidth={!isDisableFullWidth}
                id={id}
            >
                {!isNoLabel ? (
                    require ? (
                        <Box
                            className={clsx({
                                [classes.BoxCheckboxDepartment]: checkBoxDepartment,
                            })}
                        >
                            <Box display='flex' style={{...styleLabel}}>
                                <Typography className={clsx(classes.title, 'custom-title-style')}>
                                    {label}
                                </Typography>
                                <Typography className={classes.required}> &nbsp;*</Typography>
                            </Box>
                            {checkBoxDepartment && checkBoxDepartment()}
                        </Box>
                    ) : (
                        <Typography style={{...styleLabel}} className={clsx(classes.title, 'custom-title-style')}>
                            {label}
                        </Typography>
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
                    // value={onChange.value}
                    onFocus={(val) => (handleFocus ? handleFocus(val) : val)}
                    onChange={(val) =>
                        inputProps.onChange(handleChange ? handleChangeSelect(val) : val)
                    }
                    // onClick={inputProps.onClick || null}
                    options={dataOption}
                    onInputChange={handleInputChange}
                    filterOption={disableLocalFilter ? () => true : undefined}
                    classNamePrefix='select'
                    styles={customStyles}
                    theme={(theme) => ({
                        ...theme,
                        colors: {
                            ...theme.colors,
                            primary: '#B3CFE7',
                            primary25: 'rgba(0,0,0,0.04)',
                            primary50: 'rgba(0,0,0,0.08)'
                        },
                    })}
                    autosize
                    menuShouldBlockScroll
                    menuPosition={menuPosition ? menuPosition : false}
                    //comment because add react-draggable->wrong position menu option
                    maxMenuHeight={190}
                    noOptionsMessage={() =>
                        isSearching
                            ? 'Đang tìm kiếm'
                            : isLoading
                                ? 'Đang tải dữ liệu'
                                : placeholderNoData
                    }
                    isClearable={!readOnly}
                    menuIsOpen={readOnly ? false : undefined}
                    isSearchable={!readOnly}
                    isMulti={isMulti}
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
                    name={name}
                    control={control}
                    components={{
                        MenuList: SelectMenuButton,
                        Option,
                        Control: ControlWithTitle,
                        SingleValue: SingleValueWithTitle,
                        MultiValueLabel: MultiValueLabelWithTitle,
                        ...(hideClearIndicator ? { ClearIndicator: () => null } : {}),
                    }}
                // onFocus={(val)=>handleFocus ? handleFocus(val) : val}
                // defaultMenuIsOpen={true}
                />
                <FormHelperText className={classes.textErrorForm}>
                    {isError && t(error.message)}
                </FormHelperText>
            </FormControl>
        </>
    );
}
export default SelectFieldDefault;
