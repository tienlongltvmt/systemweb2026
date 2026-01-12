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
    undeclaredTypeIds = [], // Danh sách các type_id chưa được khai báo
}) => {
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [activeSubItem, setActiveSubItem] = useState(null); // Chức năng nhiệm vụ CON đang active
    const [activeParentItem, setActiveParentItem] = useState(null); // Chức năng nhiệm vụ CHA đang active
    const detailData = useSelector((state) => state?.targetList?.detailData);
    
    // Safety check
    if (!Array.isArray(dataSrc)) {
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
    
    // Kiểm tra xem category có tất cả các con đều chưa có mục tiêu năm không
    const hasAllChildrenUndeclared = (category) => {
        if (!category.type_data || category.type_data.length === 0) {
            // Không có con, kiểm tra chính nó
            return undeclaredTypeIds.includes(category.id);
        }
        // Có con, kiểm tra xem TẤT CẢ các con có trong undeclaredTypeIds không
        return category.type_data.every(subItem => undeclaredTypeIds.includes(subItem.id));
    };
    
    // Ref để track đã auto-select cho parentRecordId hiện tại chưa
    const hasAutoSelectedRef = useRef({});
    const previousRecordIdRef = useRef(parentRecordId);

    // Reset activeItem khi chuyển bản ghi (parentRecordId thay đổi)
    useEffect(() => {
        if (previousRecordIdRef.current !== parentRecordId && previousRecordIdRef.current !== undefined) {
            setActiveSubItem(null);
            setActiveParentItem(null);
            // KHÔNG reset expandedCategories để giữ trạng thái mở/đóng khi chuyển record
            // setExpandedCategories([]);
            // Clear flag để cho phép auto-select lại cho bản ghi mới
            delete hasAutoSelectedRef.current[previousRecordIdRef.current];
        }
        previousRecordIdRef.current = parentRecordId;
    }, [parentRecordId]);

    // Filter categories: chỉ hiển thị category có type_data (có con) hoặc category không có con
    // Nếu search không có kết quả, filteredCategories sẽ rỗng
    const filteredCategories = React.useMemo(() => {
        if (!dataSrc || !Array.isArray(dataSrc) || dataSrc.length === 0) {
            return [];
        }
        
        return dataSrc.filter(category => {
            // Hiển thị nếu có type_data và có ít nhất 1 item
            if (category.type_data && Array.isArray(category.type_data) && category.type_data.length > 0) {
                return true;
            }
            // Hoặc category không có con (category chính nó là item) - chỉ khi có id và name
            if ((!category.type_data || category.type_data.length === 0) && category.id && category.name) {
                return true;
            }
            return false;
        });
    }, [dataSrc]);

    // Clear selection khi không có kết quả search
    useEffect(() => {
        // Nếu không có category nào hợp lệ, clear selection
        if (filteredCategories.length === 0) {
            if (activeSubItem || activeParentItem) {
                setActiveSubItem(null);
                setActiveParentItem(null);
            }
            // Reset flag để cho phép auto-select lại khi có kết quả mới
            if (hasAutoSelectedRef.current[parentRecordId]) {
                delete hasAutoSelectedRef.current[parentRecordId];
            }
        }
    }, [filteredCategories, activeSubItem, activeParentItem, parentRecordId]);

    // Auto-select CHA đầu tiên + CON đầu tiên CHỈ 1 LẦN cho mỗi parentRecordId
    useEffect(() => {
        // CHỈ auto-select khi:
        // 1. Có filtered categories và có ít nhất 1 category có type_data
        // 2. KHÔNG có selectedSubItemId (không phải restore)
        // 3. Chưa auto-select cho parentRecordId này
        // 4. activeSubItem chưa được set
        const hasValidData = filteredCategories.length > 0 && filteredCategories.some(category => 
            category.type_data && category.type_data.length > 0
        );
        
        if (hasValidData && !selectedSubItemId && !hasAutoSelectedRef.current[parentRecordId] && !activeSubItem) {
            // Tìm category đầu tiên có type_data
            const firstCategory = filteredCategories.find(category => 
                category.type_data && category.type_data.length > 0
            );
            
            if (firstCategory) {
                // Mở rộng category đầu tiên (ADD vào mảng, không replace)
                setExpandedCategories(prev => 
                    prev.includes(firstCategory.id) ? prev : [...prev, firstCategory.id]
                );
                
                // Lấy subItem đầu tiên từ type_data
                const firstSubItem = firstCategory.type_data?.[0];
                if (firstSubItem) {
                    setActiveParentItem(firstCategory.id);
                    setActiveSubItem(firstSubItem.id);
                    onSubItemClick?.(firstSubItem.id, firstSubItem);
                    
                    // Đánh dấu đã auto-select
                    hasAutoSelectedRef.current[parentRecordId] = true;
                }
            }
        }
    }, [filteredCategories, parentRecordId, selectedSubItemId, activeSubItem]);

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
            {/* Header label */}
            <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px', marginBottom: '-8px' }}>
                <Typography style={{ fontSize: '12px', fontWeight: 500, color: '#677383' }}>
                    Chức năng - Nhiệm vụ
                </Typography>
                <Typography style={{ fontSize: '12px', fontWeight: 500, color: '#677383' }}>
                    Trọng số
                </Typography>
            </Box>
            
            {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => {
                    // Kiểm tra xem category này có TẤT CẢ CNNV con chưa được khai báo không
                    const shouldHighlight = hasAllChildrenUndeclared(category);
                    
                    return (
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
                            </Box>
                            <Typography
                                className={`expand-icon ${expandedCategories.includes(category.id) ? 'expanded' : ''}`}
                            >
                                {expandedCategories.includes(category.id) ? (
                                    <img src={icons?.ArrowDownBlack} alt='arrow down' style={{width: 24, height: 24, transform: 'translateY(3px)'}}/>
                                ) : (
                                    <img src={icons?.altArrowRight} alt='arrow right' style={{width: 24, height: 24, transform: 'translateY(3px)'}}/>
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
                                            <Box display='flex' alignItems='center' justifyContent='space-between' style={{gap: '5px'}} className='wrap-sub-item'>
                                                <Typography className='sub-item-title'>
                                                    {subItem.code ? `[${subItem.code}] ${subItem.name}` : subItem.name} ({subItemCount})
                                                </Typography>
                                                {/* Icon + hoặc @ */}
                                                <Typography style={{ fontSize: '18px', fontWeight: 600, color: '#005FAF' }}>
                                                    {subItemCount > 0 ? '' : '+'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </Collapse>
                        )}
                    </Box>
                    );
                })
            ) : (
                <Box
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '40px 20px',
                        color: '#677383',
                        fontSize: '14px',
                    }}
                >
                    <Typography style={{ color: '#677383', fontSize: '14px' }}>
                        Không có kết quả phù hợp
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default TaskList;
