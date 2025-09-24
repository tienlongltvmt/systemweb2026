import React, { useRef, useState, useEffect } from 'react';
import { Tooltip, Typography } from '@material-ui/core';

const TruncatedTooltipText = ({ children, fullText, maxLine = 3 }) => {
    const ref = useRef(null);
    const [isTruncated, setIsTruncated] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (el) {
            // Nếu chiều cao thật > chiều cao hiển thị => text bị cắt
            setIsTruncated(el.scrollHeight > el.clientHeight);
        }
    }, [children, fullText]);

    const content = (
        <Typography
            ref={ref}
            component="div"
            style={{
                display: '-webkit-box',
                WebkitLineClamp: maxLine,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                wordBreak: 'break-word',
                fontWeight: 500,
                fontSize: 14,
                cursor: isTruncated ? 'pointer' : 'default',
            }}
        >
            {children}
        </Typography>
    );

    return isTruncated ? (
        <Tooltip title={fullText} arrow>
            {content}
        </Tooltip>
    ) : (
        content
    );
};

export default TruncatedTooltipText;
