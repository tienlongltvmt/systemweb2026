import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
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
import { toastSuccess, toastFail } from '@commons/utils';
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
        targetYearly,
        deletedYearIds = [],
    } = props;

    const schema = Yup.object().shape({
        name: Yup.string()
                        .required('Mục tiêu là bắt buộc')
                        .max(255, 'Mục tiêu không được vượt quá 255 ký tự'),
        ratio: Yup.number()
                        .transform((value, originalValue) => {
                            return originalValue === '' ? undefined : value;
                        })
                        .typeError('Trọng số bắt buộc có giá trị là số')
                        .required('Trọng số là bắt buộc')
                        .min(0, 'Trọng số phải lớn hơn hoặc bằng 0')
                        .max(100, 'Trọng số không được vượt quá 100'),
        expect_result: Yup.string()
                        .required('Kết quả đạt được là bắt buộc')
                        .max(250, 'Kết quả đạt được không được vượt quá 250 ký tự'),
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
        defaultValues: { name: '', ratio: '', expect_result: '' },
    });
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const [openDropdown, setOpenDropdown] = useState(null);

    const dropdownRef = useRef(null);
    const triggerRefs = useRef({});
    const previousSelectedTargetRef = useRef(null);
    const hasAutoSelectedRef = useRef({}); // Track đã auto-select cho selectedTarget.id nào chưa
    const dropdownMenuRef = useRef(null);

    const [isShowAddForm, setShowAddForm] = useState(false);
    const [isOpenEditTargetPopup, setOpenEditTargetPopup] = useToggle();
    const [isOpenDeleteTargetPopup, setOpenDeleteTargetPopup] = useToggle();
    const [isOpenApplyMonthPopup, setOpenApplyMonthPopup] = useToggle();
    const [isSelectedTargetYear, setSelectedTargetYear] = useState();
    const [yearObjectiveIdForApply, setYearObjectiveIdForApply] = useState(null);
    const [tableMaxHeight, setTableMaxHeight] = useState(520);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const childDataRaw = useSelector((state) => state?.targetList?.childData);
    
    // Filter childData để loại bỏ các ID đã bị xóa
    const childData = React.useMemo(() => {
        if (!childDataRaw || !Array.isArray(childDataRaw)) return [];
        return childDataRaw.filter(item => !deletedYearIds.includes(item.id));
    }, [childDataRaw, deletedYearIds]);
    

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
            .filter(year => {
                // Filter các ID đã bị xóa (chỉ check ID thực, không phải temp_id)
                const yearId = year.temp_id || year.id;
                const realId = typeof yearId === 'number' ? yearId : null;
                return !realId || !deletedYearIds.includes(realId);
            })
            .map(year => ({
                id: year.temp_id || year.id,
                year_objective_name: year.name,
                year_objective_code: year.code,
                type_id: year.type_id,
                ...year
            }));
        
        // Kiểm tra xem có đang search không (targetYearly có giá trị)
        const isSearching = targetYearly && targetYearly.trim() !== '';
        
        if (isEditMode && objectiveDataFormatted.length === 0 && !isSearching) {
            // EDIT mode VÀ objectiveData rỗng VÀ KHÔNG đang search
            // → Fallback: Dùng childData từ API (đã được filter deletedYearIds)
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
            // Dùng objectiveData (ưu tiên, đã filter theo search và deletedYearIds)
            // Nếu đang search và không có kết quả, data sẽ là mảng rỗng []
            data = objectiveDataFormatted;
            source = isSearching ? 'objectiveData (filtered)' : 'objectiveData';
        }
        
        return data;
        }, [objectiveData?.objective_years, childData, selectedTarget?.id, recordId, targetYearly, deletedYearIds]);

    const year_props = detailData?.year || '2025';
    
    // Reset auto-select flag khi recordId thay đổi (chuyển bản ghi)
    const previousRecordIdRef = useRef(recordId);
    useEffect(() => {
        if (previousRecordIdRef.current !== recordId && previousRecordIdRef.current !== undefined) {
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
            delete hasAutoSelectedRef.current[previousTargetId];
        }
        previousSelectedTargetRef.current = targetId;
        
        const alreadyAutoSelected = hasAutoSelectedRef.current[targetId];
        
        // Nếu đã auto-select cho targetId này rồi → skip
        if (alreadyAutoSelected) {
            return;
        }
        
        // CHỈ xử lý khi displayData có giá trị (đã load xong)
        if (!displayData) {
            return; // Đang loading → chờ
        }
        
        if (displayData.length > 0) {
            // Có mục tiêu năm → Auto-select item đầu tiên NGAY
            handleTargetClick(displayData[0]);
            // Đánh dấu đã auto-select
            hasAutoSelectedRef.current[targetId] = true;
        } else {
            // Array rỗng → Đợi 1000ms để chắc chắn API đã trả về
            const timer = setTimeout(() => {
                // Sau 1000ms, nếu vẫn không có data → Chắc chắn không có mục tiêu năm
                onTargetClick?.(null);
                // Đánh dấu đã xử lý
                hasAutoSelectedRef.current[targetId] = true;
            }, 1000); // Tăng lên 1000ms để chờ API
            
            return () => clearTimeout(timer);
        }
    }, [selectedTarget?.id, displayData]); // Depend on displayData để tự động chạy khi data load




    const handleTargetClick = (target) => {
        if (!target) return;
        setSelectedTargetYear(target);
        // Thêm thông tin để phân biệt target mới/cũ
        onTargetClick?.(target);
    };

    const toggleActions = (itemId) => {
        const itemSelect = displayData.find(item => item.id === itemId) || '';
        setSelectedTargetYear(itemSelect);
        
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

    const handleOpenAddDialog = () => {
        setValue('name', '');
        setValue('ratio', '');
        setValue('expect_result', '');
        clearErrors();
        setShowAddForm(!isShowAddForm);
    };

    const handleAddTarget = (values) => {
        const { name, ratio, expect_result } = values;
        if (!name || !name.trim()) return;
        if (!selectedTarget?.id) return;
        
        // Validate tổng trọng số không vượt quá 100%
        const currentTotal = (objectiveData?.objective_years || [])
            .filter(year => year.type_id === selectedTarget.id)
            .reduce((sum, year) => sum + (Number(year.ratio) || 0), 0);
        
        // const newTotal = currentTotal + (Number(ratio) || 0);
        
        // if (newTotal > 100) {
        //     toastFail('Tổng trọng số vượt quá 100%');
        //     return;
        // }
        
        if (props.handleAddYearObjectiveToState) {
            const newYearObjective = {
                name: name,
                ratio: ratio,
                expect_result: expect_result || '',
                type_id: selectedTarget.id,
            };
            props.handleAddYearObjectiveToState(newYearObjective);
            setShowAddForm(false);
            setValue('name', '');
            setValue('ratio', '');
            setValue('expect_result', '');
            clearErrors();
        }
    };

    const handleEditTarget = (itemId) => {
        const dataEdit = displayData.find((item) => item.id === itemId);

        const { year_objective_name, name, ratio, expect_result } = dataEdit;
        setValue('name', year_objective_name || name);
        setValue('ratio', ratio);
        setValue('expect_result', expect_result || '');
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
        const baseTimestamp = Date.now();
        let currentSequence = existingMaxSequence;
        periodIds.forEach((periodId, index) => {
            currentSequence += 1;
            const monthObjectiveCode = generateMonthObjectiveCode(yearObjectiveCode, currentSequence);

            // Thêm mục tiêu tháng với temp_id duy nhất
            if (handleAddMonthObjectiveToState) {
                handleAddMonthObjectiveToState(
                    yearObjectiveIdForApply,
                    periodId,
                    {
                        name: yearObjectiveName, // Tên = tên mục tiêu năm
                        code: monthObjectiveCode,
                        temp_id: baseTimestamp + index, // Tạo temp_id duy nhất cho mỗi mục tiêu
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
    
    // Tính toán maxHeight động cho bảng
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
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 227;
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
    }, [componentType, isReadOnly]);
    
    // Component DropdownMenu để render dropdown trực tiếp trong target-item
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

    const onSubmitEdit = (values) => {
        const { name, ratio, expect_result } = values;
        if (!isSelectedTargetYear) return;
        
        // Validate tổng trọng số không vượt quá 100%
        const currentTotal = (objectiveData?.objective_years || [])
            .filter(year => year.type_id === selectedTarget.id && (year.temp_id || year.id) !== isSelectedTargetYear.id)
            .reduce((sum, year) => sum + (Number(year.ratio) || 0), 0);
        
        const newTotal = currentTotal + (Number(ratio) || 0);
        
        // if (newTotal > 100) {
        //     toastFail('Tổng trọng số vượt quá 100%');
        //     return;
        // }
        
        // Update vào state thay vì call API
        if (handleEditYearObjectiveInState) {
            handleEditYearObjectiveInState(isSelectedTargetYear.id, {
                name: name,
                year_objective_name: name,
                ratio: ratio,
                expect_result: expect_result
            });
            toastSuccess('Sửa mục tiêu năm thành công!');
            setOpenEditTargetPopup();
        } else {
            // Fallback: Logic cũ call API
            const params = {
                params: {
                    objective_year_id: isSelectedTargetYear?.id,
                    data: {
                        year_objective_name: name,
                        ratio: ratio,
                        expect_result: expect_result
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
                <Box className='list-target' style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {!isReadOnly && !isYearObjectiveDisabled && (
                        <>
                            <ButtonIconText
                                onClick={handleOpenAddDialog}
                                iconSvg={icons?.iconPlusBlue}
                                style={{
                                    alignItems: 'center',
                                    width: '100%',
                                    height: 'unset',
                                    padding: '8px 16px',
                                    background: '#E6F2FF',
                                    borderRadius: '50px',
                                    border: 'none',
                                    whiteSpace: 'nowrap',
                                    justifyContent: 'center',
                                    marginBottom: '16px',
                                    gap: '8px',
                                }}
                                styleTitle={{
                                    color: '#005FAF',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                }}
                                title='Thêm mục tiêu'
                            />
                            {isShowAddForm && (
                                <Box style={{
                                    position: 'absolute',
                                    top: '48px',
                                    left: 0,
                                    right: 0,
                                    backgroundColor: '#fff',
                                    padding: '16px',
                                    borderRadius: '8px',
                                    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                                    zIndex: 1000,
                                }}>
                                    <Typography style={{ fontWeight: 500, fontSize: '14px', marginBottom: '12px' }}>Thêm mục tiêu</Typography>
                                    <Box style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                                        <Box style={{ flex: 1 }}>
                                            <TextFieldDefault
                                                title='Mục tiêu'
                                                placeholder='Tên mục tiêu năm'
                                                control={control}
                                                name='name'
                                                require
                                                requireSignal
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
                                                error={_.get(errors, 'name', '')}
                                                value={getValues('name')}
                                            />
                                        </Box>
                                        <Box style={{ width: '150px' }}>
                                            <TextFieldDefault
                                                title='Trọng số %'
                                                placeholder='Nhập trọng số'
                                                control={control}
                                                type='number'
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
                                                    textAlign: 'center',
                                                }}
                                                inputProps={{
                                                    style: { textAlign: 'center' }
                                                }}
                                                maxDecimalPlaces={2}
                                                titleWrapperStyle={{ marginBottom: 8 }}
                                                error={_.get(errors, 'ratio', '')}
                                                value={getValues('ratio')}
                                            />
                                        </Box>
                                    </Box>
                                    <Box style={{ marginBottom: '16px' }}>
                                        <TextFieldDefault
                                            title='Kết quả cần đạt được'
                                            placeholder='Nhập kết quả cần đạt được'
                                            control={control}
                                            name='expect_result'
                                            multiline
                                            require
                                            requireSignal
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
                                    <Box style={{ display: 'flex', gap: '12px' }}>
                                        <ButtonContainer
                                            onClick={() => setShowAddForm(false)}
                                            styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#005FAF' }}
                                            style={{
                                                backgroundColor: '#fff',
                                                borderRadius: '50px',
                                                padding: '10px 24px',
                                                height: 'auto',
                                                border: '1px solid #005FAF',
                                                flex: 1,
                                            }}
                                            title='Hủy'
                                        />
                                        <ButtonContainer
                                            onClick={handleSubmit(handleAddTarget)}
                                            styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                                            style={{
                                                backgroundColor: '#005FAF',
                                                borderRadius: '50px',
                                                padding: '10px 24px',
                                                height: 'auto',
                                                flex: 1,
                                            }}
                                            title='Thêm'
                                        />
                                    </Box>
                                </Box>
                            )}
                        </>
                    )}
                    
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
                                ℹ️ Chỉ được chỉnh sửa mục tiêu kỳ kế hoạch trong chế độ này
                            </Typography>
                        </Box>
                    )}

                    {/* Bảng hiển thị mục tiêu năm */}
                    <Box style={{ width: '100%', flex: 1, overflow: 'auto', maxHeight: tableMaxHeight }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #E3E3E3' }}>
                                    <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '14px', fontWeight: '500', color: '#151515', position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 1 }}>Mục tiêu năm</th>
                                    <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '14px', fontWeight: '500', color: '#151515', width: '200px', position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 1 }}>Kết quả</th>
                                    <th style={{ padding: '12px 8px', textAlign: 'center', fontSize: '14px', fontWeight: '500', color: '#151515', width: '80px', position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 1 }}>Trọng số</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayData.map((item) => {
                                    const displayName = item.year_objective_name || item.name;
                                    const expectResult = item.expect_result || '-';
                                    const ratio = item.ratio || '-';
                                    const isActive = selectedTargetYearId === item.id;
                                    
                                    const truncateText = (text, maxLength = 50) => {
                                        if (!text || text === '-') return text;
                                        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
                                    };
                                    
                                    return (
                                        <tr
                                            key={item.id}
                                            onClick={() => handleTargetClick(item)}
                                            data-selected={isActive ? 'true' : 'false'}
                                            style={{
                                                cursor: 'pointer',
                                                backgroundColor: isActive ? '#E6F2FF' : 'transparent',
                                                borderBottom: '1px solid #F6F6F6',
                                                position: 'relative'
                                            }}
                                            className="hover-row"
                                        >
                                            <td style={{ padding: '12px 8px' }} title={displayName}>
                                                <p
                                                    style={{
                                                        fontSize: '14px',
                                                        fontWeight: '500' ,
                                                        color: 'black',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        wordBreak: 'break-word'
                                                    }}
                                                >
                                                    {truncateText(displayName)}
                                                </p>
                                            </td>
                                            <td style={{ 
                                              padding: '12px 8px',
                                               display:'flex',
                                               alignItems: 'center',
                                               gap: 16
                                              }} title={expectResult !== '-' ? expectResult : ''}>
                                                <p
                                                    style={{
                                                        fontSize: '14px',
                                                        fontWeight: '400',
                                                        color: '#151515',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        wordBreak: 'break-word'
                                                    }}
                                                >
                                                    {truncateText(expectResult)}
                                                </p>
                                            </td>
                                            <td style={{ padding: '12px 8px', textAlign: 'center' }} onClick={(e) => isActive && e.stopPropagation()}>
                                              <Typography
                                                className="ratio-text"
                                                style={{
                                                  fontSize: '14px',
                                                  fontWeight: '500',
                                                  color: '#151515'
                                                }}
                                              >
                                                {ratio !== '-' ? `${Math.round(ratio * 100) / 100}%` : '0%'}
                                              </Typography>
                                            </td>
                                            {/* Hover overlay button */}
                                                <div
                                                    className="hover-overlay-button"
                                                    style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        right: '20px',
                                                        transform: 'translateY(-50%)',
                                                        visibility: 'hidden',
                                                        pointerEvents: 'none',
                                                        zIndex: 10,
                                                        display: 'flex',
                                                        gap: 10
                                                    }}
                                                >
                                            {!item.applied_for_months && !isReadOnly && (
                                                    <ButtonIconText
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleApplicableMonth(item.id);
                                                        }}
                                                        style={{
                                                            alignItems: 'center',
                                                            width: '134px',
                                                            minWidth: '134px',
                                                            height: 'unset',
                                                            padding: '5px 14px',
                                                            background: 'rgb(230, 242, 255)',
                                                            borderRadius: '50px',
                                                            border: '1px solid #005FAF',
                                                            whiteSpace: 'nowrap',
                                                            pointerEvents: 'auto',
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
                                                  {
                                                    isYearObjectiveDisabled ?
                                                    null :
                                                    <Box style={{ display: 'flex', alignItems: 'center', position: 'relative', baclground: 'rgb(230, 242, 255)' }}>
                                                      <img
                                                        ref={(el) => (triggerRefs.current[item.id] = el)}
                                                        onClick={() => toggleActions(item.id)}
                                                        src={icons?.iconMenuDots}
                                                        alt='menu'
                                                        width={20}
                                                        height={20}
                                                        style={{ cursor: 'pointer', filter: 'brightness(0) saturate(100%) invert(28%) sepia(93%) saturate(1234%) hue-rotate(182deg) brightness(95%) contrast(101%)' }}
                                                      />
                                                      <DropdownMenu isOpen={openDropdown === item.id}>
                                                        <Box
                                                          style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            gap: '16px',
                                                            backgroundColor: '#fff',
                                                            borderRadius: '8px',
                                                            boxShadow: '0px 12px 40px 0px #0000001A',
                                                            padding: '16px',
                                                            minWidth: '120px'
                                                          }}
                                                        >
                                                          <ButtonIconText
                                                            onClick={() => handleEditTarget(item.id)}
                                                            iconSvg={icons?.pen2}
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
                                                            title='Sửa'
                                                            className='btn-in-dropdown'
                                                          />
                                                          <ButtonIconText
                                                              onClick={() => handleDeleteTarget(item.id)}
                                                              iconSvg={icons?.trashBinMini}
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
                                                              title='Xóa'
                                                              className='btn-in-dropdown'
                                                          />
                                                      </Box>
                                                  </DropdownMenu>
                                                    </Box>
                                                  }
                                          </div>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </Box>
                    
                    {/* Tổng trọng số */}
                    <Box style={{ 
                        marginTop: 'auto',
                        paddingTop: '16px',
                        borderTop: '1px solid #E3E3E3',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexShrink: 0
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
                            color: (() => {
                                const total = displayData.reduce((sum, item) => sum + (Number(item.ratio) || 0), 0);
                                return total !== 100 ? '#E53935' : '#151515';
                            })()
                        }}>
                            {Math.round(displayData.reduce((sum, item) => sum + (Number(item.ratio) || 0), 0) * 100) / 100}%
                        </Typography>
                    </Box>
                </Box>  
            ) : (
                <Box style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {!isReadOnly && !isYearObjectiveDisabled && selectedTarget?.id && (
                        <>
                            <ButtonIconText
                                onClick={handleOpenAddDialog}
                                iconSvg={icons?.iconPlusBlue}
                                style={{
                                    alignItems: 'center',
                                    width: '100%',
                                    height: 'unset',
                                    padding: '8px 16px',
                                    background: '#E6F2FF',
                                    borderRadius: '50px',
                                    border: 'none',
                                    whiteSpace: 'nowrap',
                                    justifyContent: 'center',
                                    marginBottom: '16px',
                                    gap: '8px',
                                }}
                                styleTitle={{
                                    color: '#005FAF',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                }}
                                title='Thêm mục tiêu'
                            />
                            {isShowAddForm && (
                                <Box style={{
                                    position: 'absolute',
                                    top: '48px',
                                    left: 0,
                                    right: 0,
                                    backgroundColor: '#fff',
                                    padding: '16px',
                                    borderRadius: '8px',
                                    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                                    zIndex: 1000,
                                }}>
                                    <Typography style={{ fontWeight: 500, fontSize: '14px', marginBottom: '12px' }}>Thêm mục tiêu</Typography>
                                    <Box style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                                        <Box style={{ flex: 1 }}>
                                            <TextFieldDefault
                                                title='Mục tiêu'
                                                placeholder='Tên mục tiêu năm'
                                                control={control}
                                                name='name'
                                                require
                                                requireSignal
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
                                                error={_.get(errors, 'name', '')}
                                                value={getValues('name')}
                                            />
                                        </Box>
                                        <Box style={{ width: '150px' }}>
                                            <TextFieldDefault
                                                title='Trọng số %'
                                                placeholder='Nhập trọng số'
                                                control={control}
                                                name='ratio'
                                                type='number'
                                                require
                                                requireSignal
                                                maxDecimalPlaces={2}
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
                                                    textAlign: 'center',
                                                }}
                                                inputProps={{
                                                    style: { textAlign: 'center' }
                                                }}
                                                titleWrapperStyle={{ marginBottom: 8 }}
                                                error={_.get(errors, 'ratio', '')}
                                                value={getValues('ratio')}
                                            />
                                        </Box>
                                    </Box>
                                    <Box style={{ marginBottom: '16px' }}>
                                        <TextFieldDefault
                                            title='Kết quả cần đạt được'
                                            placeholder='Nhập kết quả cần đạt được'
                                            control={control}
                                            name='expect_result'
                                            multiline
                                            rows={3}
                                            require
                                            requireSignal
                                            labelMarginBottom={8}
                                            maxLength={500}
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
                                    <Box style={{ display: 'flex', gap: '12px' }}>
                                        <ButtonContainer
                                            onClick={() => setShowAddForm(false)}
                                            styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#005FAF' }}
                                            style={{
                                                backgroundColor: '#fff',
                                                borderRadius: '50px',
                                                padding: '10px 24px',
                                                height: 'auto',
                                                border: '1px solid #005FAF',
                                                flex: 1,
                                            }}
                                            title='Hủy'
                                        />
                                        <ButtonContainer
                                            onClick={handleSubmit(handleAddTarget)}
                                            styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                                            style={{
                                                backgroundColor: '#005FAF',
                                                borderRadius: '50px',
                                                padding: '10px 24px',
                                                height: 'auto',
                                                flex: 1,
                                            }}
                                            title='Thêm'
                                        />
                                    </Box>
                                </Box>
                            )}
                        </>
                    )}
                    
                    <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '100px', flex: 1 }}>
                        <img
                            src={icons?.NullData}
                            alt='#'
                        />
                        <Typography style={{ marginTop: '18px', color: '#A8AFB8' }}>Chưa có dữ liệu, Vui lòng thêm mới Mục tiêu để tiếp tục</Typography>
                    </Box>
                    
                    {/* Tổng trọng số */}
                    <Box style={{ 
                        marginTop: 'auto',
                        paddingTop: '16px',
                        borderTop: '1px solid #E3E3E3',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexShrink: 0
                    }}>
                        <Typography style={{ fontSize: '14px', fontWeight: '500', color: '#151515' }}>
                            Tổng trọng số
                        </Typography>
                        <Typography style={{ fontSize: '14px', fontWeight: '600', color: '#E53935' }}>
                            0%
                        </Typography>
                    </Box>
                </Box>
            )}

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
                    <Box style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                        <Box style={{ flex: 1 }}>
                            <TextFieldDefault
                                title='Mục tiêu'
                                placeholder='Tên mục tiêu năm'
                                control={control}
                                name='name'
                                require
                                requireSignal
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
                                error={_.get(errors, 'name', '')}
                                value={getValues('name')}
                            />
                        </Box>
                        <Box style={{ width: '150px' }}>
                            <TextFieldDefault
                                title='Trọng số %'
                                placeholder='Nhập trọng số'
                                control={control}
                                name='ratio'
                                require
                                requireSignal
                                type='number'
                                maxDecimalPlaces={2}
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
                                    textAlign: 'center',
                                }}
                                inputProps={{
                                    style: { textAlign: 'center' }
                                }}
                                titleWrapperStyle={{ marginBottom: 8 }}
                                error={_.get(errors, 'ratio', '')}
                                value={getValues('ratio')}
                            />
                        </Box>
                    </Box>
                    <Box>
                        <TextFieldDefault
                            title='Kết quả cần đạt được'
                            placeholder='Nhập kết quả cần đạt được'
                            control={control}
                            require
                            requireSignal
                            name='expect_result'
                            multiline
                            rows={3}
                            labelMarginBottom={8}
                            maxLength={500}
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
