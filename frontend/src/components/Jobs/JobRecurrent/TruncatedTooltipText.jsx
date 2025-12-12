import React, { useRef, useState, useEffect } from "react";
import { Typography, Box } from "@material-ui/core";

const TruncatedTooltipText = ({ children, fullText, maxLine = 3 }) => {
    const ref = useRef(null);
    const [isTruncated, setIsTruncated] = useState(false);

    useEffect(() => {
        const checkTruncation = () => {
            const el = ref.current;
            if (el) {
                const truncated =
                    el.scrollHeight > el.clientHeight ||
                    el.scrollWidth > el.clientWidth;

                setIsTruncated(truncated);
            }
        };

        const timer = setTimeout(checkTruncation, 80);
        return () => clearTimeout(timer);
    }, [children, fullText, maxLine]);

    return (
        <Box
            title={isTruncated ? fullText : ""}   // chỉ hiện tooltip khi bị truncate
            display="inline-block"
            maxWidth="100%"
        >
            <Typography
                ref={ref}
                component="div"
                style={{
                    display: "-webkit-box",
                    WebkitLineClamp: maxLine,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    wordBreak: "break-word",
                    fontWeight: 500,
                    fontSize: 14,
                    cursor: isTruncated ? "pointer" : "default",
                }}
            >
                {children}
            </Typography>
        </Box>
    );
};

export default TruncatedTooltipText;
