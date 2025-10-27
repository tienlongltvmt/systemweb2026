import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Box } from '@material-ui/core';
import './styles.scss';

const CustomPopover = ({
    open,
    anchorEl,
    onClose,
    children,
    minWidth = 300,
    marginTop = 6,
    paperPadding = "16px",
    appendStyle = {},
    anchorOrigin = { vertical: 'bottom', horizontal: 'left' },
    transformOrigin = { vertical: 'top', horizontal: 'left' },
    id,
    onGroupWidthChange, // Callback để truyền groupWidth về parent
    ...props
}) => {
    const popoverRef = useRef(null);
    const anchorRef = useRef(anchorEl);

    useEffect(() => {
        if (anchorEl) {
            anchorRef.current = anchorEl;
        }
    }, [anchorEl]);

    useEffect(() => {
        if (open && anchorRef.current) {
            updatePosition();
        }
    }, [open, anchorEl]);

    // Cập nhật khi resize
    useEffect(() => {
        if (open) {
            const handleResize = () => {
                updatePosition();
            };

            window.addEventListener('resize', handleResize, { passive: true });
            window.addEventListener('orientationchange', handleResize, { passive: true });

            return () => {
                window.removeEventListener('resize', handleResize);
                window.removeEventListener('orientationchange', handleResize);
            };
        }
    }, [open]);

    const updatePosition = () => {
        // Chỉ cần callback để FilterTargetList biết width của group-input
        const groupInput = document.querySelector('.group-input');
        if (groupInput) {
            const groupRect = groupInput.getBoundingClientRect();
            if (onGroupWidthChange) {
                onGroupWidthChange(groupRect.width);
            }
        }
    };

    // Xử lý click outside để đóng popover
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Kiểm tra xem click có nằm trong popover hoặc anchor không
            if (popoverRef.current && !popoverRef.current.contains(event.target) && 
                anchorRef.current && !anchorRef.current.contains(event.target)) {
                
                // Kiểm tra xem click có nằm trong các MUI dropdown components không
                const isClickInMuiDropdown = event.target.closest('.MuiMenu-root') || 
                                           event.target.closest('.MuiMenu-paper') ||
                                           event.target.closest('.MuiMenu-list') ||
                                           event.target.closest('.MuiMenuItem-root') ||
                                           event.target.closest('[role="menu"]') ||
                                           event.target.closest('[role="menuitem"]') ||
                                           event.target.closest('[role="option"]') ||
                                           event.target.closest('[role="listbox"]');
                
                // Chỉ đóng popover nếu không click vào dropdown components
                if (!isClickInMuiDropdown) {
                    onClose();
                }
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('resize', updatePosition);
            window.addEventListener('scroll', updatePosition, true);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [open, onClose]);


    if (!open) return null;

    const popoverStyle = {
        position: 'absolute',
        width: '100%', // Width = 100% của parent (group-input)
        zIndex: 1300,
        ...appendStyle
    };
    


    // Thêm class CSS cho màn hình nhỏ
    const popoverClassName = `custom-popover`;

    // Tìm group-input để render popover vào đó
    const groupInput = document.querySelector('.group-input');
    const container = groupInput || document.body;

    return createPortal(
        <Box
            ref={popoverRef}
            id={id}
            className={popoverClassName}
            style={popoverStyle}
            {...props}
        >
            <Box 
                className="custom-popover-content"
                style={{ 
                    padding: paperPadding,
                    width: '100%',
                    height: '100%',
                    overflow: 'visible'
                }}
            >
                {children}
            </Box>
        </Box>,
        container
    );
};

export default CustomPopover;
