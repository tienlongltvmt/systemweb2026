import React, { useState, useEffect } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import './index.scss';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useDispatch, useSelector } from 'react-redux';

const TaskList = ({
    onSubItemClick,
    dataSrc,
    footerRef,
    filterVersionsRef,
    componentType = COMPONENT_TYPE.CREATE,
    selectedParentId = '',
    selectedSubItemId = '',
    dataTargetSubmenu,
}) => {
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [activeSubItem, setActiveSubItem] = useState(null); // chỉ dùng khi add
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const [activeParentItem, setActiveParentItem] = useState(null);
    const [compensatedHeight, setCompensatedHeight] = useState(0);

    useEffect(() => {
        if (componentType === COMPONENT_TYPE?.TARGET_SUBMENU && selectedParentId) {
            setExpandedCategories([selectedParentId]);
            setActiveSubItem(selectedSubItemId);

            const subItemData = {
                children: [],
                code: dataTargetSubmenu?.type_id?.code,
                id: dataTargetSubmenu?.type_id?.id,
                name: dataTargetSubmenu?.type_id?.name,
                parent_id: dataTargetSubmenu?.parent_type_id,
            };
            handleSubItemClick(dataTargetSubmenu?.type_id?.id, subItemData);
        }
    }, [selectedParentId, selectedSubItemId]);

    // Set activeSubItem từ selectedSubItemId khi restore từ view
    useEffect(() => {
        if (selectedSubItemId && selectedParentId) {
            setActiveSubItem(selectedSubItemId);
            setExpandedCategories([selectedParentId]);
        }
    }, [selectedSubItemId, selectedParentId]);


    // Auto-select item đầu tiên cho EDIT/DETAIL mode
    useEffect(() => {
        if ([COMPONENT_TYPE.EDIT, COMPONENT_TYPE.DETAIL].includes(componentType) && detailData?.id) {
            // Lấy category đầu tiên từ dataSrc
            const firstCategory = dataSrc?.[0];
            if (firstCategory) {
                // Mở rộng category đầu tiên
                setExpandedCategories([firstCategory.id]);

                // Lấy subItem đầu tiên (nếu có)
                const firstSubItem = firstCategory.children?.[0];
                if (firstSubItem) {
                    setActiveSubItem(firstSubItem.id);
                    handleSubItemClick(firstSubItem.id, firstSubItem);
                } else if (firstCategory.children?.length === 0) {
                    // Nếu không có children, set active parent
                    setActiveParentItem(firstCategory.id);
                    onSubItemClick?.(firstCategory.id, firstCategory);
                }
            }
        }
    }, [componentType, detailData, dataSrc]);

    // Auto-select item đầu tiên cho CREATE mode (khi tạo mới, không restore từ view)
    useEffect(() => {
        if (componentType === COMPONENT_TYPE.CREATE && dataSrc?.length > 0 && !selectedSubItemId) {
            const firstCategory = dataSrc[0];
            if (firstCategory) {
                // Lấy subItem đầu tiên (nếu có)
                const firstSubItem = firstCategory.children?.[0];
                if (firstSubItem) {
                    // Có children - mở rộng và select child đầu tiên
                    setExpandedCategories([firstCategory.id]);
                    setActiveSubItem(firstSubItem.id);
                    handleSubItemClick(firstSubItem.id, firstSubItem);
                } else if (firstCategory.children?.length === 0) {
                    // Không có children - select parent và KHÔNG mở rộng
                    setActiveParentItem(firstCategory.id);
                    onSubItemClick?.(firstCategory.id, firstCategory);
                }
            }
        }
    }, [componentType, dataSrc, selectedSubItemId]);

    // Sử dụng custom hook để tính toán chiều cao linh động cho TaskList
    const dynamicTaskListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        pageTitleHeight: 60, // Chiều cao của page-title
        filterVersionsHeight: 90, // Fallback height nếu không đo được
        filterVersionsRef: filterVersionsRef, // Ref để đo chiều cao FilterVersions thực tế
        searchHeight: 60, // Chiều cao của search bar
        footerHeight: 85, // Fallback height nếu không đo được
        showFooter: true, // Zone-bottom luôn hiển thị
        footerRef: footerRef, // Ref để đo chiều cao zone-bottom thực tế
        padding: 20, // Giảm padding để chiếm nhiều không gian hơn
        minHeight: 200, // Chiều cao tối thiểu
        // maxHeight: null,         // Không giới hạn chiều cao tối đa
    });

    const getZoomCompensatedHeight = () => {
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        const scale = Math.min(currentWidth / baseWidth, 1);
        
        const compensationFactor = 1 / scale;
        return Math.round(dynamicTaskListHeight * compensationFactor);
    };

    // Cập nhật chiều cao khi dynamicTaskListHeight thay đổi hoặc window resize
    useEffect(() => {
        const updateHeight = () => {
            setCompensatedHeight(getZoomCompensatedHeight());
        };

        updateHeight();
        window.addEventListener('resize', updateHeight);
        
        return () => window.removeEventListener('resize', updateHeight);
    }, [dynamicTaskListHeight]);


    const toggleCategory = (categoryId) => {
        //clear active subitem
        setActiveSubItem(null);

        const wasExpanded = expandedCategories.includes(categoryId);

        setExpandedCategories((prev) =>
            prev.includes(categoryId)
                ? prev.filter((id) => id !== categoryId)
                : [...prev, categoryId]
        );

        if(dataSrc?.length <= 0) return;
        const parentItem = dataSrc.find(item => item.id === categoryId);
        
        if(parentItem && parentItem?.children?.length <= 0){
            //set active menu parent (không có children)
            setActiveParentItem(categoryId); 
            onSubItemClick?.(categoryId, parentItem);
        } else {
            setActiveParentItem(categoryId);
            
            // Auto-select child đầu tiên khi expand CHA
            if (!wasExpanded && parentItem?.children?.length > 0) {
                const firstChild = parentItem.children[0];
                setTimeout(() => {
                    setActiveSubItem(firstChild.id);
                    onSubItemClick?.(firstChild.id, firstChild);
                }, 50);
            }
        }
    };

    const handleSubItemClick = (subItemId, subItemData) => {
        setActiveParentItem(null); 
        setActiveSubItem(subItemId);
        onSubItemClick?.(subItemId, subItemData);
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
                    dataSrc.map((category) => (
                        <Box key={category.id}>
                            {/* Category Header */}
                            <Box className={`category-item ${activeParentItem === category.id ? 'active' : ''}`} onClick={() => toggleCategory(category.id)}>
                                <Typography className='category-title'>{category.name}</Typography>
                                <Typography
                                    className={`expand-icon ${expandedCategories.includes(category.id) ? 'expanded' : ''
                                        }`}
                                >
                                    {expandedCategories.includes(category.id) ? (
                                        <img src={icons?.ArrowDownBlack} alt='arrow down' />
                                    ) : (
                                        <img src={icons?.altArrowRight} alt='arrow right' />
                                    )}
                                </Typography>
                            </Box>

                            {/* Sub Items */}
                            {category?.children?.length > 0 && (
                                <Collapse
                                    className='collapse-item'
                                    in={expandedCategories.includes(category.id)}
                                >
                                    {category.children.map((subItem) => {
                                        const isActive = activeSubItem === subItem.id;

                                        return (
                                            <Box
                                                key={subItem.id}
                                                className={`sub-item ${isActive ? 'active' : ''}`}
                                                onClick={() => handleSubItemClick(subItem.id, subItem)}
                                            >
                                                <Typography className='sub-item-title'>
                                                    {subItem.name}
                                                </Typography>
                                            </Box>
                                        );
                                    })}
                                </Collapse>
                            )}
                        </Box>
                    ))}
            </Box>
        </Box>
    );
};

export default TaskList;
