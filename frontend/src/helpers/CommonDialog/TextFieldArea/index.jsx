import React, { useEffect } from 'react';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import { TextareaAutosize, FormHelperText, Box, Typography, Tooltip } from '@material-ui/core';
import useStyles from './styles';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

const TextareaAutosizeCustom = (props) => {
    const {
        id,
        title,
        defaultValue,
        placeholder,
        disableUnderline,
        disabled,
        textDefault,
        value,
        name,
        fullWidth,
        type,
        require,
        multiline,
        maxLength,
        isNoLabel,
        rows,
        requireSignal,
        handleOnChange,
        isCountLength,
        isSuggest,
        control,
        error,
        maxRows,
        noResize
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
        rules: { required: require },
    });
    const { t } = useTranslation();
    const isError = Boolean(error);
    const [text, setText] = React.useState('');
    useEffect(() => {
        setText(textDefault);
    }, [textDefault]);
    const handleChange = (event) => {
        setText(event.target.value);
        handleOnChange(name, event.target.value);
        return event;
    };

    const handleUserKeyPress = (e) => {
        if (e.which === 13 && !e.shiftKey) {
            e.stopPropagation();
        }
    };

    const handleBlur = (e) => {
      const raw = e?.target?.value ?? '';
      const trimmed = raw.trim();
    
      // cập nhật state hiển thị
      setText(trimmed);
    
      // cập nhật vào RHF (controller)
      inputProps.onChange(trimmed);
      inputProps.onBlur();
    
      // nếu có callback bên ngoài thì bắn ra giá trị đã trim
      if (handleOnChange) {
        handleOnChange(name, trimmed);
      }
    };

    return (
        <Box
            className={clsx(classes.formContainer, {
                [classes.formContainerShowBorderErrorSubmit]: isError,
            })}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display="flex" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={styleDivTitle}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            &nbsp;
                            {isSuggest && (
                                <Tooltip title={titleSuggest} arrow placement="top">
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
                            marginBottom: 12
                        }}
                    >
                        <div style={styleDivTitle}>
                            {title && <Typography className={classes.titleVertical}>{title}</Typography>}
                            &nbsp;
                            {isSuggest && (
                                <Tooltip title={titleSuggest} arrow placement="top">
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
            <TextareaAutosize
                inputRef={ref}
                id={id}
                type={type}
                fullWidth={true}
                // required={require}  error please fill out this field
                disabled={disabled}
                className={clsx(
                    classes.contentInput,
                    { [classes.contentInputError]: !disabled && isError },
                    { [classes.contentInputDisable]: disabled }
                )}
                defaultValue={defaultValue}
                placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                control={control}
                {...inputProps}
                onChange={(val) => inputProps.onChange(handleOnChange ? handleChange(val) : val)}
                minRows={rows}
                maxRows={maxRows}
                onKeyPress={handleUserKeyPress}
                multiline={multiline}
                onInput={(e) => {
                    if (maxLength) return (e.target.value = e.target.value.slice(0, maxLength));
                }}
                onBlur={handleBlur}
                style={{ resize: noResize ? 'none' : 'vertical' }}
            />

            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default TextareaAutosizeCustom;

const styleTextLength = {
    marginLeft: 2,
};

const styleTextError = {
    ...styleTextLength,
    color: '#F64E60',
};
const styleImg = { width: 16, height: 16, marginBottom: 2 };
const styleDivTitle = { display: 'flex', alignItems: 'baseline' };
