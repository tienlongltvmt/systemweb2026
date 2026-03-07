import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { icons } from '@assets/index';
import InputSearchOutline from '@commons/InputSearchOutline';
import TaskList from './TaskList';
import AddNewTarget from './AddNewTarget';
import NewAdditionList from './NewAdditionList';
import { useHistory } from 'react-router-dom';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Button } from '@mui/material';
import { COMPONENT_TYPE, DELETE_TYPE, STATE } from '@components/GoalManagement/constant';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingHelper } from '@helpers/index';
import { getUserInfoAruze } from '@commons/storage';
import {
    createRequestTarget,
    deleteTargetAction,
    getChildTargetAction,
    getTargetMonth,
    getTargetMonthFalse,
    getMonthlyPeriodList,
} from '@services/actions/targetList';
import { PATH_ROUTE } from '@constants/pathRoute';
import useToggle from '@newCommon/useToggle';
import CommonDialog from '@newCommon/Dialog';
import PopupEditTargetMonth from './PopupEditTargetMonth';
import _ from 'lodash';

export default function MainCreate(props) {
    const {
        parentRecordId,
        handleClickTargetYear,
        onSearchFunction,
        onLoadTargetMonthlyData,
        onCreateNewTask,
        listMissionFunction,
        isReadOnly,
        isYearObjectiveDisabled,
        componentType,
        setComponentTypeNew,
        dataTargetSubmenu,
        filterVersionsRef,
        selectedTargetYearId,
        yearlyPeriodId,
        idFromUrl,
        handleAddYearObjectiveToState,
        handleDeleteYearObjectiveFromState,
        handleEditYearObjectiveInState,
        handleAddMonthObjectiveToState,
        handleDeleteMonthObjectiveFromState,
        handleEditMonthObjectiveInState,
        handleSaveObjective,
        handleSubmitObjective,
        objectiveData,
        onPreview,
        isLoadingPreview,
        isLoadingSubmit,
        onSelectedTargetChange,
        initialSelectedTarget,
        onUpdateExtraInfo,
        deletedYearIds = [],
    } = props;

    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const history = useHistory();
    const triggerRefs = useRef({});
    const dropdownRef = useRef(null);
    const dropdownMenuRef = useRef(null);
    const dragContainerRef = useRef(null);
    const isResizingRef = useRef(false);

    const [searchValue, setSearchValue] = useState('');
    const [targetYearly, setTargetYearly] = useState('');
    const [selectedTaskItem, setSelectedTaskItem] = useState(null);
    const [leftPaneWidth, setLeftPaneWidth] = useState(469); // Width ban đầu của yearly-goal (px)
    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const [openPopupDelete, setOpenPopupDelete] = useToggle('');
    const [idMonthItemToDelete, setIdMonthItemToDelete] = useState('');
    const [openPopupEdit, setOpenPopupEdit] = useToggle('');
    const [monthInfoToEdit, setMonthInfoToEdit] = useState('');
    const [filteredObjectiveData, setFilteredObjectiveData] = useState(objectiveData);
    const [monthlyGoalsMaxHeight, setMonthlyGoalsMaxHeight] = useState(500);
    const [hoveredMonthId, setHoveredMonthId] = useState(null);

    const [selectedTarget, setSelectedTarget] = useState(null);
    const [totalRatio, setTotalRatio] = useState(0);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const isLoadingChild = useSelector((state) => state?.targetList?.status.isLoadingChild);
    const childDataRaw = useSelector((state) => state?.targetList?.childData);
    const baseTargetMonthList = useSelector((state) => state?.targetList?.targetMonthList);
    
    // Filter childData để loại bỏ các ID đã bị xóa
    const childData = React.useMemo(() => {
        if (!childDataRaw || !Array.isArray(childDataRaw)) return [];
        return childDataRaw.filter(item => !deletedYearIds.includes(item.id));
    }, [childDataRaw, deletedYearIds]);

    // Reset selectedTarget khi chuyển bản ghi (parentRecordId thay đổi)
    const previousRecordIdRef = useRef(parentRecordId);
    useEffect(() => {
        if (previousRecordIdRef.current !== parentRecordId && previousRecordIdRef.current !== undefined) {
            setSelectedTarget(null);
        }
        previousRecordIdRef.current = parentRecordId;
    }, [parentRecordId]);

    // Notify parent khi selectedTarget thay đổi
    useEffect(() => {
        if (selectedTarget && onSelectedTargetChange) {
            onSelectedTargetChange(selectedTarget);
        }
    }, [selectedTarget]);

    // Khi có initialSelectedTarget (back từ view), restore NGAY
    useEffect(() => {
        if (initialSelectedTarget) {
            setSelectedTarget(initialSelectedTarget);
        }
    }, [initialSelectedTarget]);

    // Update filteredObjectiveData khi objectiveData thay đổi
    useEffect(() => {
        setFilteredObjectiveData(objectiveData);
    }, [objectiveData]);

    // Reset search khi targetYearly bị clear
    useEffect(() => {
        if (!targetYearly || targetYearly.trim() === '') {
            setFilteredObjectiveData(objectiveData);
        }
    }, [targetYearly, objectiveData]);

    // Merge data từ objectiveData vào targetMonthList từ API
    const targetMonthList = React.useMemo(() => {
        // Luôn luôn lấy từ API
        const monthListBase = baseTargetMonthList || [];

        // Nếu API chưa load → return empty để chờ
        if (!monthListBase.length) {
            return [];
        }

        // Kiểm tra xem có mục tiêu năm nào không (từ objectiveData hoặc childData)
        const hasYearlyObjectives = (objectiveData?.objective_years?.length > 0) || (childData?.length > 0);

        // Nếu KHÔNG có mục tiêu năm HOẶC không có selectedTargetYearId → Hiển thị 12 cột RỖNG
        if (!hasYearlyObjectives || !selectedTargetYearId) {
            return monthListBase.map(item => ({
                ...item,
                detailMonth: [] // Clear data, chỉ giữ structure
            }));
        }

        // ĐÃ chọn mục tiêu năm → Merge data từ objectiveData nếu có
        if (objectiveData?.objective_years?.length > 0) {
            const selectedYear = objectiveData.objective_years.find(
                year => (year.temp_id || year.id) === selectedTargetYearId
            );

            if (selectedYear?.detail_data?.length > 0) {
                // Merge detail_data từ objectiveData vào từng tháng từ API
                return monthListBase.map(monthItem => {
                    const monthData = selectedYear.detail_data.find(
                        d => d.monthly_period_id === monthItem.periodId
                    );

                    if (monthData?.detail_data?.length) {
                        return {
                            ...monthItem,
                            detailMonth: monthData.detail_data
                        };
                    }

                    return monthItem;
                });
            }
        }

        // Không có objectiveData hoặc không có detail_data
        // → Hiển thị 12 cột rỗng từ API
        return monthListBase;
    }, [baseTargetMonthList, objectiveData, selectedTargetYearId, childData]);

    const recordId = componentType === COMPONENT_TYPE.TARGET_SUBMENU
                ? dataTargetSubmenu?.nodeRootId : detailData?.id;

    // Ref để đo chiều cao zone-bottom thực tế
    const zoneBottomRef = useRef(null);

    const handleSearch = () => {
        onSearchFunction?.(searchValue);
    };

    // Search mục tiêu năm ở client-side
    const handleSearchTargetYearly = () => {
        if (!targetYearly || targetYearly.trim() === '') {
            // Nếu không có search text, hiển thị tất cả
            // useEffect đã xử lý việc reset filteredObjectiveData, không cần làm lại ở đây
            // Chỉ auto-select item đầu tiên nếu chưa có item nào được chọn
            if (!selectedTargetYearId && objectiveData?.objective_years?.length > 0) {
                const firstItem = objectiveData.objective_years[0];
                // Pass full object để auto-select đúng
                const targetObject = {
                    id: firstItem.temp_id || firstItem.id,
                    year_objective_name: firstItem.name,
                    year_objective_code: firstItem.code,
                    ...firstItem
                };
                handleTargetClick(targetObject);
            }
            return;
        }
        
        // Filter objective_years theo keyword
        const searchText = targetYearly.toLowerCase().trim();
        const filteredYears = (objectiveData?.objective_years || []).filter(year => {
            const nameMatch = year.name?.toLowerCase().includes(searchText);
            const codeMatch = year.code?.toLowerCase().includes(searchText);
            return nameMatch || codeMatch;
        });
        
        // Tạo objectiveData mới với danh sách đã filter
        setFilteredObjectiveData({
            ...objectiveData,
            objective_years: filteredYears
        });
        
        // Nếu không có kết quả search, clear selection và không hiển thị data
        if (filteredYears.length === 0) {
            onLoadTargetMonthlyData?.(null);
            return;
        }

        // Auto-select item đầu tiên trong kết quả search chỉ khi:
        // 1. Chưa có item nào được chọn (selectedTargetYearId)
        // 2. Hoặc item đang được chọn không còn trong kết quả search
        const shouldAutoSelect = !selectedTargetYearId || 
            !filteredYears.some(year => (year.temp_id || year.id) === selectedTargetYearId);
        if (shouldAutoSelect && filteredYears.length > 0) {
            const firstItem = filteredYears[0];
            // Pass full object để auto-select đúng
            const targetObject = {
                id: firstItem.temp_id || firstItem.id,
                year_objective_name: firstItem.name,
                year_objective_code: firstItem.code,
                ...firstItem
            };
            handleTargetClick(targetObject);
        }
    };

    const handleTargetClick = (target) => {
        onLoadTargetMonthlyData?.(target);
    };

    const handleCreateNewTask = (item) => {
        onCreateNewTask?.(item);
    };

    const getChildTarget = (subItemId) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    type_id: subItemId,
                    keyword: targetYearly,
                    objective_id: recordId || idFromUrl,
                },
            },
        };
        dispatch(getChildTargetAction(params));

        //reset targetMonth
        dispatch(getTargetMonthFalse(''));
    };

    // Handler cho TaskList khi click sub item
    const handleSubItemClick = (subItemId, subItemData) => {
        // CLEAR selectedTargetYearId CHỈ KHI:
        // 1. selectedTarget ĐÃ TỒN TẠI (không phải lần đầu select)
        // 2. VÀ đang chuyển sang chức năng nhiệm vụ KHÁC
        if (selectedTarget?.id && selectedTarget.id !== subItemId) {
            onLoadTargetMonthlyData?.(null); // Clear selection
        }
        
        setSelectedTarget(subItemData);

        //call api o day detailData
        getChildTarget(subItemId);

        setSelectedTaskItem(subItemData);
    };

    const handCancel = () => {
        history.push({
            pathname: PATH_ROUTE.targetList,
        });
    };

    // Đổi tên từ handSave thành handSubmitRequest và dùng handleSubmitObjective từ props
    const handSubmitRequest = _.throttle(() => {
        // Gọi handleSubmitObjective từ parent (CreateTarget/index.jsx)
        // Function đó sẽ lo việc create/update -> submit request
        handleSubmitObjective && handleSubmitObjective();
    }, 2000);

    const handleClose = () => {
        history.push({
            pathname: PATH_ROUTE.targetList,
        });
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target) return;
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpenDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Tính toán maxHeight động cho monthly-goals
    useEffect(() => {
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
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 150;
            const newHeight = calculatedMaxHeight < 396 ? 610 : calculatedMaxHeight;
            
            // Chỉ update nếu giá trị thay đổi để tránh infinite loop
            setMonthlyGoalsMaxHeight(prev => {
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
    }, [isReadOnly, componentType]);

    // Xử lý kéo giãn thu nhỏ giữa yearly-goal và monthly-goals
    useEffect(() => {
        let rafId = null;
        let lastWidth = leftPaneWidth;

        const handleMouseMove = (event) => {
            if (!isResizingRef.current) return;
            
            if (rafId) {
                cancelAnimationFrame(rafId);
            }

            rafId = requestAnimationFrame(() => {
                const container = dragContainerRef.current;
                if (!container) return;

                const rect = container.getBoundingClientRect();
                const offsetX = event.clientX - rect.left;
                if (offsetX <= 0) return;

                let nextWidth = offsetX;
                nextWidth = Math.max(300, Math.min(800, nextWidth));
                
                if (Math.abs(nextWidth - lastWidth) >= 5) {
                    lastWidth = nextWidth;
                    setLeftPaneWidth(nextWidth);
                }
            });
        };

        const handleMouseUp = () => {
            if (isResizingRef.current) {
                isResizingRef.current = false;
                // Reset cursor và user-select
                document.body.style.userSelect = '';
                document.body.style.cursor = '';
                if (rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [leftPaneWidth]);

    const handleResizeStart = (event) => {
        event.preventDefault();
        isResizingRef.current = true;
        // Tắt user-select khi bắt đầu kéo để tránh select text
        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'col-resize';
    };

    const DropdownMenu = ({ isOpen, children }) => {
        if (!isOpen) return null;
        return (
            <Box
                ref={(el) => {
                    dropdownRef.current = el;
                    dropdownMenuRef.current = el;
                }}
                style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '2px',
                    zIndex: 1000,
                }}
            >
                {children}
            </Box>
        );
    };

    const toggleActions = (itemId, monthInfo) => {
        const targetMonthItem = monthInfo?.detailMonth?.find(
            item => (item.id || item.temp_id) === itemId
        );
        setMonthInfoToEdit({ ...monthInfo, ...targetMonthItem });

        if (openDropdown === itemId) {
            setOpenDropdown(null);
        } else {
            setOpenDropdown(itemId);
        }
    };

    // Auto-scroll dropdown into view when opened
    useEffect(() => {
        if (openDropdown && dropdownMenuRef.current) {
            setTimeout(() => {
                dropdownMenuRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 0);
        }
    }, [openDropdown]);

    const handleEditTargetMonth = (monthId) => {
        setOpenPopupEdit();
    };

    const handleDeleteTargetMonth = (monthId) => {
        setIdMonthItemToDelete(monthId);
        setOpenPopupDelete();
    };

    const handleConfirmDeleteMonthItem = () => {
        // Xóa khỏi state thay vì call API
        if (handleDeleteMonthObjectiveFromState) {
            handleDeleteMonthObjectiveFromState(selectedTargetYearId, idMonthItemToDelete);
            setOpenPopupDelete();
        } else {
            // Fallback: Logic cũ call API
            const params = {
                login: userInfo.login,
                params: {
                    ids: [Number(idMonthItemToDelete)],
                    model_env: DELETE_TYPE.TARGET_MONTH,
                },
            };
            const callback = () => {
                if (selectedTargetYearId) {
                    dispatch(getTargetMonth(
                        {
                            login: userInfo.login,
                            params: {
                                objective_year_id: selectedTargetYearId,
                            },
                        }
                    ));
                }
                setOpenPopupDelete();
            };
            dispatch(deleteTargetAction({ params, callback }));
        }
    };

    const handleEdit = ()=>{
        setComponentTypeNew(COMPONENT_TYPE.EDIT);
    };

    return (
        <>
            <LoadingHelper openDialog={isLoadingChild} />
            <Box className='main-create'>
                <Box className='zone-content'>
                    <Box className='func-task'>
                        <Box className='search-crtl'>
                            <InputSearchOutline
                                value={searchValue}
                                setValue={setSearchValue}
                                placeholder='Danh sách CNNV'
                                handleSearch={handleSearch}
                            />
                        </Box>
                        <Box className='list-func'>
                            <TaskList
                                dataSrc={listMissionFunction}
                                componentType={componentType}
                                selectedSubItemId={selectedTarget?.id || dataTargetSubmenu?.type_id?.id}
                                dataTargetSubmenu={dataTargetSubmenu}
                                onSubItemClick={handleSubItemClick}
                                footerRef={zoneBottomRef}
                                filterVersionsRef={filterVersionsRef}
                                parentRecordId={parentRecordId}
                                objectiveData={objectiveData}
                                undeclaredTypeIds={props.undeclaredTypeIds || []}
                                onAddExtraInfo={onUpdateExtraInfo}
                                selectedTarget={selectedTarget}
                                onTotalRatioChange={setTotalRatio}
                                deletedYearIds={deletedYearIds}
                            />
                        </Box>
                        
                        {/* Tổng trọng số */}
                        <Box style={{ 
                            marginTop: 'auto',
                            paddingTop: '16px',
                            borderTop: '1px solid #E3E3E3',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexShrink: 0,
                            padding: '16px 8px 0 8px'
                        }}>
                            <Typography style={{ 
                                fontSize: '14px', 
                                fontWeight: '500', 
                                color: '#151515'
                            }}>
                                Tổng trọng số
                            </Typography>
                            <Typography style={{ 
                                fontSize: '14px', 
                                fontWeight: '600', 
                                color: totalRatio !== 100 ? '#E53935' : '#151515'
                            }}>
                                {Math.round(totalRatio * 100) / 100}%
                            </Typography>
                        </Box>
                    </Box>

                    <Box
                        ref={dragContainerRef}
                        className='wrap-goal'
                        style={{
                            // background: targetMonthList?.length > 0 ? '#F6F6F6' : '#fff',
                            borderTopLeftRadius: '16px',
                            borderTopRightRadius: '16px',
                            display: 'flex',
                            position: 'relative',
                        }}
                    >
                        <Box
                            className='yearly-goal'
                            style={{
                                width: targetMonthList?.length > 0 ? `${leftPaneWidth}px` : '100%',
                                flexShrink: 0,
                            }}
                        >
                            <Box className='search-crtl'>
                                <InputSearchOutline
                                    value={targetYearly}
                                    setValue={setTargetYearly}
                                    placeholder='Mục tiêu năm'
                                    handleSearch={handleSearchTargetYearly}
                                    // disabled={!selectedTaskItem}
                                />
                            </Box>

                            <NewAdditionList
                                recordId={parentRecordId}
                                isReadOnly={isReadOnly}
                                isYearObjectiveDisabled={isYearObjectiveDisabled}
                                handleClickTargetYear={handleClickTargetYear}
                                componentType={componentType}
                                listTarget={childData}
                                selectedTarget={selectedTarget}
                                selectedTargetYearId={selectedTargetYearId}
                                yearlyPeriodId={yearlyPeriodId}
                                onTargetClick={handleTargetClick}
                                getChildTarget={getChildTarget}
                                deletedYearIds={deletedYearIds}
                                dataTargetSubmenu={dataTargetSubmenu}
                                objectiveData={filteredObjectiveData}
                                handleDeleteYearObjectiveFromState={handleDeleteYearObjectiveFromState}
                                handleEditYearObjectiveInState={handleEditYearObjectiveInState}
                                handleAddMonthObjectiveToState={handleAddMonthObjectiveToState}
                                handleAddYearObjectiveToState={handleAddYearObjectiveToState}
                                targetMonthList={targetMonthList}
                                targetYearly={targetYearly}
                            />
                        </Box>

                        {targetMonthList?.length > 0 && (
                            <Box
                                className='resize-divider'
                                onMouseDown={handleResizeStart}
                                style={{
                                    width: '12px',
                                    cursor: 'col-resize',
                                    flexShrink: 0,
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    userSelect: 'none',
                                }}
                            >
                                <Box
                                    style={{
                                        width: '4px',
                                        height: '40px',
                                        background: '#E0E0E0',
                                        borderRadius: '2px',
                                    }}
                                />
                            </Box>
                        )}

                        <Box 
                            className='monthly-goals'
                            style={{
                                flex: 1,
                                position: 'relative',
                                display: 'flex',
                                flexDirection: 'column',
                                // Disabled khi không có mục tiêu năm (từ cả objectiveData và childData) HOẶC không select mục tiêu năm nào
                                opacity: ((filteredObjectiveData?.objective_years?.length === 0 && childData?.length === 0) || !selectedTargetYearId) ? 0.5 : 1,
                                pointerEvents: ((filteredObjectiveData?.objective_years?.length === 0 && childData?.length === 0) || !selectedTargetYearId) ? 'none' : 'auto',
                            }}
                        >
                            <Typography className='task-title' style={{ color: '#677383', fontWeight: '500', fontSize: '12px', marginBottom: 16, flexShrink: 0 }}>Kỳ kế hoạch</Typography>
                            <Box 
                                className='wrap-month' 
                                style={{ 
                                    flex: 1, 
                                    overflowY: 'auto', 
                                    maxHeight: `${monthlyGoalsMaxHeight}px`,
                                    gridTemplateColumns: targetMonthList.length > 0 
                                        ? `repeat(${targetMonthList.length}, minmax(178px, 1fr))`
                                        : 'repeat(12, 178px)'
                                }}
                            >
                                {targetMonthList.map((item) => {
                                    const { month, modifyDeadline, description } = item;
                                    const now = new Date();
                                    
                                    // Kiểm tra isPast dựa trên modify_deadline từ period data
                                    let isPast = false;
                                    if (modifyDeadline) {
                                        const deadline = new Date(modifyDeadline);
                                        isPast = now > deadline;
                                    } else {
                                        // Fallback về logic cũ nếu không có modifyDeadline
                                        const yearByDetail = detailData?.yearly_period_id?.year || detailData?.year;
                                        const currentMonth = now.getMonth(); // 0-based
                                        const currentYear = now.getFullYear();
                                        isPast =
                                            Number(yearByDetail) < currentYear ||
                                            (Number(yearByDetail) === currentYear &&
                                                Number(month) - 1 < currentMonth);
                                    }

                                    // Disable nếu isPast HOẶC chưa chọn mục tiêu năm HOẶC không có mục tiêu năm nào
                                    const hasYearlyObjectives = (objectiveData?.objective_years?.length > 0) || (childData?.length > 0);
                                    const disabled = isPast || !selectedTargetYearId || !hasYearlyObjectives;
                                    return (
                                        <Box 
                                            className={`month-item ${isPast ? 'past-month' : ''}`} 
                                            key={month}
                                            onMouseEnter={() => setHoveredMonthId(month)}
                                            onMouseLeave={() => setHoveredMonthId(null)}
                                        >
                                            <Box
                                                display={'flex'}
                                                alignItems={'center'}
                                                justifyContent={'space-between'}
                                                style={{
                                                    position: 'sticky',
                                                    top: -1,
                                                    backgroundColor: hoveredMonthId === month ? '#F6F6F6' : '#fff',
                                                    zIndex: 5,
                                                    paddingTop: 8,
                                                    paddingBottom: 8,
                                                    borderBottom: '1px solid #E3E3E3',
                                                    transition: 'background-color 0.2s',
                                                    marginBottom: 12
                                                }}
                                            >
                                                <Typography
                                                    className='month-title'
                                                    style={{
                                                        fontWeight: '500',
                                                        color: '#151515',
                                                    }}
                                                >
                                                    {description || `Tháng ${item.month}`}
                                                </Typography>
                                                {/* CHỈ hiển thị button + khi có mục tiêu năm VÀ đã select mục tiêu năm */}
                                                {!isReadOnly && !isPast && hasYearlyObjectives && selectedTargetYearId &&
                                                    <Button
                                                        onClick={() => !disabled && handleCreateNewTask(item)}
                                                        disabled={disabled || isReadOnly}
                                                        style={{
                                                            padding: '0',
                                                            background: 'transparent',
                                                            color: disabled ? '#CCCCCC' : '#005FAF',
                                                            fontSize: '14px',
                                                            fontWeight: '500',
                                                            minWidth: 'unset',
                                                            textTransform: 'capitalize',
                                                            cursor: disabled ? 'not-allowed' : 'pointer',
                                                            opacity: disabled ? 0.5 : 1,
                                                        }}
                                                    >
                                                        <img src={icons?.iconPlusBlue} alt='#' style={{ opacity: disabled ? 0.5 : 1 }} />
                                                    </Button>
                                                }
                                            </Box>

                                            {item?.detailMonth?.length ? (
                                                <Box
                                                    className='tasks'
                                                    display={'flex'}
                                                    flexDirection={'column'}
                                                >
                                                    {item?.detailMonth?.map((task) => {
                                                        const displayName = task.name || task.month_objective_name;
                                                        const displayCode = task.code || task.month_objective_code;
                                                        const tooltipText = displayCode ? `${displayName} - ${displayCode}` : displayName;
                                                        
                                                        return (
                                                            <Box
                                                                key={task.id || task.temp_id}
                                                                className='task-item'
                                                                style={{ position: 'relative', display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '5px' }}
                                                                title={tooltipText}
                                                            >
                                                                <Box style={{ flex: 1, minWidth: 0 }}>
                                                                    <Typography
                                                                        className='task-title'
                                                                        style={{
                                                                            color: '#000000',
                                                                            display: '-webkit-box',
                                                                            WebkitLineClamp: 3,
                                                                            WebkitBoxOrient: 'vertical',
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                            wordBreak: 'break-word'
                                                                        }}
                                                                    >
                                                                        {displayName}
                                                                    </Typography>
                                                                </Box>
                                                                {!isReadOnly && !isPast &&
                                                                    <img
                                                                        ref={(el) => (triggerRefs.current[task.id || task.temp_id] = el)}
                                                                        onClick={() => toggleActions(task.id || task.temp_id, item)}
                                                                        src={icons?.iconMenuDots}
                                                                        alt='#'
                                                                        style={{ cursor: 'pointer', flexShrink: 0 }}
                                                                    />
                                                                }
                                                                <DropdownMenu isOpen={openDropdown === (task.id || task.temp_id)}>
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
                                                                            onClick={() => handleEditTargetMonth(task.id || task.temp_id)}
                                                                            iconSvg={icons?.pen2}
                                                                            disabled={isReadOnly}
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
                                                                            title='Sửa mục tiêu'
                                                                            className='btn-in-dropdown'
                                                                        />

                                                                        <ButtonIconText
                                                                            onClick={() => handleDeleteTargetMonth(task.id || task.temp_id)}
                                                                            iconSvg={icons?.trashBinMini}
                                                                            disabled={isReadOnly}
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
                                                                            title='Xoá'
                                                                            className='btn-in-dropdown'
                                                                        />
                                                                    </Box>
                                                                </DropdownMenu>
                                                            </Box>
                                                        );
                                                    })}
                                                </Box>
                                            ) : (
                                                <Box>
                                                    {!isReadOnly && !isPast &&
                                                        <Typography
                                                            className='task-title'
                                                            style={{
                                                                color: '#677383',
                                                                fontSize: '12px',
                                                            }}
                                                        >
                                                            {(hasYearlyObjectives && selectedTargetYearId) ? (
                                                                <>
                                                                    Bạn chưa tạo mục tiêu tháng.
                                                                    <Button
                                                                        disabled={disabled}
                                                                        style={{
                                                                            padding: '0',
                                                                            background: 'transparent',
                                                                            color: disabled ? '#CCCCCC' : '#005FAF',
                                                                            fontSize: '12px',
                                                                            fontWeight: '400',
                                                                            minWidth: 'unset',
                                                                            textTransform: 'capitalize',
                                                                            cursor: disabled ? 'not-allowed' : 'pointer',
                                                                            opacity: disabled ? 0.5 : 1,
                                                                        }}
                                                                        onClick={() =>
                                                                            !disabled && handleCreateNewTask(item)
                                                                        }
                                                                    >
                                                                        Tạo ngay
                                                                    </Button>
                                                                </>
                                                            ) : (
                                                                'Vui lòng tạo Mục tiêu năm trước.'
                                                            )}
                                                        </Typography>
                                                    }
                                                </Box>
                                            )}
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>
                    </Box>
                </Box>

                <Box ref={zoneBottomRef} className='zone-bottom'>
                    {/* Trường hợp chi tiết */}
                    {isReadOnly && (
                        <Box className='footer-right'>
                            <Button
                                style={{
                                    padding: '0',
                                    background: 'transparent',
                                    color: '#005FAF',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    minWidth: 'unset',
                                    textTransform: 'capitalize',
                                }}
                                onClick={handleClose}
                            >
                                Đóng
                            </Button>
                        </Box>
                    )}

                    {/* Tạo mới */}
                    {!isReadOnly && (
                        <Box className='footer-right'>
                            <Button
                                onClick={handCancel}
                                style={{
                                    padding: '0',
                                    background: 'transparent',
                                    color: '#005FAF',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    minWidth: 'unset',
                                    textTransform: 'capitalize',
                                }}
                            >
                                Đóng
                            </Button>

                            <ButtonContainer
                                onClick={onPreview}
                                disabled={isLoadingPreview || isLoadingSubmit}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: (isLoadingPreview || isLoadingSubmit) ? '#ccc' : '#005FAF' }}
                                style={{
                                    backgroundColor: '#fff',
                                    borderRadius: '50px',
                                    padding: '10px 24px',
                                    height: 'auto',
                                    border: `1px solid ${(isLoadingPreview || isLoadingSubmit) ? '#ccc' : '#005FAF'}`,
                                    cursor: (isLoadingPreview || isLoadingSubmit) ? 'not-allowed' : 'pointer',
                                }}
                                title={isLoadingPreview ? 'Đang tải...' : 'Xem tổng quan'}
                            />

                            <ButtonContainer
                                onClick={handleSaveObjective}
                                disabled={isLoadingSubmit}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: isLoadingSubmit ? '#ccc' : '#005FAF' }}
                                style={{
                                    backgroundColor: '#fff',
                                    borderRadius: '50px',
                                    padding: '10px 24px',
                                    height: 'auto',
                                    border: `1px solid ${isLoadingSubmit ? '#ccc' : '#005FAF'}`,
                                    cursor: isLoadingSubmit ? 'not-allowed' : 'pointer',
                                }}
                                title='Lưu'
                            />

                            <ButtonContainer
                                onClick={handSubmitRequest}
                                disabled={isLoadingSubmit}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 24px',
                                    height: 'auto',
                                    opacity: isLoadingSubmit ? 0.6 : 1,
                                    cursor: isLoadingSubmit ? 'not-allowed' : 'pointer',
                                }}
                                title='Trình hiệu lực'
                            />
                        </Box>
                    )}
                </Box>
            </Box>

            {/* Modal xác nhận xóa mục tiêu */}
            <CommonDialog
                open={openPopupDelete}
                onClose={setOpenPopupDelete}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDeleteMonthItem,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenPopupDelete,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn có muốn xóa mục tiêu này không?
                    </Typography>
                </Box>
            </CommonDialog>

            {openPopupEdit &&
                <PopupEditTargetMonth
                    openPopupEdit={openPopupEdit}
                    setOpenPopupEdit={setOpenPopupEdit}
                    monthInfoToEdit={monthInfoToEdit}
                    selectedTargetYearId={selectedTargetYearId}
                    handleEditMonthObjectiveInState={handleEditMonthObjectiveInState}
                />}

        </>
    );
}
