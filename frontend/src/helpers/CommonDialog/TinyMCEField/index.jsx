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
    if (!html) return '';
    
    let cleanHtml = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: ['p', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'br', 'b', 'strong', 'i', 'u', 'a', 'img', 'ul', 'ol', 'li', 'span', 'table', 'tbody', 'tr', 'td', 'div', 'figure'],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'width', 'height', 'style'],
        ALLOWED_STYLES: {
            '*': {
                'font-family': [/.*/],
                'font-size': [/.*/],
                'font-weight': [/.*/],
                'font-style': [/.*/],
                'color': [/.*/],
                'background-color': [/.*/],
                'text-align': [/.*/],
                'line-height': [/.*/],
                'text-decoration': [/.*/],
                'max-width': [/.*/],
                'height': [/.*/],
                'width': [/.*/]
            }
        },
        KEEP_CONTENT: true,
    });

    cleanHtml = cleanHtml
        .replace(/contenteditable="false"/gi, '')
        .replace(/<figure[^>]*>/gi, '')
        .replace(/<\/figure>/gi, '')
        .replace(/<div[^>]*>/gi, '<p>')
        .replace(/<\/div>/gi, '</p>');

    cleanHtml = cleanHtml.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, (match, src) => {
        if (!src) return '';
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
    autoHeight = false,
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

  // Hàm set content vào editor
  const setEditorContent = useCallback((content) => {
    const ed = editorRef.current?.editor;
    if (!ed) {
      return;
    }

    if (content === undefined || content === null || content === '') {
      return;
    }

    try {
        const core = ed.core;
        if (core && core.getEditor) {
            const editorElement = core.getEditor();
            if (editorElement) {
                // Sanitize content trước khi gán vào innerHTML
                const sanitizedContent = DOMPurify.sanitize(String(content), {
                    ALLOWED_TAGS: ['p', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'br', 'b', 'strong', 'i', 'u', 'a', 'img', 'ul', 'ol', 'li', 'span', 'table', 'tbody', 'tr', 'td', 'div', 'figure'],
                    ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'width', 'height', 'style'],
                    KEEP_CONTENT: true,
                });
                editorElement.innerHTML = sanitizedContent;
                const inputEvent = new Event('input', { bubbles: true });
                editorElement.dispatchEvent(inputEvent);
            } else {
                ed.setContents(String(content), true);
            }
        } else {
            ed.setContents(String(content), true);
        }
    } catch (error) {
        console.error('❌ Editor setContent error:', error);
    }
        }, []);

        // set defaultValue vào editor
        useEffect(() => {
            const ed = editorRef.current?.editor;
            if (ed && defaultValue !== undefined && !isFocusedRef.current) {
                setEditorContent(defaultValue);
            }
        }, [defaultValue, setEditorContent]);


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

      handleOnChange?.(name, html, plain?.length ?? 0, editorLikeTinyMCE);

      // Lưu HTML vào form thay vì plain text
      if (html?.trim()) {
        inputProps.onChange(html);
      } else if (plain?.trim()) {
        inputProps.onChange(plain);
      } else if (/<img\s/i.test(html)) {
        inputProps.onChange('[image]');
      } else {
        inputProps.onChange('');
      }
    } catch (error) {
      console.warn('Editor change error:', error);
    }
  }, [name, handleOnChange, inputProps]);

  const onKeyDown = useCallback((event, core) => {
    if (event.isComposing) {
      return true;
    }

        if (event.key === 'Enter') {
            event.preventDefault();

            try {
                const editor = editorRef.current?.editor;
                if (editor) {
                    if (editor.insertHTML) {
                        // Insert br và một ký tự tạm để cursor có vị trí đứng
                        editor.insertHTML('<br><span id="cursor-placeholder">&nbsp;</span>');

                        // Di chuyển cursor đến vị trí placeholder
                        setTimeout(() => {
                            const placeholder = editor.core?.getEditor?.()?.querySelector('#cursor-placeholder');
                            if (placeholder) {
                                const range = document.createRange();
                                const sel = window.getSelection();

                                range.setStartAfter(placeholder);
                                range.collapse(true);

                                sel.removeAllRanges();
                                sel.addRange(range);

                                // Xóa placeholder sau khi đã set cursor
                                placeholder.remove();
                            }

                            // Đảm bảo editor vẫn được focus
                            if (editor.focus) {
                                editor.focus();
                            }
                        }, 0);

                        return false;
                    } else if (editor.insertText) {
                        editor.insertText('\n');
                        return false;
                    } else {
                        return true;
                    }
                } else {
                    return true;
                }
            } catch (error) {
                return true;
            }
        }
        return true;
    }, []);

    const editorOptions = useMemo(() => ({
        mode: 'classic',
        tagsBlacklist: 'script|style',
        attributesWhitelist: {
            img: 'src|alt|style|width|height',
            a: 'href|target|rel',
            '*': 'style',
        },
        cleanHTML: false,
        pasteTagsWhitelist: 'p,br,b,strong,i,u,ul,ol,li,a,img,span',
        keepFormat: true,
        pasteKeepAttributes: true,
        // Tắt các tính năng tự động clean HTML
        autoFormat: false,
        // Không tự động format lại HTML khi set content
        removeFormatTags: '',
        zIndex: 200000,
        charCounter: maxLength ? true : false,
        ...(maxLength ? { maxCharCount: maxLength } : {}),
        ...(autoHeight ? { minHeight: `${minHeight}px`, height: 'auto' } : {}),
        buttonList: [
            [
                'undo', 'redo', 'removeFormat',
                'font', 'fontSize', 'formatBlock',
                'bold', 'underline', 'italic', 'strike',
                'fontColor','align', 'lineHeight', 'list', 'link', 'table',
                ...(showImageUpdate === true ? ['image'] : []),
                'codeView'
            ]
        ],
        font: [
            'Inter',
            'Arial',
            'Times New Roman',
        ],
        fontSize: [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36],
        lineHeights: [
            { text: '1.0', value: 1.0 },
            { text: '1.5', value: 1.5 },
            { text: '2.0', value: 2.0 },
        ],
        defaultStyle: `font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515; line-height:1.5;`,
        defaultTag: 'div',
        resizingBar: true,
        enableToolbar: !disabled,
        ...initMCE,
    }), [maxLength, showImageUpdate, disabled, initMCE, minHeight, autoHeight]);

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
                <div className={classes.editorShell}>
                    <SunEditor
                        ref={editorRef}
                        disable={disabled}
                        placeholder={placeholder}
                        {...(!autoHeight ? { height: `${minHeight}px` } : {})}
                        setOptions={editorOptions}
                        onChange={onEditorChange}
                        onKeyDown={onKeyDown}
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
                        onLoad={() => {
                            // Set content sau khi editor ready
                            if (defaultValue !== undefined && defaultValue !== null && !isFocusedRef.current) {
                                setTimeout(() => {
                                    setEditorContent(defaultValue);
                                }, 100);
                            }
                        }}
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
