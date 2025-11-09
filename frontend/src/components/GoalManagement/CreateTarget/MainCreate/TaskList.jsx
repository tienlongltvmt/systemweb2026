import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import './index.scss';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useSelector } from 'react-redux';

const TaskList = ({
    onSubItemClick,
    dataSrc,
    footerRef,
    filterVersionsRef,
    componentType = COMPONENT_TYPE.CREATE,
    selectedSubItemId = '',
    dataTargetSubmenu,
}) => {
    // Logic mới: KHÔNG còn cha-con, chỉ có flat list
    const [activeItem, setActiveItem] = useState(null);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const [compensatedHeight, setCompensatedHeight] = useState(0);

    // Auto-select item đầu tiên cho tất cả các mode
    useEffect(() => {
        // CHỈ auto-select khi KHÔNG có restoration data
        if (dataSrc?.length > 0 && !selectedSubItemId) {
            const firstItem = dataSrc[0];
            if (firstItem) {
                console.log('[TaskList] Auto-selecting first item:', firstItem);
                setActiveItem(firstItem.id);
                onSubItemClick?.(firstItem.id, firstItem);
            }
        }
    }, [componentType, dataSrc]);
    
    // Restore active item khi quay lại từ view
    useEffect(() => {
        if (selectedSubItemId && dataSrc?.length > 0) {
            const item = dataSrc?.find(item => item.id === selectedSubItemId);
            if (item) {
                console.log('[TaskList] Restoring item:', item);
                setActiveItem(selectedSubItemId);
                onSubItemClick?.(selectedSubItemId, item);
            }
        }
    }, [selectedSubItemId]);

    // Sử dụng custom hook để tính toán chiều cao linh động cho TaskList
    const dynamicTaskListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        pageTitleHeight: 60, // Chiều cao của page-title
        filterVersionsHeight: 90, // Fallback height nếu không đo được
        filterVersionsRef: filterVersionsRef, // Ref để đo chiều cao FilterVersions thực tế
        searchHeight: 60, // Chiều cao của search bar
        tabHeight: 50, // Chiều cao của tabs (nếu có)
        footerHeight: 0, // Fallback nếu không đo được
        footerRef: footerRef, // Ref để đo chiều cao footer
        paddingBottom: 30, // Padding bottom để tránh bị che khuất
    });

    useEffect(() => {
        setCompensatedHeight(dynamicTaskListHeight);
    }, [dynamicTaskListHeight]);

    const handleItemClick = (itemId, itemData) => {
        console.log('[TaskList] Item clicked:', { itemId, itemData });
        setActiveItem(itemId);
        onSubItemClick?.(itemId, itemData);
    };

    return (
        <Box
            style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
            }}
        >
            <Box
                className='task-list-container'
                style={{
                    maxHeight: `${compensatedHeight}px`,
                    height: `${compensatedHeight}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0, // Cho phép flex item shrink
                    overflowY: 'auto',
                }}
            >
                {dataSrc?.length > 0 &&
                    dataSrc.map((item) => (
                        <Box 
                            key={item.id}
                            className={`category-item ${activeItem === item.id ? 'active' : ''}`} 
                            onClick={() => handleItemClick(item.id, item)}
                        >
                            <Typography className='category-title'>
                                {item.code && `[${item.code}] `}{item.name}
                            </Typography>
                        </Box>
                    ))}
            </Box>
        </Box>
    );
};

export default TaskList;
