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
    
    // Helper: Sanitize style content to prevent XSS attacks
    const sanitizeStyle = (styleContent) => {
        if (!styleContent) return '';
        
        // Remove dangerous patterns that could execute JavaScript
        return styleContent
            .replace(/javascript\s*:/gi, '')           // Remove javascript:
            .replace(/expression\s*\(/gi, '')          // Remove expression( (IE)
            .replace(/behavior\s*:/gi, '')             // Remove behavior: (IE)
            .replace(/vbscript\s*:/gi, '')             // Remove vbscript:
            .replace(/-moz-binding\s*:/gi, '')         // Remove -moz-binding:
            .replace(/import\s+/gi, '')                // Remove @import
            .replace(/@import/gi, '');                 // Remove @import
    };
    
    // Tạm thời lưu lại các style attributes trước khi sanitize
    const styleMatches = [];
    let styleIndex = 0;
    const htmlWithPlaceholders = html.replace(/style="([^"]*)"/gi, (match, styleContent) => {
        const placeholder = `__STYLE_PLACEHOLDER_${styleIndex}__`;
        // Sanitize style content before storing to prevent XSS
        styleMatches[styleIndex] = sanitizeStyle(styleContent);
        styleIndex++;
        return `style="${placeholder}"`;
    });
    
    let cleanHtml = DOMPurify.sanitize(htmlWithPlaceholders, {
        ALLOWED_TAGS: [
            'p',
            'em',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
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
        ALLOWED_STYLES: {
            '*': {
                'font-family': true,
                'font-size': true,
                'font-weight': true,
                'font-style': true,
                'color': true,
                'background-color': true,
                'text-align': true,
                'line-height': true,
                'text-decoration': true,
                'max-width': true,
                'height': true,
                'width': true
            }
        },
        KEEP_CONTENT: true,
        RETURN_TRUSTED_TYPE: false,
        FORBID_ATTR: [],
        // Cho phép style với bất kỳ giá trị nào
        ADD_ATTR: ['style'],
    });
    
    // Khôi phục lại style attributes từ placeholder
    cleanHtml = cleanHtml.replace(/style="__STYLE_PLACEHOLDER_(\d+)__"/gi, (match, index) => {
        const styleContent = styleMatches[parseInt(index)];
        if (styleContent) {
            return `style="${styleContent}"`;
        }
        return '';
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
      // Sanitize content before setting to prevent XSS
      // Note: cleanHtmlContent already includes style sanitization
      const sanitizedContent = cleanHtmlContent(String(content));
      
      const core = ed.core;
      if (core && core.getEditor) {
        const editorElement = core.getEditor();
        if (editorElement) {
          // Content is now sanitized, safe to use innerHTML
          editorElement.innerHTML = sanitizedContent;
          const inputEvent = new Event('input', { bubbles: true });
          editorElement.dispatchEvent(inputEvent);
        } else {
          ed.setContents(sanitizedContent, true);
        }
      } else {
        ed.setContents(sanitizedContent, true);
      }
    } catch (error) {
      console.error('❌ Editor setContent error:', error);
    }
  }, []);

  // Track if editor has been initialized
  const isInitializedRef = useRef(false);

  // set defaultValue vào editor
  useEffect(() => {
    const ed = editorRef.current?.editor;
    if (ed && defaultValue !== undefined && !isFocusedRef.current && !isInitializedRef.current) {
      setEditorContent(defaultValue);
      isInitializedRef.current = true;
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
            const cursorTimeoutId = setTimeout(() => {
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
            
            // Note: This timeout cannot be easily cleaned up in onKeyDown
            // but it's very short (0ms) and executes immediately after current event loop
            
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
              // Set content sau khi editor ready - chỉ chạy 1 lần
              if (defaultValue !== undefined && defaultValue !== null && !isFocusedRef.current && !isInitializedRef.current) {
                setTimeout(() => {
                  setEditorContent(defaultValue);
                  isInitializedRef.current = true;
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
