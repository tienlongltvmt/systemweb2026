import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import { TextField, FormHelperText, Box, Typography, Tooltip } from '@material-ui/core';
import useStyles from './styles';
import { Editor } from '@tinymce/tinymce-react';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

const TextFieldCustom = (props) => {
    const {
        id,
        title,
        defaultValue,
        placeholder,
        disableUnderline,
        disabled,
        value,
        name,
        fullWidth,
        type,
        require,
        multiline,
        maxLength,
        isNoLabel,
        noBorder,
        rows,
        requireSignal,
        handleOnChange,
        control,
        error,
        valueLength,
        isCountLength,
        handleOnBlur,
        textDefault,
        isSuggest,
        titleSuggest,
        idError,
        readOnly,
        isTel,
        InputProps,
        appendStyle,
        textFieldStyle,
        customTitleStyle,
        titleWrapperStyle,
    } = props;
    const classes = useStyles();
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        value,
        defaultValue: defaultValue || '',
        rules: { required: require || requireSignal },
    });
    const { t } = useTranslation();
    const isError = Boolean(error);
    const [text, setText] = React.useState('');
    useEffect(() => {
        setText(textDefault);
    }, [textDefault]);
    useEffect(() => {
        setText(inputProps.value || '');
    }, [inputProps.value]);
    const handleChange = (event) => {
        setText(event.target.value);
        handleOnChange(name, event.target.value);
        event.preventDefault();
        return event;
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
            style={appendStyle}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display='flex' style={{ justifyContent: 'space-between' }}>
                        <div style={{ ...styleDivTitle, ...titleWrapperStyle }}>
                            <Typography
                                className={clsx(classes.titleVertical, 'custom-title-style')}
                                style={customTitleStyle}
                            >
                                {title}
                            </Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            &nbsp;&nbsp;
                            {isSuggest && (
                                <Tooltip title={titleSuggest} arrow placement='top'>
                                    <img src={icons.iconSuggest} style={styleImg} />
                                </Tooltip>
                            )}
                        </div>
                        {isCountLength && (
                            <Typography>
                                {t('so_ky_tu')}:
                                <span
                                    style={
                                        text?.length > maxLength ? styleTextError : styleTextLength
                                    }
                                >
                                    {text?.length ? text?.length : 0}/{maxLength}
                                </span>
                            </Typography>
                        )}
                    </Box>
                ) : (
                    <Box
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            position: 'relative',
                        }}
                    >
                        <div style={{ ...styleDivTitle, ...titleWrapperStyle }}>
                            <Typography
                                className={clsx(classes.titleVertical, 'custom-title-style')}
                                style={customTitleStyle}
                            >
                                {title}
                            </Typography>
                            &nbsp;
                            {isSuggest && (
                                <Tooltip title={titleSuggest} arrow placement='top'>
                                    <img src={icons.iconSuggest} style={styleImg} />
                                </Tooltip>
                            )}
                            {isCountLength && (
                                <Typography style={{ position: 'absolute', right: 0 }}>
                                    {t('so_ky_tu')}:
                                    <span
                                        style={
                                            text?.length > maxLength
                                                ? styleTextError
                                                : styleTextLength
                                        }
                                    >
                                        {text?.length ? text?.length : 0}/{maxLength}
                                    </span>
                                </Typography>
                            )}
                        </div>
                    </Box>
                )
            ) : null}
            <TextField
                inputRef={ref}
                id={id}
                type={type}
                fullWidth={fullWidth}
                // required={require}  error please fill out this field
                disabled={disabled}
                className={clsx(
                    classes.contentInput,
                    'custom-textfield-style',
                    { [classes.contentInputError]: !disabled && isError },
                    { [classes.contentInputDisable]: disabled },
                    { [classes.clearBorder]: noBorder },
                    { [classes.contentInputTel]: isTel }
                )}
                defaultValue={defaultValue}
                placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                control={control}
                multiline={multiline}
                rows={rows}
                InputProps={{
                    disableUnderline: { disableUnderline },
                    maxLength: maxLength ? maxLength : false,
                    readOnly: readOnly,
                    ...InputProps,
                }}
                {...inputProps}
                style={{ resize: 'both', ...textFieldStyle }}
                onChange={(val) => inputProps.onChange(handleOnChange ? handleChange(val) : val)}
                onBlur={(val) => inputProps.onBlur(handleOnBlur ? handleBlur(val) : val)}
                onInput={(e) => {
                    if (maxLength) return (e.target.value = e.target.value.slice(0, maxLength));
                }}
                value={text}
            />

            <FormHelperText className={classes.textErrorForm} id={idError}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default TextFieldCustom;

const styleTextLength = {
    marginLeft: 2,
};

const styleTextError = {
    ...styleTextLength,
    color: '#F64E60',
};
const styleImg = { width: 16, height: 16 };
const styleDivTitle = { display: 'flex', alignItems: 'center', marginBottom: 12 };
