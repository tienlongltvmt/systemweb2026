import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';

export default function NewAdditionList(props) {
    const { onEditTarget, onDeleteTarget, onApplicableMonth, shouldTruncateText } = props;
    const [openDropdown, setOpenDropdown] = useState(null);
    const dropdownRef = useRef(null);

    // Hàm truncate text với tối đa 50 ký tự
    const truncateText = (text, maxLength = 32) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };
    
    const listTarget = [
        {
            id: '01',
            title: 'MT991 - Đảm bảo vận hành hệ thống CNNT',
        },

        {
            id: '02',
            title: 'MT992 - Golive hệ sinh thái SUPPER APP EWH',
        },
    ];

    const handApplicableMonth = (itemId) => {
        onApplicableMonth?.(itemId);
    }

    const toggleActions = (itemId) => {
        setOpenDropdown(openDropdown === itemId ? null : itemId);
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
                            >   
                                <Typography style={{
                                    color: '#000'
                                }}>
                                    {shouldTruncateText ? truncateText(item.title) : item.title}
                                </Typography>

                                <Box className='g-action' style={{ position: 'relative' }} ref={dropdownRef}>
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
                                        onClick={() => toggleActions(item.id)}
                                        src={icons?.iconMenuDots} alt="#"
                                        style={{cursor: 'pointer'}}
                                    />
                                    
                                    {/* Dropdown Menu */}
                                    {openDropdown === item.id && (
                                        <Box
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '16px',
                                                position: 'absolute',
                                                top: '100%',
                                                right: 0,
                                                backgroundColor: '#fff',
                                                borderRadius: '8px',
                                                boxShadow: '0px 12px 40px 0px #0000001A',
                                                padding: '16px',
                                                minWidth: '160px',
                                                zIndex: 1000,
                                            }}
                                        >
                                            <ButtonIconText
                                                onClick={() => handleEditTarget(item.id)}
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
                                                className='btn-dropdown'
                                            />

                                            <ButtonIconText
                                                onClick={() => handleDeleteTarget(item.id)}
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
                                                className='btn-dropdown'
                                            />
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}
        </>
    );
}
