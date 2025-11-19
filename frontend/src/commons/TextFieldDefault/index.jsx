import { Box, FormHelperText, TextField, Typography } from '@material-ui/core';
import clsx from 'clsx';
import React, { useEffect } from 'react';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';
import { makeStyles } from '@material-ui/core/styles';

const usePlaceholderStyles = makeStyles(() => ({
  input: (props) => ({
    '&::placeholder': {
        opacity: 1,
        color: '#7C8694 !important',
      ...(props?.stylePlaceholder || {}),
    },
    textAlign: props?.center ? 'center' : 'left',
  }),
}));

const TextFieldDefault = (props) => {
    const {
        name,
        control,
        error,
        value,
        setValue,
        title,
        customTitleStyle,
        placeholder,
        require,
        isNoLabel,
        titleWrapperStyle,
        labelMarginBottom,
        isCountLength,
        maxLength,
        disabled,
        type = 'text',
        handleOnBlur,
        idError,
        handleOnChange,
        isTel,
        suffixComponent,
        textFieldStyle,
        stylePlaceholder,
        blockZeroNegative,
        limitNumber
    } = props;
    const classes = useStyles();
    const placeholderClasses = usePlaceholderStyles({ stylePlaceholder, center: props?.center });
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
    const handleChange = (event) => {
        setValue && setValue(event.target.value, name);
        handleOnChange && handleOnChange(name, event.target.value);
    };
    const handleBlur = (event) => {
        handleOnBlur(name, event.target.value);
        event.preventDefault();
        return event;
    };
    return (
        <Box
            className={clsx(classes.formContainer, {
                [classes.formContainerShowBorderErrorSubmit]: isError,
            })}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display='flex' style={{ justifyContent: 'space-between', marginBottom: labelMarginBottom, ...(titleWrapperStyle || {}) }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Typography className={classes.titleVertical} style={customTitleStyle}>{title}</Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            &nbsp;
                        </div>
                        {isCountLength && (
                            <Typography>
                                {t('so_ky_tu')}:
                                <span
                                    style={
                                        value?.length > maxLength ? styleTextError : styleTextLength
                                    }
                                >
                                    {value?.length ? value?.length : 0}/{maxLength}
                                </span>
                            </Typography>
                        )}
                        {suffixComponent && suffixComponent}
                    </Box>
                ) : (
                    <Box
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            position: 'relative',
                            marginBottom: labelMarginBottom,
                            ...(titleWrapperStyle || {}),
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Typography className={classes.titleVertical} style={customTitleStyle}>{title}</Typography>
                            &nbsp;
                            {isCountLength && (
                                <Typography style={{ position: 'absolute', right: 0 }}>
                                    {t('so_ky_tu')}:
                                    <span
                                        style={
                                            value?.length > maxLength
                                                ? styleTextError
                                                : styleTextLength
                                        }
                                    >
                                        {value?.length ? value?.length : 0}/{maxLength}
                                    </span>
                                </Typography>
                            )}
                            {suffixComponent && suffixComponent}
                        </div>
                    </Box>
                )
            ) : null}
            <TextField
                type={type}
                value={value}
                defaultValue={inputProps?.value}
                inputRef={ref}
                disabled={disabled}
                className={clsx(
                    classes.contentInput,
                    { [classes.contentInputError]: !disabled && isError },
                    { [classes.contentInputDisable]: disabled },
                    { [classes.contentInputTel]: isTel }
                )}
                style={textFieldStyle}
                placeholder={require && isNoLabel && placeholder ? `${placeholder} *` : (placeholder || '')}
                control={control}
                InputProps={{
                    disableUnderline: true,
                    classes: {
                        input: placeholderClasses.input,
                    },
                }}
                inputProps={props.inputProps || {}}
                onChange={(val) => {
                    handleChange(val);
                    inputProps.onChange(val);
                }}
                onBlur={(val) => inputProps.onBlur(handleOnBlur ? handleBlur(val) : val)}
                onInput={(e) => {
                // ✅ Giới hạn độ dài ký tự
                if (maxLength) e.target.value = e.target.value.slice(0, maxLength);

                // ✅ Nếu bật limitNumber và là input number
                if (limitNumber && type === 'number') {
                    const val = parseFloat(e.target.value);

                    // ❌ Không cho nhập số âm, 0, hoặc > 100
                    if (isNaN(val) || val <= 0 || val > 100) {
                    e.target.value = '';
                    }
                }
                }}
            />

            <FormHelperText className={classes.textErrorForm} id={idError}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default TextFieldDefault;

const styleTextLength = {
    marginLeft: 2,
};

const styleTextError = {
    ...styleTextLength,
    color: '#F64E60',
};
