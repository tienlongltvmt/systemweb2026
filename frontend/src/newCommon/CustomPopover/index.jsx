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
    // NEW
    trapOutside = true,           // chặn tương tác bên ngoài
    closeOnOutsideClick = true,  // nếu muốn click ngoài để đóng, set = true
    lockScroll = true,            // khóa scroll khi mở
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

    // Đóng khi click outside
    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (event) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target) &&
                anchorRef.current && !anchorRef.current.contains(event.target)) {

                const isClickInMuiDropdown = event.target.closest('.MuiMenu-root') ||
                                             event.target.closest('.MuiMenu-paper') ||
                                             event.target.closest('.MuiMenu-list') ||
                                             event.target.closest('.MuiMenuItem-root') ||
                                             event.target.closest('[role="menu"]') ||
                                             event.target.closest('[role="menuitem"]') ||
                                             event.target.closest('[role="option"]') ||
                                             event.target.closest('[role="listbox"]');

                if (!isClickInMuiDropdown && closeOnOutsideClick) {
                    onClose();
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [open, onClose, closeOnOutsideClick]);

    // Khóa scroll khi mở
    useEffect(() => {
        if (!lockScroll || !open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    }, [open, lockScroll]);

    if (!open) return null;

    const popoverStyle = {
        position: 'absolute',
        width: '100%', // Width = 100% của parent (group-input)
        zIndex: 1300,
        ...appendStyle
    };

    // Tìm group-input để render popover vào đó
    const groupInput = document.querySelector('.group-input');
    const container = groupInput || document.body;

    // Overlay trong suốt để chặn tương tác bên ngoài (render lên body)
    const blocker = (trapOutside && open)
        ? createPortal(
            <div
                aria-hidden
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: '#0000002b',
                    zIndex: 1299 // dưới popover
                }}
                // Nếu không đóng khi click ngoài, chặn sự kiện lại
                onMouseDown={closeOnOutsideClick ? undefined : (e) => e.stopPropagation()}
                onClick={closeOnOutsideClick ? onClose : (e) => e.stopPropagation()}
            />,
            document.body
          )
        : null;

    return (
        <>
            {blocker}
            {createPortal(
                <Box
                    ref={popoverRef}
                    id={id}
                    className={`custom-popover`}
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
            )}
        </>
    );
};

export default CustomPopover;