import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import { FormHelperText, Box, Typography } from '@material-ui/core';
import { Editor } from '@tinymce/tinymce-react';
import useStyles from '@containers/Admin/styles';
import { useTranslation } from 'react-i18next';

const EditorCustom = (props) => {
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
        rows,
        requireSignal,
        handleOnChange,
        control,
        error,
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
    const isError = Boolean(error);
    const handleChange = (event) => {
        handleOnChange(name, event.target.value);
        event.preventDefault();
        return event;
    };
    const { t } = useTranslation();
    return (
        <Box
            className={clsx(classes.formContainer, {
                [classes.formContainerShowBorderErrorSubmit]: isError,
            })}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display="flex">
                        <Typography className={classes.titleVertical}>{title}</Typography>
                        <Typography className={classes.required}> &nbsp; *</Typography>
                    </Box>
                ) : (
                    <Box display="flex">
                        <Typography className={classes.titleVertical}>{title}</Typography>
                    </Box>
                )
            ) : null}
            <Editor
                apiKey='jo70d47buyisn94nm80cmpf6p7rfxf2bjg02bviti2sogtev'
                inputRef={ref}
                id={id}
                type={type}
                fullWidth={fullWidth}
                className={clsx(
                    classes.contentInput,
                    { [classes.contentInputError]: !disabled && isError },
                    { [classes.contentInputDisable]: disabled }
                )}
                onEditorChange={(e) => {
                    inputProps.onChange(e);
                }}
                onInit={(evt, editor) =>
                    inputProps.onChange(handleOnChange ? handleChange(editor) : editor)
                }
                placeholder={placeholder}
                control={control}
                {...inputProps}
                style={{ resize: 'both' }}
                init={{
                    height: 500,
                    menubar: false,
                    plugins: [
                        'advlist autolink lists link image charmap print preview anchor',
                        'searchreplace visualblocks code fullscreen',
                        'insertdatetime media table paste code help wordcount',
                    ],
                    toolbar:
                        'undo redo | formatselect | ' +
                        'bold italic backcolor | alignleft aligncenter ' +
                        'alignright alignjustify | bullist numlist outdent indent | ' +
                        'removeformat | help',
                    content_style:
                        'body { font-family:timeNewRoman-regular,Roboto; font-size:14px }',
                }}
            />
            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default EditorCustom;
