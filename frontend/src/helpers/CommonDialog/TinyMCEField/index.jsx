import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, FormHelperText, Tooltip } from '@material-ui/core';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import SunEditor from 'suneditor-react';
import './suneditor.min.css';
import clsx from 'clsx';
import useStyles from './styles';
import DOMPurify from 'dompurify';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap';
const INTER_FALLBACK = 'Inter, Arial, sans-serif';
const DEFAULT_SIZE = '14px';

const cleanHtmlContent = (html) => {
    let cleanHtml = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [
            'p',
            'br',
            'b',
            'strong',
            'i',
            'u',
            'a',
            'img',
            'ul',
            'ol',
            'li',
            'span',
            'table',
            'tbody',
            'tr',
            'td'
        ],
        ALLOWED_ATTR: {
            a: ['href', 'target', 'rel'],
            img: ['src', 'alt', 'width', 'height', 'style'],
            '*': ['style']
        },
        KEEP_CONTENT: true,
        RETURN_TRUSTED_TYPE: false,
    });

    cleanHtml = cleanHtml
        .replace(/contenteditable="false"/gi, '')
        .replace(/<figure[^>]*>/gi, '')
        .replace(/<\/figure>/gi, '')
        .replace(/<div[^>]*>/gi, '<p>')
        .replace(/<\/div>/gi, '</p>');

    cleanHtml = cleanHtml.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, (match, src) => {
        if (!src || src.startsWith('blob:')) return '';
        return `<img src="${src}" style="max-width:100%; height:auto;" />`;
    });

    return cleanHtml;
};

const RichTextEditor = React.memo((props) => {
  const {
    title,
    titleSuggest,
    isSuggest,
    titleNode,
    isHighLight,
    isNoLabel,
    name,
    control,
    value,
    defaultValue,
    error,
    idError,
    require,
    requireSignal,
    disabled,
    minHeight = 300,
    maxLength,
    placeholder,
    handleOnChange,
    onFocus,
    initMCE = {},
    onImageUploadBefore,
    showImageUpdate,
    styleComponent = {},
  } = props;

  const classes = useStyles();
  const { t } = useTranslation();
  const editorRef = useRef(null);
  const isFocusedRef = useRef(false);
  const isError = Boolean(error);

  const {
    field: { ref, onBlur: rhfOnBlur, value: rhfValue = '', ...inputProps },
  } = useController({
    name,
    control,
    value,
    defaultValue: defaultValue || '',
    rules: { required: require || requireSignal },
  });

  // inject font
  useEffect(() => {
    if (!document.getElementById('font-inter-link')) {
      const link = document.createElement('link');
      link.id = 'font-inter-link';
      link.rel = 'stylesheet';
      link.href = FONT_HREF;
      document.head.appendChild(link);
    }
  }, []);

  // set defaultValue vào editor
  useEffect(() => {
    const ed = editorRef.current?.editor;
    if (ed && defaultValue !== undefined && !isFocusedRef.current) {
      try {
        ed.setContents(defaultValue || '');
      } catch (error) {
        console.warn('Editor setContents error:', error);
      }
    }
  }, [defaultValue]);

  // Giữ focus khi component re-render
  useEffect(() => {
    if (isFocusedRef.current && editorRef.current?.editor) {
      const ed = editorRef.current.editor;
      try {
        // SunEditor sử dụng API khác với TinyMCE
        if (ed.focus) {
          ed.focus();
        }
      } catch (error) {
        console.warn('Focus error:', error);
      }
    }
  });

  // LIFT dropdown ra body
  useEffect(() => {
    const liftDropdown = () => {
      setTimeout(() => {
        const layer = document.querySelector('.se-list-layer.on');
        const activeBtn =
          document.querySelector('.se-btn-select.se-btn-active') ||
          document.activeElement;
        if (!layer || !activeBtn?.getBoundingClientRect) return;

        const rect = activeBtn.getBoundingClientRect();
        layer.style.position = 'fixed';
        layer.style.left = `${rect.left}px`;
        layer.style.top = `${rect.bottom + 4}px`;
        layer.style.zIndex = '2147483647';
        layer.style.maxHeight = '60vh';
        layer.style.overflow = 'auto';

        if (layer.parentElement !== document.body) {
          document.body.appendChild(layer);
        }
      }, 0);
    };

    document.addEventListener('click', liftDropdown);
    window.addEventListener('resize', liftDropdown);
    window.addEventListener('scroll', liftDropdown, true);
    return () => {
      document.removeEventListener('click', liftDropdown);
      window.removeEventListener('resize', liftDropdown);
      window.removeEventListener('scroll', liftDropdown, true);
    };
  }, []);

  const onEditorChange = useCallback((content) => {
    const ed = editorRef.current?.editor;
    if (!ed) return;
    
    const editorLikeTinyMCE = {
      getContent: (opts) => {
        if (!ed) return '';
        try {
          if (opts?.format === 'text') return ed.getText();
          return ed.getContents();
        } catch (error) {
          console.warn('Editor getContent error:', error);
          return '';
        }
      },
      targetElm: { name },
      core: ed?.core,
    };
    
    try {
      const plain = editorLikeTinyMCE.getContent({ format: 'text' });
      const html = editorLikeTinyMCE.getContent();

      handleOnChange?.(name, content, plain?.length ?? 0, editorLikeTinyMCE);

      if (plain?.trim()) inputProps.onChange(plain);
      else if (/<img\s/i.test(html)) inputProps.onChange('[image]');
      else inputProps.onChange('');
    } catch (error) {
      console.warn('Editor change error:', error);
    }
  }, [name, handleOnChange, inputProps]);

  const editorOptions = useMemo(() => ({
      attributesWhitelist: {
          img: 'src|alt|style|width|height',
          a: 'href|target|rel',
          '*': 'style',
      },
      cleanHTML: false,
      pasteTagsWhitelist: 'p,br,b,strong,i,u,ul,ol,li,a,img,span',
    tagsBlacklist: 'script|style',
    zIndex: 200000,
    charCounter: maxLength ? true : false,
    ...(maxLength ? { maxCharCount: maxLength } : {}),
    buttonList: [
      [
        'undo', 'redo', 'removeFormat',
        'font', 'fontSize', 'formatBlock',
        'bold', 'underline', 'italic', 'strike', 'subscript', 'superscript',
        'fontColor', 'hiliteColor', 'align', 'list', 'table', 'link',
        ...(showImageUpdate === true ? ['image'] : []),
        'codeView'
      ]
    ],
    font: [
      'Inter',
      'Arial',
      'Georgia',
      'Tahoma',
      'Verdana',
      'Times New Roman',
      'Courier New',
    ],
    fontSize: [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36],
    defaultStyle: `font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515;`,
    defaultTag: 'p',
    resizingBar: true,
    enableToolbar: !disabled,
    ...initMCE,
  }), [maxLength, showImageUpdate, disabled, initMCE]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.execCommand('insertHTML', false, '');
    }
  };

    const handlePaste = (event) => {
        event.preventDefault();

        const html = event.clipboardData.getData('text/html') || '';
        const text = event.clipboardData.getData('text/plain') || '';
        const cleanHtml = cleanHtmlContent(html || text);

        const editor = editorRef.current?.editor;
        if (editor) {
            editor.insertHTML(cleanHtml);
        }
    };

    return (
    <Box
      className={clsx(classes.formContainer, {
        [classes.editorShellError]: isError,
        [classes.editorShellHighlight]: isHighLight,
      })}
      style={styleComponent}
    >
      {!isNoLabel && (
        <Box className={classes.titleField}>
          <Typography className={classes.titleVertical}>{title} {require && <span style={{color: '#EE0000', fontWeight: 500, fontSize: '14px'}}>*</span>}</Typography>
          {isSuggest && titleSuggest && (
            <Tooltip title={titleSuggest} arrow placement="top">
              <span />
            </Tooltip>
          )}
          {titleNode && titleNode}
        </Box>
      )}

      <input ref={ref} name={name} type="hidden" value={rhfValue || ''} readOnly />

      <div style={{ position: 'relative', overflow: 'visible' }}>
        <div className={classes.editorShell} onKeyDown={handleKeyDown}>
          <SunEditor
            ref={editorRef}
            disable={disabled}
            placeholder={placeholder}
            height={`${minHeight}px`}
            setOptions={editorOptions}
            onChange={onEditorChange}
            onBlur={(e) => {
              isFocusedRef.current = false;
              rhfOnBlur(e);
            }}
            onFocus={(e) => {
              isFocusedRef.current = true;
              onFocus?.(e);
            }}
            onPaste={handlePaste}
            enableToolbar={!disabled}
            setDefaultStyle={`font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515;`}
            setContents={defaultValue === undefined || defaultValue === null ? '' : defaultValue}
            defaultValue={defaultValue === undefined || defaultValue === null ? '' : defaultValue}
            onImageUploadBefore={onImageUploadBefore}
          />
        </div>
      </div>

      <FormHelperText className={classes.textErrorForm} id={idError}>
        {isError && error?.message}
      </FormHelperText>
    </Box>
  );
});

export default RichTextEditor;