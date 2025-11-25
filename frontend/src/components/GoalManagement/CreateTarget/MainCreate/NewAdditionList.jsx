import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ReactDOM from 'react-dom';
import CommonDialog from '@newCommon/Dialog';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import useToggle from '@newCommon/useToggle';
import * as _ from 'lodash';
import { TextFieldDefault } from '@helpers/index';
import {
    addTargetTreeListAction,
    deleteTargetAction,
    getTargetMonth,
    getMonthlyPeriodList,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE } from '@components/GoalManagement/constant';
import { toastSuccess } from '@commons/utils';
import PopupApplicableMonth from './PopupApplicableMonth';

export default function NewAdditionList(props) {
    const {
        recordId,
        handleClickTargetYear,
        onTargetClick,
        selectedTarget = {},
        getChildTarget,
        componentType = COMPONENT_TYPE.DETAIL,
        isReadOnly,
        isYearObjectiveDisabled,
        dataTargetSubmenu,
        selectedTargetYearId,
        yearlyPeriodId,
        objectiveData,
        handleDeleteYearObjectiveFromState,
        handleEditYearObjectiveInState,
        handleAddMonthObjectiveToState,
        targetMonthList = [],
    } = props;

    const schema = Yup.object().shape({
        targetName: Yup.string()
                        .required('Tên mục tiêu là bắt buộc')
                        .max(255, 'Tên mục tiêu không được vượt quá 255 ký tự'),
    });

    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
        setValue,
        clearErrors,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { targetName: '' },
    });
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

    const dropdownRef = useRef(null);
    const triggerRefs = useRef({});
    const previousSelectedTargetRef = useRef(null);
    const hasAutoSelectedRef = useRef({}); // Track đã auto-select cho selectedTarget.id nào chưa

    const [isOpenEditTargetPopup, setOpenEditTargetPopup] = useToggle();
    const [isOpenDeleteTargetPopup, setOpenDeleteTargetPopup] = useToggle();
    const [isOpenApplyMonthPopup, setOpenApplyMonthPopup] = useToggle();
    const [isSelectedTargetYear, setSelectedTargetYear] = useState();
    const [yearObjectiveIdForApply, setYearObjectiveIdForApply] = useState(null);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const childData = useSelector((state) => state?.targetList?.childData);
    

    // Hiển thị data từ objectiveData (đã filter theo search) - ưu tiên objectiveData
    // Chỉ merge với childData khi objectiveData không đủ data
    const displayData = React.useMemo(() => {
        // EDIT mode: Có recordId VÀ childData đã load
        const isEditMode = recordId && childData && childData.length > 0;
        
        let data;
        let source;
        
        // LUÔN LUÔN ưu tiên objectiveData (đã filter theo search)
        const objectiveDataFormatted = (objectiveData?.objective_years || [])
            .filter(year => !selectedTarget?.id || year.type_id === selectedTarget.id)
            .map(year => ({
                id: year.temp_id || year.id,
                year_objective_name: year.name,
                year_objective_code: year.code,
                type_id: year.type_id,
                ...year
            }));
        
        if (isEditMode && objectiveDataFormatted.length === 0) {
            // EDIT mode VÀ objectiveData rỗng (search không có kết quả HOẶC chưa có data)
            // → Fallback: Dùng childData từ API
            data = childData
                .filter(item => !selectedTarget?.id || (item.type_id?.id || item.type_id) === selectedTarget.id)
                .map(item => ({
                    id: item.id,
                    year_objective_name: item.year_objective_name,
                    year_objective_code: item.year_objective_code,
                    type_id: item.type_id?.id || item.type_id,
                    ...item
                }));
            source = 'childData (fallback)';
        } else {
            // Dùng objectiveData (ưu tiên, đã filter theo search)
            data = objectiveDataFormatted;
            source = 'objectiveData';
        }
        
        console.log('[NewAdditionList] displayData computed:', {
            selectedTargetId: selectedTarget?.id,
            dataLength: data?.length,
            source,
            isEditMode,
            recordId,
            objectiveYearsLength: objectiveData?.objective_years?.length,
            childDataLength: childData?.length,
            objectiveDataFormattedLength: objectiveDataFormatted.length
        });
        
        return data;
    }, [objectiveData?.objective_years, childData, selectedTarget?.id, recordId]);

    const year_props = detailData?.year || '2025';
    
    // Reset auto-select flag khi recordId thay đổi (chuyển bản ghi)
    const previousRecordIdRef = useRef(recordId);
    useEffect(() => {
        if (previousRecordIdRef.current !== recordId && previousRecordIdRef.current !== undefined) {
            console.log('[NewAdditionList] Record changed, clearing auto-select flags');
            hasAutoSelectedRef.current = {}; // Clear all flags
            previousSelectedTargetRef.current = null;
        }
        previousRecordIdRef.current = recordId;
    }, [recordId]);
    
    // Scroll đến item khi selectedTargetYearId thay đổi (sau khi thêm mới hoặc search)
    useEffect(() => {
        if (selectedTargetYearId) {
            // Tìm element với data-selected="true"
            const selectedElement = document.querySelector('.target-item[data-selected="true"]');
            if (selectedElement) {
                selectedElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }, [selectedTargetYearId]);
    
    useEffect(() => {
        if (componentType === COMPONENT_TYPE.TARGET_SUBMENU && dataTargetSubmenu?.id) {
            handleTargetClick(dataTargetSubmenu);
        }
    }, [dataTargetSubmenu]);

    // AUTO-SELECT: Mục tiêu năm đầu tiên khi có data
    useEffect(() => {
        // CHỈ auto-select khi có selectedTarget
        if (!selectedTarget?.id) {
            return;
        }
        
        const targetId = selectedTarget.id;
        const previousTargetId = previousSelectedTargetRef.current;
        
        // Nếu chuyển sang chức năng nhiệm vụ KHÁC → Clear flag của target cũ
        if (previousTargetId && previousTargetId !== targetId) {
            console.log('[NewAdditionList] Switched target, clearing old flag:', previousTargetId);
            delete hasAutoSelectedRef.current[previousTargetId];
        }
        previousSelectedTargetRef.current = targetId;
        
        const alreadyAutoSelected = hasAutoSelectedRef.current[targetId];
        
        // Nếu đã auto-select cho targetId này rồi → skip
        if (alreadyAutoSelected) {
            console.log('[NewAdditionList] Already auto-selected for:', targetId);
            return;
        }
        
        // CHỈ xử lý khi displayData có giá trị (đã load xong)
        if (!displayData) {
            return; // Đang loading → chờ
        }
        
        if (displayData.length > 0) {
            // Có mục tiêu năm → Auto-select item đầu tiên NGAY
            console.log('[NewAdditionList] Auto-selecting first yearly objective:', displayData[0]);
            handleTargetClick(displayData[0]);
            // Đánh dấu đã auto-select
            hasAutoSelectedRef.current[targetId] = true;
        } else {
            // Array rỗng → Đợi 1000ms để chắc chắn API đã trả về
            const timer = setTimeout(() => {
                // Sau 1000ms, nếu vẫn không có data → Chắc chắn không có mục tiêu năm
                console.log('[NewAdditionList] No yearly objectives after waiting 1000ms, clearing selectedTargetYearId');
                onTargetClick?.(null);
                // Đánh dấu đã xử lý
                hasAutoSelectedRef.current[targetId] = true;
            }, 1000); // Tăng lên 1000ms để chờ API
            
            return () => clearTimeout(timer);
        }
    }, [selectedTarget?.id, displayData]); // Depend on displayData để tự động chạy khi data load




    const handleTargetClick = (target) => {
        if (!target) return;
        console.log('[NewAdditionList] handleTargetClick called:', {
            target,
            targetId: target.id,
            currentSelectedTargetYearId: selectedTargetYearId
        });
        setSelectedTargetYear(target);
        // Thêm thông tin để phân biệt target mới/cũ
        onTargetClick?.(target);
        console.log('[NewAdditionList] After callbacks, new selectedTargetYearId should be:', target.id);
    };

    const toggleActions = (itemId) => {
        const itemSelect = displayData.find(item => item.id === itemId) || '';
        setSelectedTargetYear(itemSelect);
        
        if (openDropdown === itemId) {
            setOpenDropdown(null);
        } else {
            const triggerElement = triggerRefs.current[itemId];
            if (!triggerElement) return;
            if (triggerElement) {
                const rect = triggerElement.getBoundingClientRect();
                
                // Lấy zoom/scale factor từ body để compensate
                const bodyZoom = parseFloat(document.body.style.zoom || '1');
                const bodyTransform = document.body.style.transform;
                let scaleFactor = 1;
                
                if (bodyZoom !== 1) {
                    // Chrome: Dùng zoom
                    scaleFactor = bodyZoom;
                } else if (bodyTransform && bodyTransform.includes('scale')) {
                    // Firefox: Dùng transform scale
                    const match = bodyTransform.match(/scale\(([\d.]+)\)/);
                    if (match) {
                        scaleFactor = parseFloat(match[1]);
                    }
                }
                
                // Compensate cho scale
                setDropdownPosition({
                    top: rect.bottom / scaleFactor,
                    left: (rect.right - 160) / scaleFactor,
                });
            }
            setOpenDropdown(itemId);
        }
    };

    const handleEditTarget = (itemId) => {
        const dataEdit = displayData.find((item) => item.id === itemId);

        const { year_objective_code, year_objective_name } = dataEdit;
        setValue('targetName', year_objective_name);
        setValue('targetId', itemId);

        //show popup
        setOpenEditTargetPopup();
        setOpenDropdown(null);
    };

    const handleDeleteTarget = (itemId) => {
        setValue('deleteId', itemId);
        // onDeleteTarget?.(itemId);
        setOpenDeleteTargetPopup();
        setOpenDropdown(null);
    };

    const handleApplicableMonth = (itemId) => {
        handleClickTargetYear?.(itemId);
        setYearObjectiveIdForApply(itemId);
        setOpenApplyMonthPopup();
        setOpenDropdown(null);
    };

    // Function sinh mã tự động cho mục tiêu tháng
    const generateMonthObjectiveCode = (yearCode, sequenceNumber) => {
        const paddedSequence = String(sequenceNumber).padStart(2, '0');
        return `${yearCode}.${paddedSequence}`;
    };

    // Callback khi user chọn xong các kỳ trong popup "Áp dụng kế hoạch"
    const handleApplyMonths = (periodIds) => {
        // Tìm mục tiêu năm hiện tại từ objectiveData
        const yearObjective = objectiveData.objective_years?.find(
            y => (y.temp_id || y.id) === yearObjectiveIdForApply
        );
        
        if (!yearObjective) {
            console.error('Year objective not found');
            return;
        }

        const yearObjectiveName = yearObjective.name;
        const yearObjectiveCode = yearObjective.code;

        // Tính sequence number max hiện tại trong TOÀN BỘ year objective
        const extractSequenceNumber = (code) => {
            const parts = code?.split('.');
            if (parts && parts.length >= 2) {
                return parseInt(parts[parts.length - 1], 10) || 0;
            }
            return 0;
        };

        const existingMaxSequence = (yearObjective.detail_data || []).reduce((max, period) => {
            const periodMax = (period.detail_data || []).reduce((innerMax, goal) => {
                const seq = extractSequenceNumber(goal.code);
                return seq > innerMax ? seq : innerMax;
            }, 0);
            return periodMax > max ? periodMax : max;
        }, 0);

        // Tạo mục tiêu tháng cho từng kỳ đã chọn
        let currentSequence = existingMaxSequence;
        periodIds.forEach(periodId => {
            currentSequence += 1;
            const monthObjectiveCode = generateMonthObjectiveCode(yearObjectiveCode, currentSequence);

            // Thêm mục tiêu tháng
            if (handleAddMonthObjectiveToState) {
                handleAddMonthObjectiveToState(
                    yearObjectiveIdForApply,
                    periodId,
                    {
                        name: yearObjectiveName, // Tên = tên mục tiêu năm
                        code: monthObjectiveCode,
                    }
                );
            }
        });

        // Set applied_for_months = true sau khi áp dụng kế hoạch
        if (handleEditYearObjectiveInState) {
            handleEditYearObjectiveInState(yearObjectiveIdForApply, {
                applied_for_months: true
            });
        }

        // Đóng popup
        setOpenApplyMonthPopup();
        toastSuccess(`Đã thêm mục tiêu vào ${periodIds.length} kỳ!`);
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
    
    // Close dropdown khi scroll trong list "Mục tiêu năm"
    useEffect(() => {
        if (!openDropdown) return;
        
        const handleScroll = () => {
            setOpenDropdown(null);
        };
        
        // Lắng nghe scroll event ở tất cả parent elements
        const scrollableContainer = document.querySelector('.list-target > div[style*="maxHeight"]');
        if (scrollableContainer) {
            scrollableContainer.addEventListener('scroll', handleScroll);
        }
        
        // Lắng nghe scroll event ở window (nếu scroll cả trang)
        window.addEventListener('scroll', handleScroll, true);
        
        return () => {
            if (scrollableContainer) {
                scrollableContainer.removeEventListener('scroll', handleScroll);
            }
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [openDropdown]);

    // Component DropdownPortal để render dropdown ra ngoài DOM tree
    const DropdownPortal = ({ isOpen, position, children }) => {
        if (!isOpen) return null;
        if (typeof document === 'undefined' || !document.body) return null; //

        return ReactDOM.createPortal(
            <Box
                ref={dropdownRef}
                style={{
                    position: 'fixed', // Dùng fixed thay vì absolute để tránh lỗi với zoom/scale
                    top: `${position.top}px`,
                    left: `${position.left}px`,
                    zIndex: 1000,
                }}
            >
                {children}
            </Box>,
            document.body
        );
    };

    const onSubmitEdit = (values) => {
        const { targetName } = values;
        if (!isSelectedTargetYear) return;
        
        // Update vào state thay vì call API
        if (handleEditYearObjectiveInState) {
            handleEditYearObjectiveInState(isSelectedTargetYear.id, {
                name: targetName,
                year_objective_name: targetName
            });
            toastSuccess('Sửa mục tiêu năm thành công!');
            setOpenEditTargetPopup();
        } else {
            // Fallback: Logic cũ call API
            const params = {
                params: {
                    objective_year_id: isSelectedTargetYear?.id,
                    data: {
                        year_objective_name: targetName,
                    },
                },
            };
            const callback = () => {
                toastSuccess('Sửa mục tiêu năm thành công!');
                getChildTarget(selectedTarget?.id);
                setOpenEditTargetPopup();
            };
            dispatch(addTargetTreeListAction({ params, callback }));
        }
    };

    const handleConfirmDeleteTarget = () => {
        const deleteId = getValues('deleteId');
        
        // Xóa khỏi state thay vì call API
        if (handleDeleteYearObjectiveFromState) {
            handleDeleteYearObjectiveFromState(deleteId);
            toastSuccess('Xóa mục tiêu năm thành công!');
            setOpenDeleteTargetPopup();
        } else {
            // Fallback: Logic cũ call API
            const params = {
                login: userInfo.login,
                params: {
                    ids: [Number(deleteId)],
                    model_env: DELETE_TYPE.TARGET_YEAR,
                },
            };
            const callback = () => {
                getChildTarget(selectedTarget?.id);
                setOpenDeleteTargetPopup();
            };
            dispatch(deleteTargetAction({ params, callback }));
        }
    };


    return (
        <>
            {displayData?.length > 0 ? (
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
                    
                    {/* Thông báo khi disabled */}
                    {isYearObjectiveDisabled && (
                        <Box
                            style={{
                                backgroundColor: '#FFF5E6',
                                border: '1px solid #FFD699',
                                borderRadius: '8px',
                                padding: '8px 12px',
                                marginBottom: '12px',
                            }}
                        >
                            <Typography
                                style={{
                                    fontSize: '12px',
                                    color: '#CC7A00',
                                    fontWeight: 500,
                                }}
                            >
                                ℹ️ Chỉ được chỉnh sửa mục tiêu tháng trong chế độ này
                            </Typography>
                        </Box>
                    )}

                    <Box
                        style={{
                            maxHeight: '550px', // Giảm xuống: 550 × 0.71 = 390px ở màn 1366
                            overflowY: 'auto',
                        }}
                    >
                        {displayData.map((item) => {
                            const displayName = item.year_objective_name || item.name;
                            const displayCode = item.year_objective_code || item.code;
                            const tooltipText = displayCode ? `${displayName} - ${displayCode}` : displayName;
                            
                            return (
                                <Box
                                    key={item.id}
                                    className={`target-item ${selectedTargetYearId === item.id ? 'active' : ''}`}
                                    onClick={() => handleTargetClick(item)}
                                    data-selected={selectedTargetYearId === item.id ? 'true' : 'false'}
                                    title={tooltipText}
                                >
                                    {/* Wrapper cho text để handle flex */}
                                    <Box style={{ flex: 1, minWidth: 0 }}>
                                        <Typography
                                            style={{
                                                color: `${selectedTargetYearId === item.id ? '#1976d2' : '#000'}`,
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

                                    {/* Icon action */}
                                    <Box className='g-action' onClick={(e) => e.stopPropagation()}>
                                        {/* Button Áp dụng kế hoạch - chỉ hiện nếu chưa áp dụng */}
                                        {!item.applied_for_months && !isReadOnly && (
                                            <ButtonIconText
                                                onClick={() => handleApplicableMonth(item.id)}
                                                style={{
                                                    alignItems: 'center',
                                                    width: '165px',
                                                    height: 'unset',
                                                    padding: '5px 14px',
                                                    background: 'transparent',
                                                    borderRadius: '50px',
                                                    border: '1px solid #005FAF',
                                                    whiteSpace: 'nowrap',
                                                }}
                                                styleTitle={{
                                                    color: '#005FAF',
                                                    fontSize: '12px',
                                                    fontWeight: '500',
                                                }}
                                                title='Áp dụng kế hoạch'
                                                className='btn-applicable-month'
                                            />
                                        )}
                                        {!isReadOnly && !isYearObjectiveDisabled &&
                                            <img
                                                ref={(el) => (triggerRefs.current[item.id] = el)}
                                                onClick={() => toggleActions(item.id)}
                                                src={icons?.iconMenuDots}
                                                alt='menu'
                                                style={{ cursor: 'pointer' }}
                                            />
                                        }
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            ) : <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '100px' }}>
                <img
                    src={icons?.NullData}
                    alt='#'
                />
                <Typography style={{ marginTop: '18px', color: '#A8AFB8' }}>Chưa có dữ liệu, Vui lòng thêm mới Mục tiêu để tiếp tục</Typography>
            </Box>}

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
                        <ButtonIconText
                            onClick={() => handleEditTarget(openDropdown)}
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
                            onClick={() => handleDeleteTarget(openDropdown)}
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
                )}
            </DropdownPortal>

            {/* Popup sửa mục tiêu năm */}
            <CommonDialog
                open={isOpenEditTargetPopup}
                onClose={setOpenEditTargetPopup}
                nameDialog='Sửa mục tiêu năm'
                title=''
                maxWidth='sm'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 28px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Lưu',
                    variant: 'contained',
                    onClick: handleSubmit(onSubmitEdit),
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: setOpenEditTargetPopup,
                    width: '128px',
                }}
            >
                <Box flex={1}>
                    <TextFieldDefault
                        title='Tên mục tiêu'
                        placeholder='Tên mục tiêu'
                        control={control}
                        name='targetName'
                        labelMarginBottom={8}
                        maxLength={255}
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
                        error={_.get(errors, 'targetName', '')}
                        value={getValues('targetName')}
                    />
                </Box>
            </CommonDialog>

            {/* Modal xác nhận xóa mục tiêu */}
            <CommonDialog
                open={isOpenDeleteTargetPopup}
                onClose={setOpenDeleteTargetPopup}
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
                    onClick: handleConfirmDeleteTarget,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeleteTargetPopup,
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

            {/* Popup Áp dụng kế hoạch */}
            <PopupApplicableMonth
                open={isOpenApplyMonthPopup}
                onClose={setOpenApplyMonthPopup}
                yearObjectiveId={yearObjectiveIdForApply}
                selectedTargetId={selectedTarget?.id}
                getChildTarget={getChildTarget}
                year={detailData?.year || '2025'}
                targetMonthList={targetMonthList}
                onApply={handleApplyMonths}
            />

        </>
    );
}
