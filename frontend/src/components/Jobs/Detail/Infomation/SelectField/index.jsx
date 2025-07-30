import { Box, FormControl, FormHelperText, Typography } from '@material-ui/core';
import * as React from 'react';
import { useController } from 'react-hook-form';
import Select from 'react-select';
import useStyles from './styles';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';

const customStyles = {
    control: (provided, state) => ({
        ...provided,
        height: 36,
        minHeight: 36,
        borderRadius: 10,
        borderColor: '#D8D8D8 !important',
        boxShadow: 'none !important',
        '&:hover': {
            border: '1px solid #D8D8D8',
        },
    }),
    menu: (provided, state) => ({
        ...provided,
        border: '1px solid #D8D8D8',
        borderRadius: 5,
    }),
    option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected ? 'rgba(25, 118, 210, 0.08)' : 'white',
        cursor: 'pointer',
        '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
        },
        color: '#000000',
    }),
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    menu: (provided, state) => ({
        ...provided,
        marginTop: 0,
        zIndex: 9999,
    }),
};
function SelectField(props) {
    const {
        name,
        error,
        control,
        id,
        styleComponent = {
            multiValueRemove: (styles, { data }) => ({
                ...styles,
                display: 'none',
            }),
            indicatorsContainer: (styles, { data }) => ({
                ...styles,
                display: 'none',
            }),
            valueContainer: (styles, { data }) => ({
                ...styles,
                backgroundColor: '#F5F5F5',
            }),
            menu: (styles, { data }) => ({
                ...styles,
                display: 'none',
            }),
            control: (styles, { data }) => ({
                ...styles,
                height: 36,
                minHeight: 36,
                borderRadius: 10,
                borderColor: '#D8D8D8 !important',
                boxShadow: 'none !important',
                '&:hover': {
                    border: '1px solid #D8D8D8',
                },
                backgroundColor: '#F5F5F5',
            }),
        },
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
        onChangeSearch,
        handleFocus,
        handleChange,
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
    const history = useHistory();
    const handleChangeSelect = (data) => {
        isMulti &&
            isDisable &&
            history.push({ pathname: `${PATH_ROUTE.detailRequestNew}/${data}` });
    };
    const formatOptionLabel = ({ description, label, isDisabled, text, id }) => {
        const newLabel = typeof label === 'string' ? label?.split('==') : [];

        return (
            <div style={{ zIndex: 100000 }} onClick={() => handleChangeSelect(id)}>
                {isDisabled ? (
                    <div>{text}</div>
                ) : (
                    <div>{newLabel?.length > 0 ? newLabel[0] : label}</div>
                )}
                {description ? <div style={{ color: '#a29d9d' }}>{description}</div> : <></>}
            </div>
        );
    };
    const style = isMulti && isDisable ? { ...customStyles, ...styleComponent } : customStyles;
    return (
        <>
            <FormControl className={classes.formControlStyle} id={id}>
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
                    styles={style}
                    inputRef={ref}
                    isDisabled={isDisable && isMulti ? false : isDisable}
                    value={value}
                    formatOptionLabel={formatOptionLabel}
                    isMulti={isMulti}
                    onFocus={(val) => (handleFocus ? handleFocus(val) : val)}
                    onChange={(val) => {
                        inputProps.onChange(val);
                        setValue && setValue(val);
                        handleChange && handleChange(val);
                    }}
                    options={isSearching ? [] : dataOption}
                    onInputChange={(inputValue) =>
                        onChangeSearch
                            ? onChangeSearch({ fieldName: name, inputValue: inputValue })
                            : console.log()
                    }
                    //comment because add react-draggable->wrong position menu option
                    noOptionsMessage={() =>
                        isSearching
                            ? 'Đang tìm kiếm'
                            : isLoading
                            ? 'Đang tải dữ liệu'
                            : 'Không tìm thấy kết quả'
                    }
                    isClearable={isClearable}
                    isSearchable={isDisable && isMulti ? false : true}
                    placeholder={
                        <>
                            {require && isNoLabel ? (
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
                    maxMenuHeight={220}
                />
                <FormHelperText className={classes.textErrorForm}>
                    {isError && t(error.message)}
                </FormHelperText>
            </FormControl>
        </>
    );
}
export default SelectField;
