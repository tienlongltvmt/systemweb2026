import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import './index.scss';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useSelector } from 'react-redux';
import viewIcon from '@assets/icon/iconView.svg';
import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import * as _ from 'lodash';

const TaskList = ({
    onSubItemClick,
    dataSrc = [],
    componentType = COMPONENT_TYPE.CREATE,
    selectedSubItemId = '',
    dataTargetSubmenu,
    parentRecordId,
    objectiveData,
    undeclaredTypeIds = [],
    onAddExtraInfo,
    selectedTarget,
    onTotalRatioChange,
    deletedYearIds = [],
}) => {
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [activeSubItem, setActiveSubItem] = useState(null);
    const [activeParentItem, setActiveParentItem] = useState(null);
    const [isOpenAddDialog, setOpenAddDialog] = useState(false);
    const [isOpenEditDialog, setOpenEditDialog] = useState(false);
    const [selectedTypeId, setSelectedTypeId] = useState(null);
    const [localExtraInfo, setLocalExtraInfo] = useState([]);
    const [tableMaxHeight, setTableMaxHeight] = useState(500);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    
    // Clone extra_info từ detailData khi component mount hoặc detailData thay đổi
    useEffect(() => {
        if (detailData?.extra_info && Array.isArray(detailData.extra_info)) {
            setLocalExtraInfo(_.cloneDeep(detailData.extra_info));
        } else {
            setLocalExtraInfo([]);
        }
    }, [detailData?.extra_info]);
    
    const schema = Yup.object().shape({
        ratio: Yup.number()
            .transform((value, originalValue) => originalValue === '' ? undefined : value)
            .typeError('Trọng số bắt buộc có giá trị là số')
            .required('Trọng số là bắt buộc')
            .min(0, 'Trọng số phải lớn hơn hoặc bằng 0')
            .max(100, 'Trọng số không được vượt quá 100'),
        expect_result: Yup.string()
            .max(250, 'Kết quả cần đạt được không được vượt quá 250 ký tự'),
    });
    
    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
        setValue,
        reset,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { ratio: '', expect_result: '' },
    });
    
    // Kiểm tra xem type_id có trong extra_info không
    const hasExtraInfo = (typeId) => {
        if (!localExtraInfo || !Array.isArray(localExtraInfo)) return false;
        return localExtraInfo.some(item => item.type_id === typeId);
    };
    
    // Lấy extra_info của type_id
    const getExtraInfo = (typeId) => {
        if (!localExtraInfo || !Array.isArray(localExtraInfo)) return null;
        return localExtraInfo.find(item => item.type_id === typeId);
    };
    
    // So sánh và lấy danh sách extra_info đã thay đổi hoặc mới thêm
    const getUpdatedExtraInfo = () => {
        const originalExtraInfo = detailData?.extra_info || [];
        const updated = [];
        
        localExtraInfo.forEach(localItem => {
            const originalItem = originalExtraInfo.find(item => item.type_id === localItem.type_id);
            
            if (!originalItem) {
                // Item mới thêm
                updated.push(localItem);
            } else if (
                originalItem.ratio !== localItem.ratio || 
                originalItem.expect_result !== localItem.expect_result
            ) {
                // Item đã thay đổi
                updated.push(localItem);
            }
        });
        
        return updated;
    };
    
    // Safety check
    if (!Array.isArray(dataSrc)) {
        return null;
    }
    
    // Tính số lượng mục tiêu năm cho mỗi task (đã filter các ID đã bị xóa)
    const calculateObjectiveCount = (taskId) => {
        if (!objectiveData?.objective_years) return 0;
        return objectiveData.objective_years
            .filter(year => {
                // Filter theo type_id
                if (year.type_id !== taskId) return false;
                // Filter các ID đã bị xóa
                // Check cả id và temp_id để đảm bảo filter đúng
                const yearId = year.id;
                const tempId = year.temp_id;
                // Nếu có ID thực và ID đó đã bị xóa, thì loại bỏ
                if (yearId && deletedYearIds.includes(yearId)) {
                    return false;
                }
                // Nếu chỉ có temp_id, giữ lại (vì temp_id không được track trong deletedYearIds)
                return true;
            })
            .length;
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
    
    const handlePlusClick = (e, typeId) => {
        e.stopPropagation();
        setSelectedTypeId(typeId);
        reset({ ratio: '', expect_result: '' });
        setOpenAddDialog(true);
    };
    
    const handleViewClick = (e, typeId) => {
        e.stopPropagation();
        setSelectedTypeId(typeId);
        const extraInfo = getExtraInfo(typeId);
        if (extraInfo) {
            reset({ 
                ratio: extraInfo.ratio, 
                expect_result: extraInfo.expect_result || ''
            });
        }
        setOpenEditDialog(true);
    };
    
    const handleAddInfo = (values) => {
        const { ratio, expect_result } = values;
        if (selectedTypeId) {
            const newItem = {
                type_id: selectedTypeId,
                ratio: Number(ratio),
                expect_result: expect_result
            };
            const updatedExtraInfo = [...localExtraInfo, newItem];
            setLocalExtraInfo(updatedExtraInfo);
            
            if (onAddExtraInfo) {
                const originalExtraInfo = detailData?.extra_info || [];
                const updated = [];
                
                updatedExtraInfo.forEach(item => {
                    const originalItem = originalExtraInfo.find(orig => orig.type_id === item.type_id);
                    
                    if (!originalItem || 
                        originalItem.ratio !== item.ratio || 
                        originalItem.expect_result !== item.expect_result) {
                        updated.push(item);
                    }
                });
                
                onAddExtraInfo(updated);
            }
        }
        setOpenAddDialog(false);
        setSelectedTypeId(null);
    };
    
    const handleUpdateInfo = (values) => {
        const { ratio, expect_result } = values;
        if (selectedTypeId) {
            const updatedExtraInfo = localExtraInfo.map(item => 
                item.type_id === selectedTypeId 
                    ? { ...item, ratio: Number(ratio), expect_result: expect_result }
                    : item
            );
            setLocalExtraInfo(updatedExtraInfo);
            
            if (onAddExtraInfo) {
                const originalExtraInfo = detailData?.extra_info || [];
                const updated = [];
                
                updatedExtraInfo.forEach(item => {
                    const originalItem = originalExtraInfo.find(orig => orig.type_id === item.type_id);
                    
                    if (!originalItem || 
                        originalItem.ratio !== item.ratio || 
                        originalItem.expect_result !== item.expect_result) {
                        updated.push(item);
                    }
                });
                
                onAddExtraInfo(updated);
            }
        }
        setOpenEditDialog(false);
        setSelectedTypeId(null);
    };

    // Tính tổng trọng số của nhóm chức năng đang active
    const calculateTotalRatio = () => {
        if (!activeParentItem) return 0;
        
        // Tìm parent category đang active
        const parentCategory = dataSrc.find(cat => cat.id === activeParentItem);
        if (!parentCategory?.type_data) return 0;
        
        // Tính tổng trọng số của tất cả các con trong nhóm từ localExtraInfo
        return parentCategory.type_data.reduce((sum, subItem) => {
            const extraInfo = localExtraInfo.find(item => item.type_id === subItem.id);
            return sum + (Number(extraInfo?.ratio) || 0);
        }, 0);
    };

    // Tính tổng trọng số của TẤT CẢ các CNNV thuộc mục tiêu
    const totalRatio = React.useMemo(() => {
        if (!localExtraInfo || localExtraInfo.length === 0) return 0;
        
        // Tính tổng trọng số của tất cả các CNNV từ localExtraInfo
        return localExtraInfo.reduce((sum, item) => {
            return sum + (Number(item?.ratio) || 0);
        }, 0);
    }, [localExtraInfo]);
    
    // Notify parent khi totalRatio thay đổi
    React.useEffect(() => {
        if (onTotalRatioChange) {
            onTotalRatioChange(totalRatio);
        }
    }, [totalRatio, onTotalRatioChange]);

    // Tính toán maxHeight động
    useEffect(() => {
        console.log('🔄 [TaskList] useEffect calculateMaxHeight triggered');
        
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const pageHeaderEl = document.querySelector('.page-header');
            const pageHeaderHeight = pageHeaderEl 
                ? pageHeaderEl.getBoundingClientRect().height
                : 0;
            
            const filterVersionsEl = document.querySelector('.filter-versions');
            const filterVersionsHeight = filterVersionsEl 
                ? filterVersionsEl.getBoundingClientRect().height
                : 0;

            const zoneBottomEl = document.querySelector('.zone-bottom');
            const zoneBottomHeight = zoneBottomEl
                ? zoneBottomEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + pageHeaderHeight + filterVersionsHeight + zoneBottomHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 225;
            const newHeight = calculatedMaxHeight < 321 ? 500 : calculatedMaxHeight;
            
            // Chỉ update nếu giá trị thay đổi để tránh infinite loop
            setTableMaxHeight(prev => {
                if (Math.abs(prev - newHeight) > 1) {
                    return newHeight;
                }
                return prev;
            });
        };

        // Tính toán nhiều lần để đảm bảo DOM đã render xong
        const timeouts = [];
        
        // Lần 1: Sau khi DOM paint (requestAnimationFrame)
        requestAnimationFrame(() => {
            calculateMaxHeight();
        });
        
        // Lần 2: Sau 100ms
        timeouts.push(setTimeout(calculateMaxHeight, 100));
        
        // Lần 3: Sau 300ms (cho animation/transition)
        timeouts.push(setTimeout(calculateMaxHeight, 300));
        
        // Lần 4: Sau 600ms (backup cuối cùng)
        timeouts.push(setTimeout(calculateMaxHeight, 600));
        
        const handleResize = () => {
            calculateMaxHeight();
        };
        
        window.addEventListener('resize', handleResize);
        
        return () => {
            timeouts.forEach(id => clearTimeout(id));
            window.removeEventListener('resize', handleResize);
        };
    }, [componentType]);

    return (
        <>
            <Box
                className='task-list-container'
                style={{
                    maxHeight: `${tableMaxHeight}px`,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {/* Header label */}
                <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px', marginBottom: '8px', flexShrink: 0 }}>
                    <Typography style={{ fontSize: '12px', fontWeight: 500, color: '#677383' }}>
                        Chức năng - Nhiệm vụ
                    </Typography>
                    <Typography style={{ fontSize: '12px', fontWeight: 500, color: '#677383' }}>
                        Trọng số
                    </Typography>
                </Box>
                
                {/* Danh sách */}
                <Box style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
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
                            style={{
                                ...(shouldHighlight ? {
                                    border: '2px solid #FFC107',
                                    backgroundColor: '#FFF3CD'
                                } : {})
                            }}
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
                                                {/* Icon viewIcon hoặc + */}
                                                <Typography 
                                                    style={{ fontSize: '18px', fontWeight: 600, color: '#005FAF', cursor: 'pointer' }}
                                                    onClick={(e) => hasExtraInfo(subItem.id) ? handleViewClick(e, subItem.id) : handlePlusClick(e, subItem.id)}
                                                >
                                                    {hasExtraInfo(subItem.id) ? (
                                                        <img className='stat__icon' src={viewIcon} alt='view' style={{ width: 18, height: 18, filter: 'brightness(0) saturate(100%) invert(23%) sepia(93%) saturate(2477%) hue-rotate(194deg) brightness(98%) contrast(101%)' }} />
                                                    ) : (
                                                        '+'
                                                    )}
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
            </Box>
            
            <CommonDialog
                open={isOpenAddDialog}
                onClose={() => setOpenAddDialog(false)}
                nameDialog='Thêm thông tin'
                title=''
                maxWidth='xs'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 24px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Thêm',
                    variant: 'contained',
                    onClick: handleSubmit(handleAddInfo),
                    width: '46%',
                    height: '36px'
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: () => setOpenAddDialog(false),
                    width: '46%',
                    height: '36px'
                }}
            >
                <Box>
                    <Box style={{ marginBottom: '16px' }}>
                        <TextFieldDefault
                            title='Trọng số %'
                            placeholder='Nhập trọng số'
                            control={control}
                            require
                            type='number'
                            maxDecimalPlaces={2}
                            requireSignal
                            name='ratio'
                            labelMarginBottom={8}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            error={_.get(errors, 'ratio', '')}
                            value={getValues('ratio')}
                        />
                    </Box>
                    <Box>
                        <TextFieldDefault
                            title='Kết quả cần đạt được'
                            placeholder='Nhập kết quả cần đạt được'
                            control={control}
                            name='expect_result'
                            multiline
                            rows={3}
                            labelMarginBottom={8}
                            maxLength={250}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            error={_.get(errors, 'expect_result', '')}
                            value={getValues('expect_result')}
                        />
                    </Box>
                </Box>
            </CommonDialog>
            
            <CommonDialog
                open={isOpenEditDialog}
                onClose={() => setOpenEditDialog(false)}
                nameDialog='Thêm thông tin'
                title=''
                maxWidth='xs'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 24px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Cập nhật',
                    variant: 'contained',
                    onClick: handleSubmit(handleUpdateInfo),
                    width: '46%',
                    height: '36px'
                }}
                secondaryButton={{
                    text: 'Đóng',
                    variant: 'outlined',
                    onClick: () => setOpenEditDialog(false),
                    width: '46%',
                    height: '36px'
                }}
            >
                <Box>
                    <Box style={{ marginBottom: '16px' }}>
                        <TextFieldDefault
                            title='Trọng số %'
                            placeholder='Nhập trọng số'
                            control={control}
                            type='number'
                            maxDecimalPlaces={2}
                            name='ratio'
                            require
                            requireSignal
                            labelMarginBottom={8}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            error={_.get(errors, 'ratio', '')}
                            value={getValues('ratio')}
                        />
                    </Box>
                    <Box>
                        <TextFieldDefault
                            title='Kết quả cần đạt được'
                            placeholder='Nhập kết quả cần đạt được'
                            control={control}
                            name='expect_result'
                            multiline
                            rows={3}
                            labelMarginBottom={8}
                            maxLength={250}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            error={_.get(errors, 'expect_result', '')}
                            value={getValues('expect_result')}
                        />
                    </Box>
                </Box>
            </CommonDialog>
        </>
    );
};

export default TaskList;
