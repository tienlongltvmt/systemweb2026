import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, FormHelperText, Tooltip } from '@material-ui/core';
import { useController } from 'react-hook-form';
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

// Danh sách các style properties cần giữ lại
const ALLOWED_STYLE_PROPS = new Set([
    'font-weight', 'font-style', 'text-decoration', 'color', 'background-color',
    'margin-left', 'padding-left', 'text-indent', 'margin-right', 'margin-top',
    'margin-bottom', 'text-align', 'line-height', 'font-size',
    'list-style-type'
]);

// Danh sách các tags được phép giữ lại
const ALLOWED_TAGS = new Set([
    'p', 'br', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'a', 'img',
    'span', 'div', 'table', 'tbody', 'tr', 'td', 'th', 'thead', 'h1', 'h2',
    'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'code'
]);

// Danh sách các attributes được phép giữ lại theo tag
const ALLOWED_ATTRS = {
    'a': ['href', 'target', 'rel'],
    'img': ['src', 'alt', 'width', 'height'],
    'table': ['border', 'cellpadding', 'cellspacing'],
    'td': ['colspan', 'rowspan'],
    'th': ['colspan', 'rowspan'],
    '*': ['style'] // style được phép cho tất cả tags
};

/**
 * Lọc style string, chỉ giữ lại các properties được phép
 */
const filterStyles = (styleString) => {
    if (!styleString) return '';
    
    const filtered = [];
    const rules = styleString.split(';');
    
    for (const rule of rules) {
        const colonIdx = rule.indexOf(':');
        if (colonIdx === -1) continue;
        
        const prop = rule.substring(0, colonIdx).trim().toLowerCase();
        let value = rule.substring(colonIdx + 1).trim();
        
        if (!prop || !value) continue;
        
        // Bỏ qua mso-* styles
        if (prop.startsWith('mso-')) continue;
        
        if (ALLOWED_STYLE_PROPS.has(prop)) {
            // Thay double quotes bằng single quotes để tránh conflict
            value = value.replace(/"/g, "'");
            filtered.push(`${prop}:${value}`);
        }
    }
    
    return filtered.join(';');
};

/**
 * Kiểm tra element có phải là Word list paragraph không
 */
const isWordListParagraph = (element) => {
    const className = element.className || '';
    return className.includes('MsoListParagraph');
};

/**
 * Kiểm tra element có phải là bullet marker không (Symbol, Wingdings fonts)
 */
const isBulletMarker = (element) => {
    if (element.nodeType !== Node.ELEMENT_NODE) return false;
    
    const style = element.getAttribute('style') || '';
    const fontFamily = style.toLowerCase();
    
    if (fontFamily.includes('symbol') || fontFamily.includes('wingdings') || fontFamily.includes('courier')) {
        const text = element.textContent || '';
        // Bullet characters: o, ·, •, -, etc.
        if (/^[\s\u00B7\u2022\u2023\u25E6\u2043\u2219o\-·•]+$/.test(text.trim())) {
            return true;
        }
    }
    
    // Check for standalone bullet characters
    const text = (element.textContent || '').trim();
    if (text.length <= 2 && /^[o·•\-\u00B7\u2022]$/.test(text)) {
        return true;
    }
    
    return false;
};

/**
 * Xử lý element: lọc attributes và styles
 */
const processElement = (element, doc) => {
    const tagName = element.tagName.toLowerCase();
    
    // Xóa các Office namespace tags (o:p, w:sdt, etc.)
    if (tagName.includes(':')) {
        const textContent = element.textContent || '';
        if (textContent.trim()) {
            return doc.createTextNode(' ' + textContent + ' ');
        }
        return null;
    }
    
    // Xóa font tags, giữ lại content
    if (tagName === 'font') {
        const fragment = doc.createDocumentFragment();
        while (element.firstChild) {
            fragment.appendChild(element.firstChild);
        }
        return fragment;
    }
    
    // Nếu tag không được phép, unwrap content
    if (!ALLOWED_TAGS.has(tagName)) {
        const fragment = doc.createDocumentFragment();
        while (element.firstChild) {
            fragment.appendChild(element.firstChild);
        }
        return fragment;
    }
    
    // Lọc attributes
    const allowedAttrs = [...(ALLOWED_ATTRS[tagName] || []), ...(ALLOWED_ATTRS['*'] || [])];
    const attrsToRemove = [];
    
    for (const attr of element.attributes) {
        const attrName = attr.name.toLowerCase();
        
        // Xóa các attributes không được phép
        if (!allowedAttrs.includes(attrName)) {
            attrsToRemove.push(attr.name);
            continue;
        }
        
        // Lọc style attribute
        if (attrName === 'style') {
            const filteredStyle = filterStyles(attr.value);
            if (filteredStyle) {
                element.setAttribute('style', filteredStyle);
            } else {
                attrsToRemove.push('style');
            }
        }
    }
    
    // Xóa attributes không được phép
    for (const attrName of attrsToRemove) {
        element.removeAttribute(attrName);
    }
    
    // Xóa class attribute (sau khi đã check MsoListParagraph)
    element.removeAttribute('class');
    
    return element;
};

/**
 * Clean HTML từ Microsoft Word sử dụng DOM parsing
 */
const cleanWordHtml = (html) => {
    if (!html) return '';
    
    try {
        // Pre-process: loại bỏ conditional comments trước khi parse DOM
        let preprocessed = html
            .replace(/<!--\[if[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi, ' ')
            .replace(/<!--\[if[^\]]*\][\s\S]*?<!\[endif\]-->/gi, ' ')
            .replace(/<!\[if[^\]]*\]>[\s\S]*?<!\[endif\]>/gi, ' ')
            .replace(/<\?xml[^>]*\?>/gi, '');
        
        // Parse HTML
        const parser = new DOMParser();
        const doc = parser.parseFromString(preprocessed, 'text/html');
        
        // Lấy body content
        const body = doc.body;
        if (!body) return html;
        
        // Thu thập các list items từ MsoListParagraph
        const listItems = [];
        const listParagraphs = body.querySelectorAll('p');
        
        for (const p of listParagraphs) {
            if (isWordListParagraph(p)) {
                // Xóa bullet markers
                const bulletSpans = Array.from(p.querySelectorAll('span')).filter(isBulletMarker);
                for (const span of bulletSpans) {
                    span.remove();
                }
                
                // Xóa leading bullet characters trong text
                const firstTextNode = p.firstChild;
                if (firstTextNode && firstTextNode.nodeType === Node.TEXT_NODE) {
                    firstTextNode.textContent = (firstTextNode.textContent || '')
                        .replace(/^[\s\u00A0]*[o·•\-\u00B7\u2022][\s\u00A0\t]*/i, '');
                }
                
                // Chuyển thành li
                const li = doc.createElement('li');
                while (p.firstChild) {
                    li.appendChild(p.firstChild);
                }
                listItems.push({ original: p, li });
            }
        }
        
        // Thay thế các p bằng li và wrap trong ul
        for (const { original, li } of listItems) {
            original.parentNode?.replaceChild(li, original);
        }
        
        // Wrap consecutive li elements trong ul
        const allLis = body.querySelectorAll('li');
        const processedLis = new Set();
        
        for (const li of allLis) {
            if (processedLis.has(li)) continue;
            if (li.parentElement?.tagName.toLowerCase() === 'ul' || 
                li.parentElement?.tagName.toLowerCase() === 'ol') continue;
            
            // Tìm các li liên tiếp
            const consecutiveLis = [li];
            let nextSibling = li.nextElementSibling;
            
            while (nextSibling && nextSibling.tagName.toLowerCase() === 'li') {
                consecutiveLis.push(nextSibling);
                processedLis.add(nextSibling);
                nextSibling = nextSibling.nextElementSibling;
            }
            
            // Wrap trong ul
            const ul = doc.createElement('ul');
            ul.style.listStyleType = 'circle';
            li.parentNode?.insertBefore(ul, li);
            
            for (const item of consecutiveLis) {
                ul.appendChild(item);
            }
        }

        // Xử lý tất cả elements
        const processNode = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                // Normalize whitespace trong text nodes
                const text = node.textContent || '';
                node.textContent = text.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ');
                return;
            }
            
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            
            // Process children first (bottom-up)
            const children = Array.from(node.childNodes);
            for (const child of children) {
                processNode(child);
            }
            
            // Process current element
            const result = processElement(node, doc);
            
            if (result === null) {
                node.remove();
            } else if (result !== node) {
                node.parentNode?.replaceChild(result, node);
            }
        };
        
        // Process all nodes in body
        const bodyChildren = Array.from(body.childNodes);
        for (const child of bodyChildren) {
            processNode(child);
        }
        
        // Xóa các elements rỗng
        const removeEmptyElements = (parent) => {
            const children = Array.from(parent.children);
            for (const child of children) {
                removeEmptyElements(child);
                
                const tagName = child.tagName.toLowerCase();
                const isEmpty = !child.textContent?.trim() && 
                               !child.querySelector('img') &&
                               tagName !== 'br';
                
                if (isEmpty && ['p', 'span', 'div'].includes(tagName)) {
                    child.remove();
                }
            }
        };
        
        removeEmptyElements(body);
        
        // Unwrap empty spans (spans without style)
        const emptySpans = body.querySelectorAll('span:not([style])');
        for (const span of emptySpans) {
            const fragment = doc.createDocumentFragment();
            while (span.firstChild) {
                fragment.appendChild(span.firstChild);
            }
            span.parentNode?.replaceChild(fragment, span);
        }
        
        return body.innerHTML.trim();
        
    } catch (error) {
        console.error('cleanWordHtml error:', error);
        return html;
    }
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
        
        // Với HTML thông thường, sử dụng DOM để xử lý images
        const parser = new DOMParser();
        const doc = parser.parseFromString(decoded, 'text/html');
        const body = doc.body;
        
        if (!body) return decoded;
        
        // Process img tags: preserve src and important attributes
        const images = body.querySelectorAll('img');
        for (const img of images) {
            const src = img.getAttribute('src');
            if (!src) continue;
            
            const alt = img.getAttribute('alt') || '';
            const width = img.getAttribute('width') || img.style.width;
            
            // Reset attributes
            const newImg = doc.createElement('img');
            newImg.setAttribute('src', src);
            if (alt) newImg.setAttribute('alt', alt);
            
            // Build style
            let styles = 'max-width:100%; height:auto;';
            if (width) {
                styles = `max-width:${width}; height:auto;`;
            }
            newImg.setAttribute('style', styles);
            
            img.parentNode?.replaceChild(newImg, img);
        }
        
        return body.innerHTML;
    } catch (error) {
        console.error('Clean content error:', error);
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
        if (ed.focus) {
          ed.focus();
        }
      } catch (error) {
        console.warn('Focus error:', error);
      }
    }
  });

  // Debug: track content changes and normalize fonts for Ctrl+A
  const lastContentRef = useRef('');
  
  const debugContentChange = useCallback((newContent, trigger) => {
    if (lastContentRef.current && newContent !== lastContentRef.current) {
      console.log(`📝 Content Changed (${trigger})`);
      console.log('  isKeyboardSelection:', isKeyboardSelectionRef.current);
      
      // Check if we have a Ctrl+A selection and font changed
      if (isKeyboardSelectionRef.current) {
        // Find the new font that was added (compare old vs new content)
        const oldFontsMatches = lastContentRef.current.match(/font-family:\s*([^;'"]+)/gi) || [];
        const newFontsMatches = newContent.match(/font-family:\s*([^;'"]+)/gi) || [];
        
        console.log('  Old fonts:', oldFontsMatches);
        console.log('  New fonts:', newFontsMatches);
        
        const oldFonts = new Set(oldFontsMatches.map(f => f.replace(/font-family:\s*/i, '').trim().toLowerCase()));
        
        // Find a font in new content that wasn't in old content
        let targetFont = null;
        for (const match of newFontsMatches) {
          const font = match.replace(/font-family:\s*/i, '').trim();
          if (!oldFonts.has(font.toLowerCase())) {
            targetFont = font;
            break;
          }
        }
        
        console.log('  Target font detected:', targetFont);
        
        if (targetFont) {
          console.log('🎨 New font detected after Ctrl+A:', targetFont);
          
          const editor = editorRef.current?.editor;
          const editorElement = editor?.core?.getEditor?.();
          
          if (editorElement) {
            // Use DOM manipulation to update font-family in place
            const elementsWithFont = editorElement.querySelectorAll('[style*="font-family"]');
            console.log('  Elements with font-family:', elementsWithFont.length);
            
            elementsWithFont.forEach(el => {
              const style = el.getAttribute('style') || '';
              const newStyle = style.replace(/font-family:\s*['"]?[^;'"]+['"]?/gi, `font-family: ${targetFont}`);
              el.setAttribute('style', newStyle);
            });
            
            console.log('✅ Fonts updated in DOM to:', targetFont);
            
            // Update lastContentRef with the modified content
            lastContentRef.current = editorElement.innerHTML;
            
            // Clear flags
            isKeyboardSelectionRef.current = false;
            pendingFontChangeRef.current = null;
            return;
          }
        }
        
        // Clear the keyboard selection flag after processing
        isKeyboardSelectionRef.current = false;
        pendingFontChangeRef.current = null;
      }
    }
    lastContentRef.current = newContent;
  }, []);

  const onEditorChange = useCallback((content) => {
    const ed = editorRef.current?.editor;
    if (!ed) return;

    // Debug: track content changes
    debugContentChange(content, 'onEditorChange');
    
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
  }, [name, handleOnChange, inputProps, debugContentChange]);

  const onKeyDown = useCallback((event, core) => {
    if (event.isComposing) {
      return true;
    }

    // Handle Enter key for consistent line breaks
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

  // Handle double-click to re-create selection using SunEditor's API
  // This makes double-click selection behave like manual drag selection
  const handleDoubleClick = useCallback((event) => {
    const editor = editorRef.current?.editor;
    if (!editor) return;

    // Use setTimeout to capture selection after browser finishes double-click selection
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);
      const selectedText = selection.toString();
      
      // Skip if no text selected or selection is collapsed
      if (!selectedText || range.collapsed) return;
      
      console.log('🖱️ Double-click detected');
      console.log('  Selected text:', `"${selectedText}"`);
      console.log('  Start container:', range.startContainer.nodeName, range.startContainer.textContent?.substring(0, 50));
      console.log('  Start offset:', range.startOffset);
      console.log('  End container:', range.endContainer.nodeName, range.endContainer.textContent?.substring(0, 50));
      console.log('  End offset:', range.endOffset);
      
      // Check SunEditor's range
      if (editor.core?.getRange) {
        const seRange = editor.core.getRange();
        console.log('  SunEditor range:', seRange.toString());
        console.log('  SE Start:', seRange.startContainer.nodeName, seRange.startOffset);
        console.log('  SE End:', seRange.endContainer.nodeName, seRange.endOffset);
      }
    }, 10);
  }, []);

  // Track if last selection was from keyboard (Ctrl+A)
  const isKeyboardSelectionRef = useRef(false);
  const pendingFontChangeRef = useRef(null);
  
  // Debug: Log selection when toolbar button is clicked
  useEffect(() => {
    // Fix selection when endContainer is in next block element with offset 0
    // This happens when double-click + drag causes selection to "leak" to next block
    // But DON'T fix if it's a legitimate multi-block selection (like Ctrl+A)
    const fixSelectionIfNeeded = () => {
      // Don't fix if selection was made via keyboard (Ctrl+A)
      if (isKeyboardSelectionRef.current) {
        console.log('📌 Keyboard selection (Ctrl+A) - not fixing');
        return false;
      }
      
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false;
      
      const range = selection.getRangeAt(0);
      const editor = editorRef.current?.editor;
      
      const startBlock = range.startContainer.nodeType === Node.TEXT_NODE 
        ? range.startContainer.parentElement?.closest('li, p, div, td, th, h1, h2, h3, h4, h5, h6')
        : range.startContainer.closest?.('li, p, div, td, th, h1, h2, h3, h4, h5, h6');
      
      const endBlock = range.endContainer.nodeType === Node.TEXT_NODE
        ? range.endContainer.parentElement?.closest('li, p, div, td, th, h1, h2, h3, h4, h5, h6')
        : range.endContainer.closest?.('li, p, div, td, th, h1, h2, h3, h4, h5, h6');
      
      // Only fix if:
      // 1. End is in a different block
      // 2. endOffset is 0 (selection leaked to start of next block)
      // 3. endContainer is an element (not text node) - this indicates boundary leak
      if (startBlock && endBlock && startBlock !== endBlock && 
          range.endOffset === 0 && range.endContainer.nodeType === Node.ELEMENT_NODE) {
        console.log('🔧 Fixing selection - end leaked to next block');
        
        // Find the last text node in startBlock
        const walker = document.createTreeWalker(startBlock, NodeFilter.SHOW_TEXT, null, false);
        let lastTextNode = null;
        let node;
        while (node = walker.nextNode()) {
          lastTextNode = node;
        }
        
        if (lastTextNode) {
          // Create new range ending at the end of the last text node in startBlock
          const newRange = document.createRange();
          newRange.setStart(range.startContainer, range.startOffset);
          newRange.setEnd(lastTextNode, lastTextNode.textContent?.length || 0);
          
          selection.removeAllRanges();
          selection.addRange(newRange);
          
          // Sync with SunEditor
          if (editor?.core?.setRange) {
            editor.core.setRange(newRange);
          }
          
          console.log('✅ Selection fixed - now ends at:', lastTextNode.textContent?.substring(0, 50));
          return true;
        }
      }
      return false;
    };
    
    // Track keyboard selection (Ctrl+A)
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        isKeyboardSelectionRef.current = true;
        console.log('⌨️ Ctrl+A detected - marking as keyboard selection');
      }
    };
    
    // Log selection after mouse drag or double-click completes
    const handleMouseUp = (e) => {
      const editorContent = e.target.closest('.se-wrapper-inner, .sun-editor-editable');
      if (!editorContent) return;
      
      // Mouse selection - clear keyboard flag
      isKeyboardSelectionRef.current = false;
      
      // Small delay to let selection finalize
      setTimeout(() => {
        // Try to fix selection first
        const wasFixed = fixSelectionIfNeeded();
        
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
        
        const range = selection.getRangeAt(0);
        
        console.log(`📍 SELECTION COMPLETE ${wasFixed ? '(FIXED)' : ''}:`);
        console.log('  Selected text:', `"${selection.toString().substring(0, 80)}..."`);
        console.log('  endContainer:', range.endContainer.nodeName, 'endOffset:', range.endOffset);
      }, 10);
    };
    
    // Detect font selection from dropdown
    const handleToolbarClick = (e) => {
      const sunEditor = e.target.closest('.sun-editor');
      const editorContent = e.target.closest('.se-wrapper-inner, .sun-editor-editable');
      
      if (sunEditor && !editorContent) {
        // Fix selection before toolbar processes it (for non-Ctrl+A selections)
        fixSelectionIfNeeded();
        
        // Check if clicking on font list item
        const fontItem = e.target.closest('li[data-value]');
        const fontList = e.target.closest('.se-list-inner');
        console.log('🔍 Toolbar click target:', e.target.tagName, e.target.className);
        console.log('🔍 Font item:', fontItem, 'Font list:', fontList);
        console.log('🔍 isKeyboardSelection:', isKeyboardSelectionRef.current);
        
        if (fontItem && isKeyboardSelectionRef.current) {
          const fontName = fontItem.getAttribute('data-value');
          if (fontName) {
            pendingFontChangeRef.current = fontName;
            console.log('🎨 Font selected with Ctrl+A:', fontName);
          }
        }
      }
    };
    
    // Also listen for click to catch font selection (happens after mousedown)
    const handleToolbarItemClick = (e) => {
      const fontItem = e.target.closest('li[data-value]');
      if (fontItem && isKeyboardSelectionRef.current) {
        const fontName = fontItem.getAttribute('data-value');
        if (fontName) {
          pendingFontChangeRef.current = fontName;
          console.log('🎨 Font item clicked with Ctrl+A:', fontName);
        }
      }
    };
    
    console.log('✅ Selection listeners attached');
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('mouseup', handleMouseUp, true);
    document.addEventListener('mousedown', handleToolbarClick, true);
    document.addEventListener('click', handleToolbarItemClick, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('mouseup', handleMouseUp, true);
      document.removeEventListener('mousedown', handleToolbarClick, true);
      document.removeEventListener('click', handleToolbarItemClick, true);
    };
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
            const currentContent = editor.getText ? editor.getText() : '';
            const currentLength = currentContent.trim().length;
            const remainingChars = maxLength - currentLength;
            
            if (remainingChars <= 0) {
                return;
            }
            
            const pasteTextLength = getPlainTextFromHtml(contentToInsert).length;
            
            if (pasteTextLength > remainingChars) {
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
        <div 
          className={`editor-shell ${classes.editorShell} ${disableToolbarOnly ? 'toolbar-disabled' : ''} ${hideToolbar ? 'toolbar-hidden' : ''}`}
          onDoubleClick={handleDoubleClick}
        >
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
