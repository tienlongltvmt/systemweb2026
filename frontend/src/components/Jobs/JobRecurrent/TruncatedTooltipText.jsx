import React, { useRef, useState, useEffect } from 'react';
import { Tooltip, Typography } from '@material-ui/core';

const TruncatedTooltipText = ({ children, fullText, maxLine = 3 }) => {
    const ref = useRef(null);
    const [isTruncated, setIsTruncated] = useState(false);

    useEffect(() => {
        const checkTruncation = () => {
            const el = ref.current;
            if (el) {
                // Kiểm tra nếu text bị cắt bằng cách so sánh scrollHeight với clientHeight
                const truncated = el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;
                setIsTruncated(truncated);
            }
        };

        // Delay để đảm bảo element đã render xong
        const timer = setTimeout(checkTruncation, 100);
        
        return () => clearTimeout(timer);
    }, [children, fullText, maxLine]);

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
                cursor: 'pointer',
            }}
        >
            {children}
        </Typography>
    );

    // Luôn wrap với Tooltip, nhưng chỉ hiển thị khi fullText có giá trị
    return fullText ? (
        <Tooltip title={fullText} arrow placement="top">
            {content}
        </Tooltip>
    ) : (
        content
    );
};

export default TruncatedTooltipText;

