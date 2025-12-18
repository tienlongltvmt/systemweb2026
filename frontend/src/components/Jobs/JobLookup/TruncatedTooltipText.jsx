import React, { useRef, useState, useEffect } from 'react';
import { Typography, Box } from '@material-ui/core';

const TruncatedTooltipText = ({ children, fullText, maxLine = 3 }) => {
    const ref = useRef(null);
    const [isTruncated, setIsTruncated] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (el) {
            setIsTruncated(el.scrollHeight > el.clientHeight);
        }
    }, [children, fullText]);

    return (
        <Box title={isTruncated ? fullText : ''}>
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
        </Box>
    );
};

export default TruncatedTooltipText;
