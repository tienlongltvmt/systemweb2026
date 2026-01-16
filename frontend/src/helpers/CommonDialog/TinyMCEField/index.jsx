import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, FormHelperText, Tooltip } from '@material-ui/core';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import SunEditor from 'suneditor-react';
import './suneditor.min.css';
import clsx from 'clsx';
import useStyles from './styles';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap';
const INTER_FALLBACK = 'Inter, Arial, sans-serif';
const DEFAULT_SIZE = '14px';

const decodeHtmlEntities = (html) => {
    if (!html) return '';
    const map = {
        '&quot;': '"',
        '&#39;': "'",
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&'
    };
    return String(html).replace(/&quot;|&#39;|&lt;|&gt;|&amp;/g, m => map[m]);
};

const cleanContent = (html) => {
    if (!html) return '';
    
    try {
        const decoded = decodeHtmlEntities(html);
        
        // Preserve more HTML structure - only clean dangerous/excessive styles
        let cleaned = decoded;
        
        // Process img tags: preserve src and important attributes
        cleaned = cleaned.replace(/<img([^>]*?)>/gi, (match, attrs) => {
            // Check if img has src attribute
            const srcMatch = attrs.match(/src=["']([^"']+)["']/i);
            if (!srcMatch) return match; // No src, keep original
            
            const src = srcMatch[1];
            
            // Extract other important attributes
            const altMatch = attrs.match(/alt=["']([^"']*)["']/i);
            const widthMatch = attrs.match(/(?:width=["']([^"']+)["']|width:\s*([^;"']+))/i);
            const heightMatch = attrs.match(/(?:height=["']([^"']+)["']|height:\s*([^;"']+))/i);
            
            // Build new img tag with preserved attributes
            let newAttrs = `src="${src}"`;
            if (altMatch) newAttrs += ` alt="${altMatch[1]}"`;
            
            // Build style attribute
            let styles = 'max-width:100%; height:auto;';
            if (widthMatch) {
                const w = widthMatch[1] || widthMatch[2];
                styles = `max-width:${w}; height:auto;`;
            }
            
            return `<img ${newAttrs} style="${styles}">`;
        });
        
        return cleaned;
    } catch (error) {
        console.error('Clean content error:', error);
        // Return original content if cleaning fails
        return html;
    }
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
    disableToolbarOnly = false,
    hideToolbar = false,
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
    if (!ed || !content) return;

    try {
        const cleanedContent = cleanContent(String(content));
        
        if (ed.setContents) {
            ed.setContents(cleanedContent);
        } else if (ed.core?.getEditor) {
            const editorElement = ed.core.getEditor();
            if (editorElement) {
                editorElement.innerHTML = cleanedContent;
            }
        }
    } catch (error) {
        console.error('Editor setContent error:', error);
    }
  }, []);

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
                    editor.insertHTML('<br><span id="cursor-placeholder">&nbsp;</span>');

                    setTimeout(() => {
                        const placeholder = editor.core?.getEditor?.()?.querySelector('#cursor-placeholder');
                        if (placeholder) {
                            const range = document.createRange();
                            const sel = window.getSelection();

                            range.setStartAfter(placeholder);
                            range.collapse(true);

                            sel.removeAllRanges();
                            sel.addRange(range);

                            placeholder.remove();
                        }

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
        img: 'src|alt|width|height|style',
        a: 'href|target|rel',
        '*': 'style|class',
        table: 'border|cellpadding|cellspacing|style',
        td: 'colspan|rowspan|style',
        th: 'colspan|rowspan|style',
        span: 'style',
        div: 'style',
        p: 'style',
    },
    cleanHTML: false,
    pasteTagsWhitelist: 'p,br,b,strong,i,u,ul,ol,li,a,img,span,div,table,tbody,tr,td,th,thead',
    keepFormat: true,
    pasteKeepAttributes: true,
    autoFormat: false,
    removeFormatTags: '',
    zIndex: 200000,
    charCounter: maxLength ? true : false,
    // Only enforce character limit if specified, but don't truncate paste
    ...(maxLength ? { 
        maxCharCount: maxLength,
        charCounterType: 'char',
        charCounterLabel: 'Characters:',
    } : {}),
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
    resizingBar: !disabled,
    enableToolbar: true,
    ...initMCE,
  }), [maxLength, showImageUpdate, disabled, disableToolbarOnly, initMCE, minHeight, autoHeight]);

  const handlePaste = (event) => {
    const html = event.clipboardData.getData('text/html') || '';
    const text = event.clipboardData.getData('text/plain') || '';
    
    // Nếu không có gì để paste thì return
    if (!html && !text) {
        event.preventDefault();
        return;
    }

    const editor = editorRef.current?.editor;
    if (!editor) return;

    // Prevent default để tự xử lý paste
    event.preventDefault();

    try {
        let contentToInsert = '';
        
        // Ưu tiên HTML nếu có
        if (html) {
            const cleanHtml = cleanContent(html);
            contentToInsert = cleanHtml || html; // Nếu clean fail, dùng html gốc
        } 
        // Fallback sang plain text
        else if (text) {
            // Convert line breaks sang <br> cho plain text
            contentToInsert = text.replace(/\r?\n/g, '<br>');
        }

        // Insert content vào editor
        if (contentToInsert && editor.insertHTML) {
            editor.insertHTML(contentToInsert);
        }
    } catch (error) {
        console.error('Paste error:', error);
        // Last resort: insert plain text
        if (text && editor.insertHTML) {
            try {
                editor.insertHTML(text.replace(/\r?\n/g, '<br>'));
            } catch (e) {
                console.error('Fallback paste error:', e);
            }
        }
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
        <div className={`editor-shell ${classes.editorShell} ${disableToolbarOnly ? 'toolbar-disabled' : ''} ${hideToolbar ? 'toolbar-hidden' : ''}`}>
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
            enableToolbar={true}
            setDefaultStyle={`font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515;`}
            onLoad={() => {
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
