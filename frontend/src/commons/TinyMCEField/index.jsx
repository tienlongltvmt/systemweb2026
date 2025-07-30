import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import { TextField, FormHelperText, Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import { Editor } from '@tinymce/tinymce-react';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

const TinyMCEFieldCustom = (props) => {
    const {
        name,
        control,
        error,
        defaultValue,
        title,
        placeholder,
        require,
        disabled,
        isCountLength,
        maxLength,
        isNoLabel,
        handChange,
        idError,
        minHeight,
    } = props;
    const classes = useStyles();
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        rules: { required: require },
        defaultValue: defaultValue,
    });
    const { t } = useTranslation();

    const [length, setLength] = React.useState(0);

    const isError = Boolean(error) || length > 8000;
    return (
        <Box
            className={clsx(classes.formContainer, {
                [classes.formContainerShowBorderErrorSubmit]: isError,
            })}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display="flex" style={{ justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            &nbsp;
                        </div>
                        {isCountLength && (
                            <Typography>
                                {t('so_ky_tu')}:
                                <span style={length > maxLength ? styleTextError : styleTextLength}>
                                    {length ? length : 0}/{maxLength}
                                </span>
                            </Typography>
                        )}
                    </Box>
                ) : (
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
                            &nbsp;
                        </div>
                        {isCountLength && (
                            <Typography>
                                {t('so_ky_tu')}:
                                <span style={length > maxLength ? styleTextError : styleTextLength}>
                                    {length ? length : 0}/{maxLength}
                                </span>
                            </Typography>
                        )}
                    </Box>
                )
            ) : null}
            <Editor
                apiKey='jo70d47buyisn94nm80cmpf6p7rfxf2bjg02bviti2sogtev'
                inputRef={ref}
                className={clsx(
                    classes.contentInput,
                    { [classes.contentInputError]: !disabled && isError },
                    { [classes.contentInputDisable]: disabled }
                )}
                textareaName={name}
                disabled={disabled}
                placeholder={placeholder}
                control={control}
                style={{ resize: 'both' }}
                init={{
                    placeholder: { placeholder },
                    min_height: minHeight ? Number(minHeight) : 450,
                    menubar: false,
                    branding: false,
                    max_chars: maxLength,
                    plugins: [
                        'advlist autolink lists link charmap preview anchor',
                        'searchreplace visualblocks code fullscreen',
                        'insertdatetime media table paste code help wordcount',
                    ],
                    toolbar:
                        'code' +
                        'undo redo | formatselect | ' +
                        'bold italic backcolor | alignleft aligncenter ' +
                        'alignright alignjustify | bullist numlist outdent indent | ' +
                        'removeformat | help ',
                    content_style: 'body { font-family:Roboto; font-size:14px }',
                    selector: 'textarea',
                }}
                onEditorChange={(newValue, editor) => {
                    inputProps.onChange(newValue, editor);
                    handChange(editor.getContent({ format: 'text' }));
                }}
                initialValue={defaultValue || ''}
            />
            <FormHelperText className={classes.textErrorForm} id={idError}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default React.memo(TinyMCEFieldCustom);
const styleTextLength = {
    marginLeft: 2,
};
const styleTextError = {
    ...styleTextLength,
    color: '#F64E60',
};
