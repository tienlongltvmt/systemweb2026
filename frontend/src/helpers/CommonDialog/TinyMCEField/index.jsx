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
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&'
    };
    // Keep &quot; and &#39; encoded to preserve attribute validity
    return String(html).replace(/&lt;|&gt;|&amp;/g, m => map[m]);
};

/**
 * Clean HTML từ Microsoft Word
 * Loại bỏ MSO-specific markup và giữ lại nội dung semantic, bao gồm lists
 */
const cleanWordHtml = (html) => {
    if (!html) return '';
    
    let cleaned = html;
    
    // 1. Loại bỏ conditional comments của Microsoft Office, thay bằng space để tránh dính chữ
    cleaned = cleaned.replace(/<!--\[if[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi, ' ');
    cleaned = cleaned.replace(/<!--\[if[^\]]*\][\s\S]*?<!\[endif\]-->/gi, ' ');
    cleaned = cleaned.replace(/<!\[if[^\]]*\]>[\s\S]*?<!\[endif\]>/gi, ' ');
    
    // 2. Loại bỏ XML declarations và processing instructions
    cleaned = cleaned.replace(/<\?xml[^>]*>/gi, ' ');
    cleaned = cleaned.replace(/<\/?o:[^>]*>/gi, ' '); // Office namespace tags
    cleaned = cleaned.replace(/<\/?w:[^>]*>/gi, ' ');  // Word namespace tags
    cleaned = cleaned.replace(/<\/?m:[^>]*>/gi, ' ');  // Math namespace tags
    cleaned = cleaned.replace(/<\/?v:[^>]*>/gi, ' ');  // VML namespace tags
    
    // 2.1 QUAN TRỌNG: Chuyển đổi xuống dòng thành space để tránh dính chữ
    // HTML source của Word thường ngắt dòng giữa các từ trong cùng 1 thẻ
    // Fix: Collapse surrounding spaces when replacing newline to avoid double spaces
    cleaned = cleaned.replace(/\s*[\r\n]+\s*/g, ' ');
    
    // 3. Extract body content only
    const bodyMatch = cleaned.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyMatch) {
        cleaned = bodyMatch[1];
    }
    
    // Tìm tất cả các paragraphs có class
    const pTagsWithClass = cleaned.match(/<p[^>]*class[^>]*>/gi);
    
    // 4. QUAN TRỌNG: Convert Word list paragraphs (MsoListParagraph) thành <li> TRƯỚC khi xóa classes
    // Word sử dụng class="MsoListParagraph" hoặc class="MsoListParagraphCxSp..." cho list items
    // Cũng xử lý trường hợp class không có quotes: class=MsoListParagraph
    cleaned = cleaned.replace(/<p([^>]*class\s*=\s*["']?[^"'>]*MsoListParagraph[^"'>]*["']?[^>]*)>([\s\S]*?)<\/p>/gi, (match, attrs, content) => {
        
        // Loại bỏ bullet marker (o, ·, •, -, etc.) và tab/spaces đầu dòng
        let cleanedContent = content;
        
        // Word thường wrap bullet trong span với font Symbol hoặc Wingdings
        // Pattern: <span style="font-family:Symbol">·</span> hoặc <span...>o</span><span...>&nbsp;</span>
        cleanedContent = cleanedContent.replace(/<span[^>]*font-family:\s*['"]?(Symbol|Wingdings|Courier)[^>]*>[\s\S]*?<\/span>/gi, '');
        cleanedContent = cleanedContent.replace(/<span[^>]*>\s*[o·•\-]\s*<\/span>\s*<span[^>]*>[\s\xA0&nbsp;]*<\/span>/gi, '');
        cleanedContent = cleanedContent.replace(/<span[^>]*>\s*[o·•\-]\s*<\/span>/gi, '');
        cleanedContent = cleanedContent.replace(/^\s*[o·•\-]\s*(&nbsp;|\xA0|\t|\s)*/i, '');
        
        // Extract text content, keeping formatting tags
        cleanedContent = cleanedContent.trim();
        
        return `<!--LIST_ITEM_START--><li>${cleanedContent}</li><!--LIST_ITEM_END-->`;
    });
    
    // 5. QUAN TRỌNG: Normalize letter-spacing spans TRƯỚC KHI xóa styles
    // Word sử dụng các spans như <span style='letter-spacing:-.3pt'> </span> để control spacing
    // Thay thế các spans chứa space/whitespace thành regular space
    cleaned = cleaned.replace(/<span[^>]*>(\s|&nbsp;|\xA0)+<\/span>/gi, ' ');
    
    // Xử lý các spans chỉ dùng để styling (như color, font) nhưng nội dung nối liền
    // Thay thế span close tag + whitespace + span open tag bằng space nếu cần thiết
    // cleaned = cleaned.replace(/<\/span>(\s+)<\span[^>]*>/gi, '$1'); 
    
    // 6. Loại bỏ MSO-specific styles trong các elements  
    cleaned = cleaned.replace(/\s*mso-[^:;]+:[^;"']+;?/gi, ''); // mso-* styles
    
    // 6. Loại bỏ MSO classes (sau khi đã xử lý lists)
    cleaned = cleaned.replace(/\s*class\s*=\s*["']?Mso[^"'\s>]*["']?/gi, '');
    
    // 7. Loại bỏ các thuộc tính không cần thiết
    cleaned = cleaned.replace(/\s*lang\s*=\s*["'][^"']*["']/gi, '');
    cleaned = cleaned.replace(/\s*xmlns[^=]*\s*=\s*["'][^"']*["']/gi, '');
    
    // 8. Loại bỏ font tags
    cleaned = cleaned.replace(/<font[^>]*>([\s\S]*?)<\/font>/gi, '$1');
    
    // 9. Clean up styles - giữ lại các style quan trọng
    cleaned = cleaned.replace(/style\s*=\s*(["'])([\s\S]*?)\1/gi, (match, quote, styles) => {
        const importantStyles = [];
        const styleRules = styles.split(';').filter(s => s.trim());
        
        styleRules.forEach(rule => {
            const colonIndex = rule.indexOf(':');
            if (colonIndex === -1) return;
            
            const prop = rule.substring(0, colonIndex).trim().toLowerCase();
            let value = rule.substring(colonIndex + 1).trim();
            if (!prop || !value) return;

            // Fix: Replace double quotes with single quotes in value to avoid breaking style="..." attribute
            value = value.replace(/"/g, "'").replace(/&quot;/g, "'");
            
            // Giữ lại các style quan trọng cho formatting
            if (prop === 'font-weight' || 
                prop === 'font-style' || 
                prop === 'text-decoration' ||
                prop === 'color' ||
                prop === 'background-color' ||
                prop === 'margin-left' ||   // Indentation
                prop === 'padding-left' ||  // Indentation
                prop === 'text-indent' ||   // Line indentation
                prop === 'margin-right' ||  // Margin preservation
                prop === 'margin-top' ||    // Margin preservation
                prop === 'margin-bottom' || // Margin preservation
                prop === 'text-align' ||    // Alignment
                prop === 'line-height' ||   // Line spacing
                prop === 'font-family' ||   // Font family
                prop === 'font-size' ||     // Font size
                prop === 'list-style-type') {
                importantStyles.push(`${prop}:${value}`);
            }
        });
        
        if (importantStyles.length === 0) return '';
        return `style="${importantStyles.join(';')}"`;
    });
    
    // 10. Wrap consecutive list items trong <ul> với hollow bullet style
    cleaned = cleaned.replace(/(<!--LIST_ITEM_START--><li>[\s\S]*?<\/li><!--LIST_ITEM_END-->\s*)+/gi, (match) => {
        // Remove markers and wrap in <ul> with circle (hollow) bullet style
        const items = match
            .replace(/<!--LIST_ITEM_START-->/g, '')
            .replace(/<!--LIST_ITEM_END-->/g, '');
        return `<ul style="list-style-type: circle;">${items}</ul>`;
    });
    
    // 11. Xử lý spans chứa letter-spacing (Word dùng để control spacing) - thay bằng space
    // Ở bước 5 đã xử lý một phần, bước này clean up nốt
    cleaned = cleaned.replace(/<span[^>]*letter-spacing[^>]*>\s*<\/span>/gi, ' ');
    
    // QUAN TRỌNG: Loại bỏ thẻ span nhưng giữ lại nội dung bên trong
    // Điều này giúp liền mạch văn bản, nhưng phải cẩn thận với space
    
    // 12. Normalize multiple spaces thành single space (nhưng sau tags)
    // Avoid double spaces in text content
    cleaned = cleaned.replace(/([^>])\s{2,}([^<])/g, '$1 $2');
    
    // 12. Loại bỏ các thẻ p rỗng
    cleaned = cleaned.replace(/<p[^>]*>\s*<\/p>/gi, '');
    cleaned = cleaned.replace(/<p[^>]*>\s*(&nbsp;|\xA0)\s*<\/p>/gi, '');
    
    // 13. Clean up empty attributes
    cleaned = cleaned.replace(/\s*style\s*=\s*["']\s*["']/gi, '');
    cleaned = cleaned.replace(/\s*class\s*=\s*["']\s*["']/gi, '');
    
    // 14. Clean up multiple whitespaces
    cleaned = cleaned.replace(/\r\n/g, '\n');
    // cleaned = cleaned.replace(/>\s+</g, '><'); // NGUY HIỂM: Gây dính chữ giữa các inline tags (span)
    
    // 15. Remove remaining comment markers nếu có
    cleaned = cleaned.replace(/<!--LIST_ITEM_START-->/g, '');
    cleaned = cleaned.replace(/<!--LIST_ITEM_END-->/g, '');
    
    // FIX: Re-add spaces that might have been lost or compressed?
    // Word often puts text in separate spans: <span>Word</span><span> </span><span>Word</span>
    // If we strip spans but keep content: WordWord
    
    // Strategy: Remove span tags BUT replace closing span followed by opening span with space if no space exists?
    // No, safest is to let browser handle inline elements. 
    // The issue "TeamSize:8members" likely comes from `cleaned = cleaned.replace(/<span[^>]*>...` aggressively or stripping whitespace.
    
    // Let's remove ONLY empty spans or whitespace-only spans carefully
    cleaned = cleaned.replace(/<span[^>]*>(\s+)<\/span>/gi, ' ');
    
    // Remove attributes from spans but KEEP the span tag if it has content, 
    // OR remove the tag and keep content using a regex that strictly captures content.
    // Given the difficulty, let's try to Remove ALL spans that don't have style anymore (since we filtered styles in step 9)
    cleaned = cleaned.replace(/<span\s*>(.*?)<\/span>/gi, '$1');

    cleaned = cleaned.trim();
    
    
    return cleaned;
};

/**
 * Kiểm tra xem HTML có phải từ Microsoft Word không
 */
const isWordHtml = (html) => {
    if (!html) return false;
    return html.includes('urn:schemas-microsoft-com:office:word') || 
           html.includes('xmlns:w=') ||
           html.includes('mso-') || 
           html.includes('MsoNormal') ||
           html.includes('class="Mso') ||
           html.includes("class='Mso") ||
           html.includes('ProgId content=Word');
};

const cleanContent = (html) => {
    if (!html) return '';
    
    try {
        const decoded = decodeHtmlEntities(html);
        
        // Nếu là Word HTML, sử dụng cleaner chuyên dụng
        if (isWordHtml(decoded)) {
            return cleanWordHtml(decoded);
        }
        
        // Với HTML thông thường, giữ nguyên logic cũ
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


  // Normalize font-family trong HTML để đảm bảo tất cả elements đều có cùng font khi thay đổi
  const normalizeFontFamily = useCallback((html) => {
    if (!html) return html;
    
    // Decode HTML entities để xử lý font-family đúng cách
    let processedHtml = html.replace(/&quot;/g, '"');
    
    // Regex để match tất cả các format font-family:
    // - font-family: Arial
    // - font-family: 'Times New Roman'
    // - font-family: "Times New Roman"
    // - font-family: 'Times New Roman', serif
    // - font-family: Arial, sans-serif
    // - font-family: Comic Sans MS (multi-word without quotes)
    const fontFamilyRegex = /font-family:\s*(?:'[^']*'|"[^"]*"|[^;}"']+)(?:\s*,\s*(?:'[^']*'|"[^"]*"|[^;}"']+))*/gi;
    
    // Tìm tất cả font-family declarations trong HTML
    const fontFamilyMatches = processedHtml.match(fontFamilyRegex);
    if (!fontFamilyMatches || fontFamilyMatches.length === 0) return html;
    
    // Filter các font declarations hợp lệ (có tên font thực sự, không chỉ là quotes hay empty)
    const validFontMatches = fontFamilyMatches.filter(fontDecl => {
      // Lấy phần giá trị sau "font-family:"
      const fontValue = fontDecl.replace(/font-family:\s*/i, '').trim();
      // Kiểm tra có phải empty, chỉ quotes, hoặc không hợp lệ
      if (!fontValue || fontValue === '""' || fontValue === "''" || fontValue === '"' || fontValue === "'") {
        return false;
      }
      // Kiểm tra có chứa tên font thực sự
      const fontName = fontValue.replace(/["']/g, '').trim();
      return fontName.length > 0;
    });
    
    if (validFontMatches.length === 0) return html;
    
    // Helper function để chuyển font declaration sang format với single quotes
    const toSingleQuoteFormat = (fontDecl) => {
      // Replace double quotes với single quotes trong font values
      return fontDecl.replace(/"([^"]*)"/g, "'$1'");
    };
    
    // Lấy font target (font hợp lệ xuất hiện nhiều nhất)
    let targetFont;
    
    if (validFontMatches.length === 1) {
      targetFont = validFontMatches[0];
    } else {
      // Đếm số lần xuất hiện của mỗi font-family declaration hợp lệ
      const fontCounts = {};
      validFontMatches.forEach(fontDecl => {
        // Normalize để so sánh (lowercase, trim whitespace, remove extra quotes)
        const normalizedFont = fontDecl.toLowerCase().replace(/\s+/g, ' ').replace(/["']/g, '').trim();
        fontCounts[normalizedFont] = (fontCounts[normalizedFont] || 0) + 1;
      });
      
      // Tìm font xuất hiện nhiều nhất (font mà user mới apply)
      targetFont = validFontMatches[0];
      let maxCount = 0;
      
      for (const [normalizedFont, count] of Object.entries(fontCounts)) {
        if (count > maxCount) {
          maxCount = count;
          // Tìm lại font gốc (chưa normalize) để giữ đúng format
          targetFont = validFontMatches.find(f => 
            f.toLowerCase().replace(/\s+/g, ' ').replace(/["']/g, '').trim() === normalizedFont
          ) || targetFont;
        }
      }
    }
    
    // Chuyển target font sang format single quotes để tránh conflict với style=""
    const targetFontSingleQuote = toSingleQuoteFormat(targetFont);
    
    // Replace tất cả font-family bằng font target (với single quotes)
    processedHtml = processedHtml.replace(fontFamilyRegex, targetFontSingleQuote);
    
    return processedHtml;
  }, []);

  // Flag để tránh vòng lặp vô hạn khi normalize font và update editor
  const isNormalizingRef = useRef(false);

  const onEditorChange = useCallback((content) => {
    const ed = editorRef.current?.editor;
    if (!ed) return;
    
    // Nếu đang trong quá trình normalize, skip để tránh vòng lặp
    if (isNormalizingRef.current) return;
    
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
      const plain = editorLikeTinyMCE.getContent({ format: 'text' }).trim();
      let html = editorLikeTinyMCE.getContent();
      
      // Normalize font-family để đảm bảo consistency
      const normalizedHtml = normalizeFontFamily(html);
      
      // Nếu HTML đã thay đổi sau normalize, cập nhật lại editor
      if (normalizedHtml !== html && ed.setContents) {
        isNormalizingRef.current = true;
        
        // Lưu vị trí selection hiện tại nếu có thể
        try {
          ed.setContents(normalizedHtml);
        } finally {
          // Reset flag sau một thời gian ngắn để đảm bảo onChange đã được skip
          setTimeout(() => {
            isNormalizingRef.current = false;
          }, 50);
        }
      }

      handleOnChange?.(name, normalizedHtml, plain?.length ?? 0, editorLikeTinyMCE);

      // Lưu HTML vào form thay vì plain text
      if (normalizedHtml?.trim()) {
        inputProps.onChange(normalizedHtml);
      } else if (plain?.trim()) {
        inputProps.onChange(plain);
      } else if (/<img\s/i.test(normalizedHtml)) {
        inputProps.onChange('[image]');
      } else {
        inputProps.onChange('');
      }
    } catch (error) {
      console.warn('Editor change error:', error);
    }
  }, [name, handleOnChange, inputProps, normalizeFontFamily]);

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
    rtl: false,
    katex: 'window.katex',
    font: [
        'Arial',
        'Comic Sans MS',
        'Courier New',
        'Impact',
        'Georgia',
        'Tahoma',
        'Trebuchet MS',
        'Times New Roman',
    ],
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
        ul: 'style',
        ol: 'style',
        li: 'style',
        h1: 'style',
        h2: 'style',
        h3: 'style',
        h4: 'style',
        h5: 'style',
        h6: 'style',
        strong: 'style',
        u: 'style',
        i: 'style'
    },
    pasteTagsWhitelist: 'p,br,b,strong,i,u,ul,ol,li,a,img,span,div,table,tbody,tr,td,th,thead,h1,h2,h3,h4,h5,h6',
    videoFileInput: false,
    tabDisable: false,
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
  }), [maxLength, showImageUpdate, disabled, disableToolbarOnly, initMCE, minHeight, autoHeight]);

  // Helper: Lấy plain text từ HTML
  const getPlainTextFromHtml = useCallback((html) => {
    if (!html) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }, []);

  // Helper: Cắt HTML để giữ đúng số ký tự plain text
  const truncateHtmlToPlainTextLength = useCallback((html, maxChars) => {
    if (!html || maxChars <= 0) return '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    let charCount = 0;
    
    const truncateNode = (node) => {
      if (charCount >= maxChars) {
        node.remove();
        return;
      }
      
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || '';
        const remaining = maxChars - charCount;
        
        if (text.length <= remaining) {
          charCount += text.length;
        } else {
          node.textContent = text.substring(0, remaining);
          charCount = maxChars;
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const children = Array.from(node.childNodes);
        for (const child of children) {
          truncateNode(child);
        }
      }
    };
    
    const children = Array.from(tempDiv.childNodes);
    for (const child of children) {
      truncateNode(child);
    }
    
    return tempDiv.innerHTML;
  }, []);

  const handlePaste = (event) => {
    const html = event.clipboardData.getData('text/html') || '';
    const text = event.clipboardData.getData('text/plain') || '';
    
    if (!html && !text) {
        event.preventDefault();
        return;
    }

    const editor = editorRef.current?.editor;
    if (!editor) return;

    event.preventDefault();

    try {
        let contentToInsert = '';
        
        if (html) {
            const cleanHtml = cleanContent(html);
            contentToInsert = cleanHtml || html;
        } else if (text) {
            contentToInsert = text.replace(/\r?\n/g, '<br>');
        }

        // Nếu có maxLength, cắt nội dung paste để không vượt quá giới hạn
        if (maxLength && contentToInsert) {
            // Lấy số ký tự hiện tại trong editor
            const currentContent = editor.getText ? editor.getText() : '';
            const currentLength = currentContent.trim().length;
            const remainingChars = maxLength - currentLength;
            
            if (remainingChars <= 0) {
                // Đã đủ ký tự, không cho paste thêm
                return;
            }
            
            // Lấy plain text length của nội dung paste
            const pasteTextLength = getPlainTextFromHtml(contentToInsert).length;
            
            if (pasteTextLength > remainingChars) {
                // Cắt nội dung paste để vừa đủ
                contentToInsert = truncateHtmlToPlainTextLength(contentToInsert, remainingChars);
            }
        }

        if (contentToInsert && editor.insertHTML) {
            editor.insertHTML(contentToInsert);
        }
    } catch (error) {
        if (text && editor.insertHTML) {
            try {
                let textToInsert = text.replace(/\r?\n/g, '<br>');
                
                // Cắt text nếu cần
                if (maxLength) {
                    const currentContent = editor.getText ? editor.getText() : '';
                    const currentLength = currentContent.trim().length;
                    const remainingChars = maxLength - currentLength;
                    
                    if (remainingChars <= 0) return;
                    
                    if (text.length > remainingChars) {
                        textToInsert = text.substring(0, remainingChars).replace(/\r?\n/g, '<br>');
                    }
                }
                
                editor.insertHTML(textToInsert);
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
            setDefaultStyle={`font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515; word-break:break-word; overflow-wrap:break-word; white-space:pre-wrap;`}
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
