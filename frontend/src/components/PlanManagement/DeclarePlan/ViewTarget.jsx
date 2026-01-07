import React, { useState, useEffect , useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import ReactDOM from 'react-dom';

import { icons } from '@assets/index';
// import BoxStatusWork from '@helpers/BoxStatusWork';
import ButtonIconText from '@commons/Button/ButtomIconText';
import { convertDateStringToLocal } from '@constants/shared';

export default function ViewTarget(props) {
    const { dataDetail, isReadOnly } = props;

    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef(null);
    const onAddWork = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const top = rect.bottom + window.scrollY + 8;
        const left = rect.left + window.scrollX;

        setDropdownPosition({ top, left });
        setOpenDropdown((prev) => !prev);
    };


    // focus ra ngoài ẩn DropdownPortal
    useEffect(() => {
        if (!openDropdown) return;

        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpenDropdown(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpenDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [openDropdown]);

    const DropdownPortal = ({ isOpen, position, children }) => {
        if (!isOpen) return null;
        if (typeof document === 'undefined' || !document.body) return null;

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
            <Box className='view-target'>
                <Typography
                    style={{
                        fontSize: '12px',
                        color: '#677383',
                        fontWeight: '500',
                        marginBottom: '12px',
                    }}
                >
                    Mục tiêu
                </Typography>

                <Box className='view-header' mb={3}>
                    <Typography
                        component={'h2'}
                        style={{
                            fontSize: '24px',
                            fontWeight: '600',
                            color: '#000',
                            marginBottom: 8,
                        }}
                    >
                        {dataDetail?.name}
                    </Typography>

                    <Box className='vh-flex'>
                        <Box style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <Typography
                                component={'p'}
                                style={{
                                    color: '#005FAF',
                                    fontWeight: '600',
                                }}
                            >
                                {dataDetail?.code}
                            </Typography>
                            {/* {dataDetail?.state ? <BoxStatusWork status={dataDetail?.state} /> : ''} */}
                        </Box>
                        
                        {!isReadOnly && 
                            <ButtonIconText
                                iconSvg={icons.iconPlusBlue}
                                style={{
                                    alignTtems: 'center',
                                    width: '146px',
                                    height: 'unset',
                                    padding: '7px 12px',
                                    background: 'transparent',
                                    borderRadius: '50px',
                                    border: '1px solid #005FAF',
                                }}
                                styleTitle={{
                                    color: '#005FAF',
                                    fontSize: '12px',
                                    fontWeight: '500',
                                    marginLeft: '8px',
                                }}
                                iconStyle={{
                                    with: 18,
                                    height: 18,
                                }}
                                title='Thêm công việc'
                                className='btn-add-work'
                                onClick={(e) => onAddWork(e)}
                            />
                        }
                        
                    </Box>
                </Box>

                <Box className='wrap-view-info'>
                    <Box className='view-info'>
                        <Typography component={'h3'} className='title-info'>
                            Thông tin chung
                        </Typography>

                        <Box className='view-info-elm'>
                            <Box className='info-elm'>
                                <Typography className='text-key'>Đơn vị</Typography>
                                <Typography className='text-value'>
                                    {dataDetail?.department_id?.name}
                                </Typography>
                            </Box>

                            <Box className='info-elm'>
                                <Typography className='text-key'>Nhóm chức năng</Typography>
                                <Typography className='text-value'>
                                    {dataDetail?.service_id?.name}
                                </Typography>
                            </Box>
                        </Box>

                        <Box className='view-info-elm'>
                            <Box className='info-elm'>
                                <Typography className='text-key'>Chức năng nhiệm vụ</Typography>
                                <Typography className='text-value'>
                                    {dataDetail?.type_id?.name}
                                </Typography>
                            </Box>

                            <Box className='info-elm'>
                                <Typography className='text-key'>Ngày tạo</Typography>
                                <Typography className='text-value'>
                                    {dataDetail?.create_date
                                        ? convertDateStringToLocal(dataDetail?.create_date)
                                        : ''}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>

                <Box className='view-tasks'>
                    <Typography
                        component={'h2'}
                        style={{
                            fontSize: '16px',
                            fontWeight: '500',
                            color: '#151515',
                            marginBottom: 8,
                        }}
                    >
                        Danh sách công việc
                    </Typography>

                    <Box className='task-list' style={{ maxHeight: 180, overflowY: 'auto' }}>
                        {dataDetail?.requests?.map((request) => (
                            <Box
                                className='task-item'
                                display={'flex'}
                                alignItems={'baseline'}
                                style={{ gap: 16, padding: '8px 8px 8px 0' }}
                                key={request.id}
                            >
                                <Box display={'flex'} alignItems={'start'} style={{ gap: 8 }}>
                                    <Box
                                        style={{
                                            width: '24px',
                                            height: '24px',
                                            background: '#F2F6FA',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <svg
                                            width='18'
                                            height='18'
                                            viewBox='0 0 18 18'
                                            fill='none'
                                            xmlns='http://www.w3.org/2000/svg'
                                        >
                                            <path
                                                d='M3.85742 9C3.85742 11.155 3.85742 13.3753 4.61058 14.0448C5.36373 14.7143 6.57591 14.7143 9.00028 14.7143C11.4246 14.7143 12.6368 14.7143 13.39 14.0448C14.1431 13.3753 14.1431 11.155 14.1431 9'
                                                stroke='#005FAF'
                                            />
                                            <path
                                                d='M10.5201 10.2582L13.9528 9.22841C14.2931 9.12633 14.4633 9.07528 14.5712 8.95294C14.5923 8.92911 14.6113 8.90357 14.6281 8.87657C14.7142 8.73801 14.7142 8.56037 14.7142 8.2051C14.7142 6.80501 14.7142 6.10497 14.3297 5.63234C14.2557 5.5415 14.1727 5.45847 14.0819 5.38456C13.6092 5 12.9092 5 11.5091 5H6.49075C5.09066 5 4.39061 5 3.91798 5.38456C3.82714 5.45847 3.74412 5.5415 3.67021 5.63234C3.28564 6.10497 3.28564 6.80501 3.28564 8.2051C3.28564 8.56037 3.28564 8.73801 3.3718 8.87657C3.38859 8.90357 3.40759 8.92911 3.42862 8.95294C3.53659 9.07528 3.70673 9.12633 4.04702 9.22841L7.47975 10.2582'
                                                stroke='#005FAF'
                                            />
                                            <path
                                                d='M5.85742 4.99993C6.32796 4.98801 6.80556 4.68845 6.96567 4.24583C6.9706 4.23221 6.97565 4.21707 6.98575 4.18677L7.00041 4.14279C7.02451 4.07047 7.03657 4.0343 7.04947 4.00222C7.21415 3.59257 7.60006 3.31442 8.04076 3.28773C8.07527 3.28564 8.11339 3.28564 8.18963 3.28564H9.81119C9.88743 3.28564 9.92554 3.28564 9.96006 3.28773C10.4008 3.31442 10.7867 3.59257 10.9513 4.00222C10.9642 4.0343 10.9763 4.07046 11.0004 4.14279L11.0151 4.18677C11.0251 4.21689 11.0302 4.23225 11.0351 4.24583C11.1953 4.68845 11.6726 4.98801 12.1431 4.99993'
                                                stroke='#005FAF'
                                            />
                                            <path
                                                d='M10.1432 9.28564H7.85749C7.6997 9.28564 7.57178 9.41356 7.57178 9.57136V10.8065C7.57178 10.9233 7.64291 11.0284 7.75138 11.0718L8.15146 11.2318C8.6964 11.4498 9.3043 11.4498 9.84924 11.2318L10.2493 11.0718C10.3578 11.0284 10.4289 10.9233 10.4289 10.8065V9.57136C10.4289 9.41356 10.301 9.28564 10.1432 9.28564Z'
                                                stroke='#005FAF'
                                                stroke-linecap='round'
                                            />
                                        </svg>
                                    </Box>
                                    <Typography
                                        style={{
                                            fontWeight: '500',
                                            color: '#005FAF',
                                        }}
                                    >
                                        {request?.code}
                                    </Typography>
                                </Box>

                                <Box
                                    style={{
                                        flexShrink: 0,
                                        width: '4px',
                                        height: '4px',
                                        background: '#677383',
                                        borderRadius: '50%',
                                        transform: 'translateY(-7px)',
                                    }}
                                ></Box>

                                <Typography
                                    style={{
                                        color: '#677383',
                                        alignSelf: 'start',
                                    }}
                                >
                                    {request?.name}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>

            {/* Dropdown Portal - render ra ngoài DOM tree */}
            <DropdownPortal isOpen={!!openDropdown} position={dropdownPosition}>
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
                        {/* <ButtonIconText
                            onClick={() => handleEditTarget(openDropdown)}
                            iconSvg={icons?.folderWithFiles}
                            style={{
                                width: 'unset',
                                height: 'unset',
                                padding: '0',
                                background: 'transparent',
                            }}
                            styleTitle={{
                                color: '#151515',
                                fontSize: '12px',
                                fontWeight: '400',
                            }}
                            title='Tờ trình'
                            className='btn-in-dropdown'
                        /> */}

                        <ButtonIconText
                            onClick={() => handleDeleteTarget(openDropdown)}
                            iconSvg={icons?.checklist}
                            style={{
                                width: 'unset',
                                height: 'unset',
                                padding: '0',
                                background: 'transparent',
                            }}
                            styleTitle={{
                                color: '#151515',
                                fontSize: '12px',
                                fontWeight: '400',
                            }}
                            title='Giao việc'
                            className='btn-in-dropdown'
                        />

                        <ButtonIconText
                            onClick={() => handleDeleteTarget(openDropdown)}
                            iconSvg={icons?.settings}
                            style={{
                                width: 'unset',
                                height: 'unset',
                                padding: '0',
                                background: 'transparent',
                            }}
                            styleTitle={{
                                color: '#151515',
                                fontSize: '12px',
                                fontWeight: '400',
                            }}
                            title='Dịch vụ nội bộ'
                            className='btn-in-dropdown'
                        />
                    </Box>
                )}
            </DropdownPortal>
        </>
    );
}
