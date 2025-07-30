import React from 'react';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import { TextareaAutosize, FormHelperText, Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';

const styleTextLength = {
    marginLeft: 2,
};

const styleTextError = {
    ...styleTextLength,
    color: '#F64E60',
};

const TextareaAutosizeCustom = (props) => {
    const {
        value,
        setValue,
        control,
        error,
        name,
        title,
        placeholder,
        rows,
        multiline,
        require,
        isNoLabel,
        disabled,
        isCountLength,
        maxLength,
    } = props;
    const classes = useStyles();
    const [length, setLength] = React.useState(0);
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
    const handleChange = (event) => {
        setValue && setValue(event.target.value);
    };

    const handleUserKeyPress = (e) => {
        if (e.which === 13 && !e.shiftKey) {
            e.stopPropagation();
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
                    <Box display='flex' style={{ justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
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
                    </Box>
                ) : (
                    <Box
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            position: 'relative',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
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
                        </div>
                    </Box>
                )
            ) : null}
            <TextareaAutosize
                defaultValue={inputProps.value}
                disabled={disabled}
                className={clsx(
                    classes.contentInput,
                    { [classes.contentInputError]: !disabled && isError },
                    { [classes.contentInputDisable]: disabled }
                )}
                value={value}
                placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                onChange={(val) => {
                    handleChange(val);
                    inputProps.onChange(val);
                }}
                onInput={(e) => {
                    if (maxLength) return (e.target.value = e.target.value.slice(0, maxLength));
                }}
                minRows={rows}
                onKeyPress={handleUserKeyPress}
                multiline={multiline}
            />

            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default TextareaAutosizeCustom;
