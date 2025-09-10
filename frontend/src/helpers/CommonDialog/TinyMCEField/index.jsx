import icons from '@assets/icon';
import { Box, FormHelperText, Typography } from '@material-ui/core';
import { Editor } from '@tinymce/tinymce-react';
import clsx from 'clsx';
import React from 'react';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const TinyMCEFieldCustom = (props) => {
    const {
        title,
        defaultValue,
        placeholder,
        disabled,
        value,
        name,
        fullWidth,
        type,
        require,
        maxLength,
        isNoLabel,
        requireSignal,
        handleOnChange,
        titleSuggest,
        isSuggest,
        isCountLength,
        control,
        error,
        idError,
        minHeight,
        isHighLight,
        onFocus,
        initMCE = {},
        titleNode,
        subRequire = '',
        typeShow = 'default',
    } = props;

    const classes = useStyles();
    const [length, setLength] = React.useState(0);
    const {
        field: { ref, ...inputProps },
        fieldState,
        formState,
    } = useController({
        name,
        control,
        value,
        defaultValue: defaultValue || '',
        rules: { required: require || requireSignal },
    });
    const isError = Boolean(error);
    const { t } = useTranslation();
    const editorRef = React.useRef(null);

    React.useEffect(() => {
        if (!editorRef.current) return;
        try {
            const editor = editorRef.current;
            const body = editor.getBody ? editor.getBody() : (editor.getDoc ? editor.getDoc().body : null);
            if (body) {
                body.style.cursor = disabled ? 'context-menu' : 'text';
            }
        } catch (e) {
            // no-op
        }
    }, [disabled]);

    const handleChange = (content, editor) => {
        const contentLengt = editor.getContent({ format: 'text' }).length;
        setLength(contentLengt);
        if (handleOnChange) handleOnChange(editor.targetElm.name, content, contentLengt, editor);
        return content;
    };
    return (
        <Box
            className={clsx(
                classes.formContainer,
                {
                    [classes.formContainerShowBorderErrorSubmit]: isError,
                    [classes.formContainerShowBorderHightlight]: isHighLight,
                },
                { 'tiny-disabled': disabled }
            )}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display='flex' style={{ justifyContent: 'space-between' }}>
                        <div style={styleDivTitle}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            &nbsp;
                            {isSuggest && (
                                <Tooltip title={titleSuggest} arrow placement='top'>
                                    <img src={icons.iconSuggest} style={styleImg} />
                                </Tooltip>
                            )}
                        </div>
                        {isCountLength && (
                            <Typography>
                                {t('so_ky_tu')}:
                                <span style={length > maxLength ? styleTextError : styleTextLength}>
                                    {length ? length : 0}/{maxLength}
                                </span>
                            </Typography>
                        )}
                        {titleNode && titleNode}
                    </Box>
                ) : (
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={styleDivTitle}>
                            <Typography className={classes.titleVertical}>{title}</Typography>
                            &nbsp;
                            {isSuggest && (
                                <Tooltip title={titleSuggest} arrow placement='top'>
                                    <img src={icons.iconSuggest} style={styleImg} />
                                </Tooltip>
                            )}
                        </div>
                        {isCountLength && (
                            <Typography>
                                {t('so_ky_tu')}:
                                <span style={length > maxLength ? styleTextError : styleTextLength}>
                                    {length ? length : 0}/{maxLength}
                                </span>
                            </Typography>
                        )}
                        {titleNode && titleNode}
                    </Box>
                )
            ) : null}
            <Editor
                apiKey={process.env.TINY_MCE_KEY}
                value={value}
                inputRef={ref}
                initialValue={defaultValue || ''}
                type={type}
                fullWidth={fullWidth}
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
                    ...(typeShow !== 'dialog' && {
                        height: '90vh',
                    }),
                    placeholder: placeholder,
                    ...(typeShow === 'dialog' && {
                        minHeight: minHeight ? Number(minHeight) : 450,
                    }),
                    menubar: false,
                    branding: false,
                    max_chars: maxLength,
                    plugins: [
                        'code',
                        'advlist autolink lists link charmap preview anchor',
                        'searchreplace visualblocks fullscreen',
                        'insertdatetime media table help wordcount image',
                    ],
                    toolbar:
                        'code | ' +
                        'undo redo | formatselect | fontsizeselect | fontselect | ' +
                        'bold italic backcolor | alignleft aligncenter ' +
                        'alignright alignjustify | bullist numlist outdent indent | ' +
                        'table | ' +
                        'removeformat | help',
                    font_formats:
                        'Roboto= Roboto, Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=wingdings,zapf dingbats',
                    content_style:
                        '@import url(\'https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap\'); body { font-family: Roboto; font-size:14px; }',
                    selector: 'textarea',
                    setup: function (editor) {
                        editor.on('focus', function (e) {
                            onFocus && onFocus();
                        });
                    },
                    paste_data_images: true,
                    images_upload_credentials: true,
                    ...initMCE,
                }}
                onInit={(evt, editor) => {
                    editorRef.current = editor;
                    try {
                        const body = editor.getBody ? editor.getBody() : (editor.getDoc ? editor.getDoc().body : null);
                        if (body) {
                            body.style.cursor = disabled ? 'context-menu' : 'text';
                        }
                    } catch (e) {
                        // no-op
                    }
                }}
                onEditorChange={(content, editor) => {
                    handleChange(content, editor);
                    inputProps.onChange(editor.getContent({ format: 'text' }));
                }}
            />
            <FormHelperText className={classes.textErrorForm} id={idError}>
                {isError && t(error.message)}
            </FormHelperText>
        </Box>
    );
};

export default TinyMCEFieldCustom;
const styleDivTitle = { display: 'flex', alignItems: 'baseline' };
const styleImg = { width: 16, height: 16, marginBottom: 2 };
const styleTextLength = {
    marginLeft: 2,
};
const styleTextError = {
    ...styleTextLength,
    color: '#F64E60',
};
