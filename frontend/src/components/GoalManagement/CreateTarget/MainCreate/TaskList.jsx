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
    parentRecordId, // Thêm prop để detect khi chuyển bản ghi
}) => {
    // Logic mới: KHÔNG còn cha-con, chỉ có flat list
    const [activeItem, setActiveItem] = useState(null);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const [compensatedHeight, setCompensatedHeight] = useState(0);
    
    // Ref để track đã auto-select cho parentRecordId hiện tại chưa
    const hasAutoSelectedRef = React.useRef({});
    const previousRecordIdRef = React.useRef(parentRecordId);
    const previousSelectedSubItemIdRef = React.useRef(selectedSubItemId);

    // Reset activeItem khi chuyển bản ghi (parentRecordId thay đổi)
    useEffect(() => {
        if (previousRecordIdRef.current !== parentRecordId && previousRecordIdRef.current !== undefined) {
            console.log('[TaskList] Record changed, resetting activeItem and auto-select flag');
            setActiveItem(null);
            // Clear flag để cho phép auto-select lại cho bản ghi mới
            delete hasAutoSelectedRef.current[previousRecordIdRef.current];
        }
        previousRecordIdRef.current = parentRecordId;
    }, [parentRecordId]);

    // Auto-select item đầu tiên CHỈ 1 LẦN cho mỗi parentRecordId
    useEffect(() => {
        // CHỈ auto-select khi:
        // 1. Có dataSrc
        // 2. KHÔNG có selectedSubItemId (không phải restore)
        // 3. Chưa auto-select cho parentRecordId này
        // 4. activeItem chưa được set (để tránh re-trigger)
        if (dataSrc?.length > 0 && !selectedSubItemId && !hasAutoSelectedRef.current[parentRecordId] && !activeItem) {
            const firstItem = dataSrc[0];
            console.log('[TaskList] Auto-selecting first item (once):', firstItem);
            setActiveItem(firstItem.id);
            onSubItemClick?.(firstItem.id, firstItem);
            // Đánh dấu đã auto-select cho parentRecordId này
            hasAutoSelectedRef.current[parentRecordId] = true;
        }
    }, [dataSrc, selectedSubItemId, parentRecordId, activeItem]);
    
    // Restore active item khi quay lại từ view (CHỈ khi selectedSubItemId thay đổi THỰC SỰ)
    useEffect(() => {
        // CHỈ restore khi:
        // 1. selectedSubItemId có giá trị (không null/undefined)
        // 2. selectedSubItemId THAY ĐỔI (khác với giá trị trước)
        // 3. Khác với activeItem hiện tại
        // 4. previousSelectedSubItemIdRef có giá trị (không phải lần đầu mount)
        const hasChanged = selectedSubItemId && 
                          selectedSubItemId !== previousSelectedSubItemIdRef.current &&
                          previousSelectedSubItemIdRef.current !== undefined;
        const needsUpdate = selectedSubItemId && activeItem !== selectedSubItemId;
        
        if (hasChanged && needsUpdate && dataSrc?.length > 0) {
            const item = dataSrc?.find(item => item.id === selectedSubItemId);
            if (item) {
                console.log('[TaskList] Restoring item (changed):', item);
                setActiveItem(selectedSubItemId);
                onSubItemClick?.(selectedSubItemId, item);
            }
        }
        
        // Cập nhật ref SAU KHI check
        if (selectedSubItemId !== previousSelectedSubItemIdRef.current) {
            previousSelectedSubItemIdRef.current = selectedSubItemId;
        }
    }, [selectedSubItemId, activeItem, dataSrc]);

    // Sử dụng custom hook để tính toán chiều cao linh động cho TaskList
    const dynamicTaskListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        pageTitleHeight: 50, // Giảm xuống để có thêm không gian
        filterVersionsHeight: 80, // Giảm xuống
        filterVersionsRef: filterVersionsRef, // Ref để đo chiều cao FilterVersions thực tế
        searchHeight: 50, // Giảm xuống
        tabHeight: 50, // Chiều cao của tabs (nếu có)
        footerHeight: 0, // Fallback nếu không đo được
        footerRef: footerRef, // Ref để đo chiều cao footer
        paddingBottom: 10, // Giảm padding để có nhiều không gian hơn cho list
        maxHeight: 550, // Set max để cân đối với "Mục tiêu năm" (550px)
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
                    maxHeight: '550px', // Fixed height để cân đối với "Mục tiêu năm"
                    height: '550px',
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
