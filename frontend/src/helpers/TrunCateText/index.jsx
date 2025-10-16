import React from 'react';
import { Typography, Tooltip } from '@material-ui/core';

/**
 * Hàm truncate text với nhiều tùy chọn linh hoạt
 * @param {string} text - Text cần truncate
 * @param {number} maxLength - Số ký tự tối đa hiển thị (mặc định: 50)
 * @param {string} suffix - Ký tự thêm vào cuối (mặc định: '...')
 * @param {boolean} showTooltip - Có hiển thị tooltip khi hover không (mặc định: true)
 * @param {object} typographyProps - Props cho Typography component
 * @param {object} tooltipProps - Props cho Tooltip component
 * @param {string} tooltipMaxWidth - Chiều rộng tối đa của tooltip (mặc định: '300px')
 * @param {object} styleTitle - Inline style cho Typography (dùng cho MUI v4)
 * @returns {JSX.Element} - Component Typography với text đã truncate
 */
const TruncateText = ({
    text = '',
    maxLength = 50,
    suffix = '...',
    showTooltip = true,
    typographyProps = {},
    tooltipProps = {},
    tooltipMaxWidth = '300px',
    styleTitle = {},
}) => {
    // Kiểm tra nếu text ngắn hơn maxLength thì không cần truncate
    if (!text || text.length <= maxLength) {
        return (
            <Typography {...typographyProps} style={{ ...styleTitle }}>
                {text}
            </Typography>
        );
    }

    // Truncate text
    const truncatedText = text.substring(0, maxLength) + suffix;

    // Nếu không hiển thị tooltip, chỉ return text đã truncate
    if (!showTooltip) {
        return (
            <Typography {...typographyProps} style={{ ...styleTitle }}>
                {truncatedText}
            </Typography>
        );
    }

    // Hiển thị với tooltip
    return (
        <Tooltip 
            title={
                <div style={{
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word',
                    maxWidth: tooltipMaxWidth,
                    textAlign: 'left'
                }}>
                    {text}
                </div>
            } 
            {...tooltipProps}
        >
            <Typography {...typographyProps} style={{...styleTitle}}>
                {truncatedText}
            </Typography>
        </Tooltip>
    );
};

/**
 * Hàm utility để truncate text (không phải component)
 * @param {string} text - Text cần truncate
 * @param {number} maxLength - Số ký tự tối đa hiển thị
 * @param {string} suffix - Ký tự thêm vào cuối
 * @returns {string} - Text đã truncate
 */
export const truncateText = (text = '', maxLength = 50, suffix = '...') => {
    if (!text || text.length <= maxLength) {
        return text;
    }
    return text.substring(0, maxLength) + suffix;
};

/**
 * Hàm truncate text theo từ (word-based truncation)
 * @param {string} text - Text cần truncate
 * @param {number} maxWords - Số từ tối đa hiển thị
 * @param {string} suffix - Ký tự thêm vào cuối
 * @returns {string} - Text đã truncate theo từ
 */
export const truncateTextByWords = (text = '', maxWords = 10, suffix = '...') => {
    if (!text) return text;
    
    const words = text.split(' ');
    if (words.length <= maxWords) {
        return text;
    }
    
    return words.slice(0, maxWords).join(' ') + suffix;
};

/**
 * Hàm truncate text với ellipsis ở giữa
 * @param {string} text - Text cần truncate
 * @param {number} maxLength - Số ký tự tối đa hiển thị
 * @param {string} middleSuffix - Ký tự hiển thị ở giữa (mặc định: '...')
 * @returns {string} - Text đã truncate với ellipsis ở giữa
 */
export const truncateTextMiddle = (text = '', maxLength = 50, middleSuffix = '...') => {
    if (!text || text.length <= maxLength) {
        return text;
    }
    
    const startLength = Math.floor((maxLength - middleSuffix.length) / 2);
    const endLength = maxLength - middleSuffix.length - startLength;
    
    return text.substring(0, startLength) + middleSuffix + text.substring(text.length - endLength);
};

export default TruncateText;
