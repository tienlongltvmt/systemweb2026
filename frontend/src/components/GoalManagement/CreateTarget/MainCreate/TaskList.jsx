import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import './index.scss';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useSelector } from 'react-redux';

const TaskList = ({
    onSubItemClick,
    dataSrc = [],
    componentType = COMPONENT_TYPE.CREATE,
    selectedSubItemId = '',
    dataTargetSubmenu,
    parentRecordId,
    objectiveData,
}) => {
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [activeSubItem, setActiveSubItem] = useState(null); // Chức năng nhiệm vụ CON đang active
    const [activeParentItem, setActiveParentItem] = useState(null); // Chức năng nhiệm vụ CHA đang active
    const detailData = useSelector((state) => state?.targetList?.detailData);
    
    // Safety check
    if (!Array.isArray(dataSrc)) {
        console.error('[TaskList] dataSrc is not an array:', dataSrc);
        return null;
    }
    
    // Tính số lượng mục tiêu năm cho mỗi task
    const calculateObjectiveCount = (taskId) => {
        if (!objectiveData?.objective_years) return 0;
        return objectiveData.objective_years.filter(year => year.type_id === taskId).length;
    };
    
    // Tính tổng số lượng cho CHA (sum các CON)
    const calculateParentCount = (parentTask) => {
        if (!parentTask.type_data || parentTask.type_data.length === 0) {
            // Không có con, đếm chính nó
            return calculateObjectiveCount(parentTask.id);
        }
        // Có con, tổng các con
        return parentTask.type_data.reduce((sum, child) => {
            return sum + calculateObjectiveCount(child.id);
        }, 0);
    };
    
    // Ref để track đã auto-select cho parentRecordId hiện tại chưa
    const hasAutoSelectedRef = useRef({});
    const previousRecordIdRef = useRef(parentRecordId);

    // Reset activeItem khi chuyển bản ghi (parentRecordId thay đổi)
    useEffect(() => {
        if (previousRecordIdRef.current !== parentRecordId && previousRecordIdRef.current !== undefined) {
            console.log('[TaskList] Record changed, resetting activeItem and auto-select flag');
            setActiveSubItem(null);
            setActiveParentItem(null);
            // KHÔNG reset expandedCategories để giữ trạng thái mở/đóng khi chuyển record
            // setExpandedCategories([]);
            // Clear flag để cho phép auto-select lại cho bản ghi mới
            delete hasAutoSelectedRef.current[previousRecordIdRef.current];
        }
        previousRecordIdRef.current = parentRecordId;
    }, [parentRecordId]);

    // Auto-select CHA đầu tiên + CON đầu tiên CHỈ 1 LẦN cho mỗi parentRecordId
    useEffect(() => {
        // CHỈ auto-select khi:
        // 1. Có dataSrc
        // 2. KHÔNG có selectedSubItemId (không phải restore)
        // 3. Chưa auto-select cho parentRecordId này
        // 4. activeSubItem chưa được set
        if (dataSrc?.length > 0 && !selectedSubItemId && !hasAutoSelectedRef.current[parentRecordId] && !activeSubItem) {
            const firstCategory = dataSrc[0];
            
            // Mở rộng category đầu tiên (ADD vào mảng, không replace)
            setExpandedCategories(prev => 
                prev.includes(firstCategory.id) ? prev : [...prev, firstCategory.id]
            );
            
            // Lấy subItem đầu tiên từ type_data
            const firstSubItem = firstCategory.type_data?.[0];
            if (firstSubItem) {
                console.log('[TaskList] Auto-selecting first parent + child:', firstCategory.id, firstSubItem.id);
                setActiveParentItem(firstCategory.id);
                setActiveSubItem(firstSubItem.id);
                onSubItemClick?.(firstSubItem.id, firstSubItem);
                
                // Đánh dấu đã auto-select
                hasAutoSelectedRef.current[parentRecordId] = true;
            }
        }
    }, [dataSrc, parentRecordId, selectedSubItemId, activeSubItem]);

    // Restore selection khi có selectedSubItemId (back từ màn view)
    useEffect(() => {
        if (selectedSubItemId && dataSrc?.length > 0) {
            // Tìm subItem trong dataSrc
            let foundParent = null;
            let foundSubItem = null;
            
            for (const category of dataSrc) {
                const subItem = category.type_data?.find(item => item.id === selectedSubItemId);
                if (subItem) {
                    foundParent = category;
                    foundSubItem = subItem;
                    break;
                }
            }
            
            if (foundParent && foundSubItem) {
                console.log('[TaskList] Restoring selection:', foundParent.id, foundSubItem.id);
                // Mở rộng category (ADD vào mảng, không replace)
                setExpandedCategories(prev => 
                    prev.includes(foundParent.id) ? prev : [...prev, foundParent.id]
                );
                setActiveParentItem(foundParent.id);
                setActiveSubItem(foundSubItem.id);
                onSubItemClick?.(foundSubItem.id, foundSubItem);
            }
        }
    }, [selectedSubItemId, dataSrc]);

    const toggleCategory = (categoryId) => {
        const isCurrentlyExpanded = expandedCategories.includes(categoryId);
        
        // Toggle expand/collapse
        setExpandedCategories((prev) =>
            prev.includes(categoryId)
                ? prev.filter((id) => id !== categoryId) // Đóng
                : [...prev, categoryId] // Mở
        );

        const parentItem = dataSrc.find(item => item.id === categoryId);
        
        // Nếu category không có children, set active parent
        if (parentItem && (!parentItem.type_data || parentItem.type_data.length === 0)) {
            setActiveParentItem(categoryId);
            setActiveSubItem(null);
            onSubItemClick?.(categoryId, parentItem);
        } else if (parentItem && !isCurrentlyExpanded) {
            // Đang đóng → Mở: Auto-select CON đầu tiên
            const firstSubItem = parentItem.type_data?.[0];
            if (firstSubItem) {
                console.log('[TaskList] Category opened, auto-selecting first child:', firstSubItem.id);
                setActiveParentItem(categoryId);
                setActiveSubItem(firstSubItem.id);
                onSubItemClick?.(firstSubItem.id, firstSubItem);
            }
        }
        // Đang mở → Đóng: Không làm gì (giữ nguyên selection, không select CHA khác)
    };

    const handleSubItemClick = (subItemId, subItemData) => {
        setActiveParentItem(null);
        setActiveSubItem(subItemId);
        onSubItemClick?.(subItemId, subItemData);
    };

    return (
        <Box
            className='task-list-container'
            style={{
                maxHeight: '500px',
                height: '500px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                overflowY: 'auto',
            }}
        >
            {dataSrc?.length > 0 &&
                dataSrc.map((category) => (
                    <Box key={category.id}>
                        {/* Category Header - Chức năng nhiệm vụ CHA */}
                        <Box 
                            className={`category-item ${activeParentItem === category.id ? 'active' : ''}`} 
                            onClick={() => toggleCategory(category.id)}
                        >
                            <Box display='flex' alignItems='center' justifyContent='space-between' flex={1}>
                                <Typography className='category-title'>
                                    {category.code ? `[${category.code}] ${category.name}` : category.name}
                                </Typography>
                                {/* Badge số lượng CHA */}
                                <Typography className='category-number'>
                                    {calculateParentCount(category)}
                                </Typography>
                            </Box>
                            <Typography
                                className={`expand-icon ${expandedCategories.includes(category.id) ? 'expanded' : ''}`}
                            >
                                {expandedCategories.includes(category.id) ? (
                                    <img src={icons?.ArrowDownBlack} alt='arrow down' />
                                ) : (
                                    <img src={icons?.altArrowRight} alt='arrow right' />
                                )}
                            </Typography>
                        </Box>

                        {/* Sub Items - Chức năng nhiệm vụ CON (type_data) */}
                        {category?.type_data?.length > 0 && (
                            <Collapse
                                className='collapse-item'
                                in={expandedCategories.includes(category.id)}
                            >
                                {category.type_data.map((subItem) => {
                                    const isActive = activeSubItem === subItem.id;
                                    const subItemCount = calculateObjectiveCount(subItem.id);

                                    return (
                                        <Box
                                            key={subItem.id}
                                            className={`sub-item ${isActive ? 'active' : ''}`}
                                            onClick={() => handleSubItemClick(subItem.id, subItem)}
                                        >
                                            <Box display='flex' alignItems='center' justifyContent='space-between' flex={1}>
                                                <Typography className='sub-item-title'>
                                                    {subItem.code ? `[${subItem.code}] ${subItem.name}` : subItem.name}
                                                </Typography>
                                                {/* Badge số lượng CON */}
                                                <Typography className='category-number'>
                                                    {subItemCount}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </Collapse>
                        )}
                    </Box>
                ))}
        </Box>
    );
};

export default TaskList;
