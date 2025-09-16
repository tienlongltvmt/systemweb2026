import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ReactDOM from 'react-dom';

export default function NewAdditionList(props) {
    const { onEditTarget, onDeleteTarget, onApplicableMonth, shouldTruncateText, listTarget = [], onTargetClick } = props;
    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef(null);
    const triggerRefs = useRef({});

    // Hàm truncate text với tối đa 50 ký tự
    const truncateText = (text, maxLength = 32) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    const handApplicableMonth = (itemId) => {
        onApplicableMonth?.(itemId);
    }

    const handleTargetClick = (target) => {
        console.log('Target clicked:', target);
        // Thêm thông tin để phân biệt target mới/cũ
        const targetWithInfo = {
            ...target,
            isExistingTarget: true // Đánh dấu đây là target đã tồn tại
        };
        onTargetClick?.(targetWithInfo);
    }

    const toggleActions = (itemId) => {
        if (openDropdown === itemId) {
            setOpenDropdown(null);
        } else {
            const triggerElement = triggerRefs.current[itemId];
            if (triggerElement) {
                const rect = triggerElement.getBoundingClientRect();
                setDropdownPosition({
                    top: rect.bottom + window.scrollY,
                    left: rect.right - 160 + window.scrollX // 160px là minWidth của dropdown
                });
            }
            setOpenDropdown(itemId);
        }
    }

    const handleEditTarget = (itemId) => {
        onEditTarget?.(itemId);
        setOpenDropdown(null);
    }

    const handleDeleteTarget = (itemId) => {
        onDeleteTarget?.(itemId);
        setOpenDropdown(null);
    }

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpenDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Component DropdownPortal để render dropdown ra ngoài DOM tree
    const DropdownPortal = ({ isOpen, position, children }) => {
        if (!isOpen) return null;

        return ReactDOM.createPortal(
            <Box
                ref={dropdownRef}
                style={{
                    position: 'absolute',
                    top: position.top,
                    left: position.left,
                    zIndex: 1000,
                }}
            >
                {children}
            </Box>,
            document.body
        );
    };

    return (
        <>
            {listTarget?.length > 0 && (
                <Box className='list-target'>
                    <Typography
                        component='h2'
                        style={{
                            fontWeight: 500,
                            color: '#151515',
                            marginBottom: '11px',
                        }}
                    >
                        Danh sách
                    </Typography>

                    <Box style={{
                        maxHeight: '350px',
                        overflowY: 'auto',
                    }}>
                        {listTarget.map((item) => (
                            <Box
                                key={item.id}
                                className={`target-item`}
                                onClick={() => handleTargetClick(item)}
                                style={{ cursor: 'pointer' }}
                            >   
                                <Typography style={{
                                    color: '#000'
                                }}>
                                    {shouldTruncateText ? truncateText(item.title) : item.title}
                                </Typography>

                                {/* Nẩn nếu là bản nháp */}
                                <Box className='g-action' onClick={(e) => e.stopPropagation()}>
                                    {/* todo btn này chỉ hiện nếu là target mới tạo */}
                                    <ButtonIconText
                                        onClick={() => handApplicableMonth(item.id)}
                                        style={{
                                            alignTtems: 'center',
                                            width: 'unset',
                                            height: 'unset',
                                            padding: '5px 14px',
                                            background: 'transparent',
                                            borderRadius: '50px',
                                            border: '1px solid #005FAF'
                                        }}
                                        styleTitle={{
                                            color: '#005FAF',
                                            fontSize: '12px',
                                            fontWeight: '500',
                                        }}
                                        title='Áp dụng tháng'
                                        className='btn-applicable-month'
                                    />
                                    <img
                                        ref={(el) => triggerRefs.current[item.id] = el}
                                        onClick={() => toggleActions(item.id)}
                                        src={icons?.iconMenuDots} alt="#"
                                        style={{cursor: 'pointer'}}
                                    />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}

            {/* Dropdown Portal - render ra ngoài DOM tree */}
            <DropdownPortal 
                isOpen={!!openDropdown} 
                position={dropdownPosition}
            >
                {openDropdown && (
                    <Box
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            backgroundColor: '#fff',
                            borderRadius: '8px',
                            boxShadow: '0px 12px 40px 0px #0000001A',
                            padding: '16px',
                            minWidth: '160px',
                        }}
                    >
                        <ButtonIconText
                            onClick={() => handleEditTarget(openDropdown)}
                            iconSvg={icons?.pen2}
                            style={{
                                width: 'unset',
                                height: 'unset',
                                padding: '0',
                                background: 'transparent'
                            }}
                            styleTitle={{
                                color: '#151515',
                                fontSize: '12px',
                                fontWeight: '400',
                            }}
                            title='Sửa mục tiêu'
                            className='btn-in-dropdown'
                        />

                        <ButtonIconText
                            onClick={() => handleDeleteTarget(openDropdown)}
                            iconSvg={icons?.trashBinMini}
                            style={{
                                width: 'unset',
                                height: 'unset',
                                padding: '0',
                                background: 'transparent'
                            }}
                            styleTitle={{
                                color: '#151515',
                                fontSize: '12px',
                                fontWeight: '400',
                            }}
                            title='Xoá'
                            className='btn-in-dropdown'
                        />
                    </Box>
                )}
            </DropdownPortal>
        </>
    );
}
