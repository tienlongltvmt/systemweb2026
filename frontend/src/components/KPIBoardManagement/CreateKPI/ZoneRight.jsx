import React, { useState, useEffect } from 'react';
import { Box, Grid } from '@material-ui/core';
import InputSearchOutline from '@commons/InputSearchOutline';
import TypographySystem from '@newCommon/Typography';

import { COMPONENT_TYPE } from '@constants/options';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';

export default function ZoneRight({
    kpiList = [],
    onDropToKpiList,
    searchText = '',
    onSearchKpiList,
    componentType,
    containerStyle,
}) {
    const isViewDetail = componentType === COMPONENT_TYPE.VIEW_DETAIL;
    const [localSearchText, setLocalSearchText] = useState(searchText);

    // Đồng bộ searchText từ parent khi nó thay đổi
    useEffect(() => {
        setLocalSearchText(searchText);
    }, [searchText]);

    const handleSearch = () => {
        if (onSearchKpiList) {
            onSearchKpiList(localSearchText);
        }
    };

    const [dynamicListHeight, setDynamicListHeight] = useState(520);

    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const headerAreaEl = document.querySelector('.header-area');
            const headerAreaHeight = headerAreaEl 
                ? headerAreaEl.getBoundingClientRect().height
                : 0;

            const wrapBottomEl = document.querySelector('.wrap-bottom');
            const wrapBottomHeight = wrapBottomEl
                ? wrapBottomEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + headerAreaHeight + wrapBottomHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 220;
            console.log(calculatedMaxHeight, 'calculatedMaxHeight');
            setDynamicListHeight(calculatedMaxHeight < 300 ? 480 : calculatedMaxHeight);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const headerAreaEl = document.querySelector('.header-area');
        const wrapBottomEl = document.querySelector('.wrap-bottom');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (headerAreaEl) resizeObserver.observe(headerAreaEl);
        if (wrapBottomEl) resizeObserver.observe(wrapBottomEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <Box className='zone-right rounded' style={containerStyle}>
            <Box style={{ marginBottom: 12 }}>
                <InputSearchOutline
                    value={localSearchText}
                    setValue={setLocalSearchText}
                    handleSearch={handleSearch}
                    placeholder='Chỉ tiêu'
                />
            </Box>

            <Box>
                {!isViewDetail && (
                    <TypographySystem
                        variant='label'
                        tag='p'
                        style={{ fontSize: 12, fontStyle: 'italic' }}
                    >
                        *Kéo thả chỉ tiêu vào mục tiêu
                    </TypographySystem>
                )}

                <Box>
                    {/* Header */}
                    <Box className='grid-head'>
                        <Box display={'flex'} alignItems={'center'} style={{ gap: '8px' }}>
                            <svg
                                width='19'
                                height='19'
                                viewBox='0 0 19 19'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                            >
                                <path
                                    d='M13.3 6.96693L5.69995 6.96693M5.69995 6.96693L8.31245 4.43359M5.69995 6.96693L8.31245 9.50026'
                                    stroke='#7C8694'
                                    stroke-linecap='round'
                                    stroke-linejoin='round'
                                />
                                <path
                                    d='M5.70005 12.0333L13.3 12.0333M13.3 12.0333L10.6875 9.5M13.3 12.0333L10.6875 14.5667'
                                    stroke='#7C8694'
                                    stroke-linecap='round'
                                    stroke-linejoin='round'
                                />
                            </svg>
                            <TypographySystem variant='contentMedium' tag='p'>
                                Tên chỉ tiêu
                            </TypographySystem>
                        </Box>
                    </Box>

                    {/* Nội dung */}
                    <Box
                        className='list-kpi'
                        onDragOver={!isViewDetail ? (e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                        } : undefined}
                        style={{ maxHeight: `${dynamicListHeight}px` }}
                    >
                        {kpiList.map((section) => {
                            const category = section.category_id || {};
                            const categoryId = category.id;
                            const categoryName = category.name;
                            const kpiItems = category.kpi_list || [];
                            
                            return (
                            <Box
                                key={categoryId}
                                className='group-kpi'
                                onDragOver={!isViewDetail ? (e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    e.dataTransfer.dropEffect = 'move';
                                } : undefined}
                                onDrop={!isViewDetail ? (e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onDropToKpiList && onDropToKpiList(e, categoryId);
                                } : undefined}
                            >
                                <TypographySystem
                                    variant='h3'
                                    tag='h3'
                                    className='group-name'
                                    title={categoryName}
                                    style={{
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        display: 'block',
                                        maxWidth: '100%',
                                        marginBottom: '12px',
                                    }}
                                >
                                    {categoryName}
                                </TypographySystem>

                                {kpiItems.length === 0 ? (
                                    <Box
                                        style={{
                                            padding: '20px',
                                            textAlign: 'center',
                                            color: '#999',
                                            fontStyle: 'italic',
                                            border: '2px dashed #e3e3e3',
                                            borderRadius: '4px',
                                        }}
                                        onDragOver={!isViewDetail ? (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            e.dataTransfer.dropEffect = 'move';
                                        } : undefined}
                                        onDrop={!isViewDetail ? (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onDropToKpiList && onDropToKpiList(e, categoryId);
                                        } : undefined}
                                    >
                                        Thả chỉ tiêu vào đây để trả về danh mục này
                                    </Box>
                                ) : (
                                    kpiItems.map((item) => (
                                        <Box
                                            container
                                            key={item.id}
                                            className='kpi-item'
                                            draggable={!isViewDetail}
                                            onDragStart={!isViewDetail ? (e) => {
                                                e.dataTransfer.effectAllowed = 'move';
                                                e.dataTransfer.setData(
                                                    'application/json',
                                                    JSON.stringify({
                                                        source: 'kpi-list',
                                                        kpi: item,
                                                        groupId: categoryId,
                                                    })
                                                );
                                                e.currentTarget.style.opacity = '0.5';
                                            } : undefined}
                                            onDragEnd={!isViewDetail ? (e) => {
                                                e.currentTarget.style.opacity = '1';
                                            } : undefined}
                                            onTouchStart={!isViewDetail ? (e) => {
                                                e.preventDefault();
                                                const dragData = JSON.stringify({
                                                    source: 'kpi-list',
                                                    kpi: item,
                                                    groupId: categoryId,
                                                });
                                                e.target.setAttribute('data-drag', dragData);
                                                e.target.style.opacity = '0.5';
                                            } : undefined}
                                            onTouchMove={!isViewDetail ? (e) => {
                                                e.preventDefault();
                                            } : undefined}
                                            onTouchEnd={!isViewDetail ? (e) => {
                                                e.preventDefault();
                                                e.target.style.opacity = '1';
                                            } : undefined}
                                            onDragOver={!isViewDetail ? (e) => {
                                                e.preventDefault();
                                                e.dataTransfer.dropEffect = 'move';
                                            } : undefined}
                                            onDrop={!isViewDetail ? (e) => {
                                                e.preventDefault();
                                                onDropToKpiList && onDropToKpiList(e);
                                            } : undefined}
                                        >
                                            <Box display={'flex'} style={{ gap: '12px' }}>
                                                <svg
                                                    width='15'
                                                    height='22'
                                                    viewBox='0 0 15 22'
                                                    fill='none'
                                                    xmlns='http://www.w3.org/2000/svg'
                                                    style={{ cursor: 'move', flexShrink: 0 }}
                                                >
                                                    <path
                                                        d='M4.8383 0.521484H4.79762C4.21904 0.521484 3.75 0.990519 3.75 1.5691C3.75 2.14769 4.21904 2.61672 4.79762 2.61672H4.8383C5.41689 2.61672 5.88592 2.14769 5.88592 1.5691C5.88592 0.990519 5.41689 0.521484 4.8383 0.521484Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M10.1777 0.521484H10.137C9.55839 0.521484 9.08936 0.990519 9.08936 1.5691C9.08936 2.14769 9.55839 2.61672 10.137 2.61672H10.1777C10.7562 2.61672 11.2253 2.14769 11.2253 1.5691C11.2253 0.990519 10.7562 0.521484 10.1777 0.521484Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M4.8383 6.80664H4.79762C4.21904 6.80664 3.75 7.27568 3.75 7.85426C3.75 8.43284 4.21904 8.90188 4.79762 8.90188H4.8383C5.41689 8.90188 5.88592 8.43284 5.88592 7.85426C5.88592 7.27568 5.41689 6.80664 4.8383 6.80664Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M10.1777 6.80664H10.137C9.55839 6.80664 9.08936 7.27568 9.08936 7.85426C9.08936 8.43284 9.55839 8.90188 10.137 8.90188H10.1777C10.7562 8.90188 11.2253 8.43284 11.2253 7.85426C11.2253 7.27568 10.7562 6.80664 10.1777 6.80664Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M4.8383 13.0908H4.79762C4.21904 13.0908 3.75 13.5599 3.75 14.1384C3.75 14.717 4.21904 15.1861 4.79762 15.1861H4.8383C5.41689 15.1861 5.88592 14.717 5.88592 14.1384C5.88592 13.5599 5.41689 13.0908 4.8383 13.0908Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M10.1777 13.0908H10.137C9.55839 13.0908 9.08936 13.5599 9.08936 14.1384C9.08936 14.717 9.55839 15.1861 10.137 15.1861H10.1777C10.7562 15.1861 11.2253 14.717 11.2253 14.1384C11.2253 13.5599 10.7562 13.0908 10.1777 13.0908Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M4.8383 19.376H4.79762C4.21904 19.376 3.75 19.845 3.75 20.4236C3.75 21.0022 4.21904 21.4712 4.79762 21.4712H4.8383C5.41689 21.4712 5.88592 21.0022 5.88592 20.4236C5.88592 19.845 5.41689 19.376 4.8383 19.376Z'
                                                        fill='#87909C'
                                                    />
                                                    <path
                                                        d='M10.1777 19.376H10.137C9.55839 19.376 9.08936 19.845 9.08936 20.4236C9.08936 21.0022 9.55839 21.4712 10.137 21.4712H10.1777C10.7562 21.4712 11.2253 21.0022 11.2253 20.4236C11.2253 19.845 10.7562 19.376 10.1777 19.376Z'
                                                        fill='#87909C'
                                                    />
                                                </svg>
                                                <TypographySystem
                                                    variant='contentMedium'
                                                    tag='p'
                                                    title={item.name}
                                                    style={{
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        display: 'block',
                                                        maxWidth: '100%',
                                                        color: '#005faf',
                                                    }}
                                                >
                                                    {item.name}
                                                </TypographySystem>
                                            </Box>
                                        </Box>
                                    ))
                                )}
                            </Box>
                            );
                        })}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
