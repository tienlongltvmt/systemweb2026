import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { icons } from '@assets/index';
import useStyles from './styles';
import { Button, Box } from '@material-ui/core';

const ButtonIcon = (props) => {
    const {
        iconSvg,
        onClick,
        titleTooltip,
        type,
        iconStyles,
        buttonStyles,
        boxIconStyles = {
            width: '100%',
            display: 'inherit',
            alignItems: 'inherit',
            justifyContent: 'inherit',
        },
        total,
        isDisabled = false, // Neu can style lai
    } = props;
    const classes = useStyles();
    const [showTooltip, setShowTooltip] = useState(false);
    const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef(null);

    // Tính toán vị trí tooltip dựa trên vị trí của button
    useEffect(() => {
        if (showTooltip && buttonRef.current) {
            const updateTooltipPosition = () => {
                if (buttonRef.current) {
                    const rect = buttonRef.current.getBoundingClientRect();
                    // Lấy scale factor từ body để compensate
                    const bodyZoom = parseFloat(document.body.style.zoom || '1');
                    const bodyTransform = document.body.style.transform;
                    let scaleFactor = 1;
                    
                    if (bodyZoom !== 1) {
                        scaleFactor = bodyZoom;
                    } else if (bodyTransform && bodyTransform.includes('scale')) {
                        const match = bodyTransform.match(/scale\(([\d.]+)\)/);
                        if (match) {
                            scaleFactor = parseFloat(match[1]);
                        }
                    }
                    
                    setTooltipPosition({
                        top: (rect.bottom + 10) / scaleFactor,
                        left: rect.left / scaleFactor,
                    });
                }
            };

            updateTooltipPosition();
            
            // Cập nhật lại khi scroll hoặc resize
            window.addEventListener('scroll', updateTooltipPosition, true);
            window.addEventListener('resize', updateTooltipPosition);
            
            return () => {
                window.removeEventListener('scroll', updateTooltipPosition, true);
                window.removeEventListener('resize', updateTooltipPosition);
            };
        }
    }, [showTooltip]);

    return (
        <>
            <Box position={'relative'} display={'inline-flex'} ref={buttonRef}>
                <Button
                    disabled={isDisabled}
                    classes={{ root: classes.widthBtn }}
                    onClick={onClick}
                    onMouseEnter={() => !isDisabled && setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    onFocus={() => !isDisabled && setShowTooltip(true)}
                    onBlur={() => setShowTooltip(false)}
                    style={buttonStyles}
                >
                    <span style={
                        boxIconStyles
                    }>
                        <img style={iconStyles} src={iconSvg}/>
                    </span>
                    {total !== undefined && <span className={classes.subElm}>{total}</span>}
                </Button>
            </Box>
            {showTooltip && titleTooltip && createPortal(
                <div
                    style={{
                        position: 'fixed',
                        top: `${tooltipPosition.top}px`,
                        left: `${tooltipPosition.left}px`,
                        background: '#FFFFFF',
                        color: '#3A3F45',
                        padding: '8px 12px',
                        borderRadius: 12,
                        fontSize: 14,
                        fontWeight: 500,
                        lineHeight: 1.2,
                        zIndex: 99999,
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                        border: '1px solid rgba(0,0,0,0.06)',
                        transform: 'scale(1)',
                        zoom: 1,
                    }}
                >
                    {titleTooltip}
                </div>,
                document.body
            )}
        </>
    );
};

export default ButtonIcon;
