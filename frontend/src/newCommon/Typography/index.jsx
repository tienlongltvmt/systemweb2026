import React from 'react';
import { Typography } from '@material-ui/core';

/**
 * TypographySystem
 * https://www.figma.com/design/7g9dXxbxHiaGQFeZTgouhy/EWH-Demo?node-id=14-160&t=reK0xPxWfygI5WOG-0
 * Props:
 * - variant: 'h1' | 'h2' | 'h3' | 'content' | 'contentMedium' | 'label'
 * - tag: thẻ HTML muốn render (vd: 'h1', 'p', 'span', ...)
 * - style: style custom (tùy chọn)
 * - required: boolean - hiển thị dấu sao (*) màu đỏ nếu true
 * - children: nội dung text
 */

/**
 * Example:
    <TypographySystem variant="h1" tag="h1" style={{color: 'red'}} required>
        children
    </TypographySystem>
*/
export default function TypographySystem({
    variant = 'content',
    tag = 'p',
    style = {},
    required = false,
    children,
    ...rest
}) {
    const styleMap = {
        h1: {
            fontSize: '24px',
            fontWeight: 600,
            lineHeight: '120%',
            color: '#151515',
        },
        h2: {
            fontSize: '20px',
            fontWeight: 600,
            lineHeight: '140%',
            color: '#151515',
        },
        h3: {
            fontSize: '16px',
            fontWeight: 600,
            lineHeight: '150%',
            color: '#151515',
        },
        content: {
            fontSize: '14px',
            fontWeight: 400,
            lineHeight: '150%',
            color: '#151515',
        },
        contentMedium: {
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: '150%',
            color: '#151515',
        },
        label: {
            fontSize: '14px',
            fontWeight: 400,
            lineHeight: '150%',
            color: '#151515',
        },
    };

    const variantStyle = styleMap[variant] || styleMap.content;

    return (
        <Typography
            component={tag}
            style={{
                ...variantStyle,
                ...style,
            }}
            {...rest}
        >
            {children}
            {required && (
                <span style={{ color: 'red', marginLeft: '3px' }}>*</span>
            )}
        </Typography>
    );
}
