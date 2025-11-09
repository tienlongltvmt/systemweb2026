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
    } = props;

    const schema = Yup.object().shape({
        targetName: Yup.string().required('Tên mục tiêu là bắt buộc'),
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

    const [isOpenEditTargetPopup, setOpenEditTargetPopup] = useToggle();
    const [isOpenDeleteTargetPopup, setOpenDeleteTargetPopup] = useToggle();
    const [isSelectedTargetYear, setSelectedTargetYear] = useState();
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const childData = useSelector((state) => state?.targetList?.childData);
    
    // Ref để track displayData length trước đó
    const previousDisplayDataLengthRef = useRef(0);
    // Ref để track xem đã auto-select cho selectedTarget này chưa
    const hasAutoSelectedRef = useRef({});

    // Ưu tiên hiển thị data từ objectiveData state (khi đang tạo mới)
    // Nếu không có thì dùng childData từ Redux (khi view/edit existing)
    // Dùng useMemo để tránh re-calculate liên tục
    const displayData = React.useMemo(() => {
        // Kiểm tra xem có đang ở mode CREATE với objectiveData không
        const isCreateMode = objectiveData?.objective_years !== undefined && 
                            objectiveData?.objective_years !== null &&
                            objectiveData?.objective_years?.length > 0;
        
        let data;
        let source;
        
        if (isCreateMode) {
            // CREATE mode: filter objectiveData.objective_years theo selectedTarget
            data = objectiveData.objective_years
                .filter(year => !selectedTarget?.id || year.type_id === selectedTarget.id)
                .map(year => ({
                    id: year.temp_id || year.id,
                    year_objective_name: year.name,
                    year_objective_code: year.code,
                    type_id: year.type_id,
                    ...year
                }));
            source = 'objectiveData';
        } else {
            // EDIT/VIEW mode: dùng childData từ Redux (đã được load bởi getChildTarget API)
            data = childData;
            source = 'childData';
        }
        
        console.log('[NewAdditionList] displayData computed:', {
            selectedTargetId: selectedTarget?.id,
            dataLength: data?.length,
            source,
            isCreateMode,
            objectiveYearsLength: objectiveData?.objective_years?.length,
            childDataLength: childData?.length
        });
        
        return data;
    }, [objectiveData?.objective_years, childData, selectedTarget?.id]);

    const year_props = detailData?.year || '2025';
    
    // Track selectedTargetYearId changes để debug
    useEffect(() => {
        console.log('[NewAdditionList] selectedTargetYearId changed:', {
            selectedTargetYearId,
            isSelectedTargetYear: isSelectedTargetYear?.id,
            displayDataLength: displayData?.length
        });
    }, [selectedTargetYearId]);

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.TARGET_SUBMENU && dataTargetSubmenu?.id) {
            handleTargetClick(dataTargetSubmenu);
        }
    }, [dataTargetSubmenu]);
    
    // Reset hasAutoSelectedRef khi component unmount HOẶC khi recordId thay đổi
    useEffect(() => {
        return () => {
            hasAutoSelectedRef.current = {};
        };
    }, []);
    
    // Reset hasAutoSelectedRef khi recordId thay đổi (chuyển bản ghi)
    const previousRecordIdRef = useRef(recordId);
    useEffect(() => {
        if (previousRecordIdRef.current !== recordId && previousRecordIdRef.current !== undefined) {
            // Clear hasAutoSelectedRef để cho phép auto-select cho bản ghi mới
            hasAutoSelectedRef.current = {};
            // Reset previousSelectedTargetRef để trigger isNewTarget
            previousSelectedTargetRef.current = null;
        }
        previousRecordIdRef.current = recordId;
    }, [recordId]);
    
    // Reset hasAutoSelectedRef khi selectedTarget thay đổi (click chức năng nhiệm vụ mới)
    // Điều này cho phép auto-select lại ngay cả khi click qua lại giữa các chức năng nhiệm vụ
    useEffect(() => {
        if (selectedTarget?.id && previousSelectedTargetRef.current !== selectedTarget?.id) {
            // Xóa flag auto-select của target cũ để cho phép re-select
            if (previousSelectedTargetRef.current) {
                delete hasAutoSelectedRef.current[previousSelectedTargetRef.current];
            }
        }
    }, [selectedTarget?.id]);

    // Auto-select item đầu tiên khi click vào chức năng nhiệm vụ mới
    useEffect(() => {
        console.log('[NewAdditionList] useEffect triggered:', {
            selectedTargetId: selectedTarget?.id,
            previousTargetId: previousSelectedTargetRef.current,
            hasAutoSelected: hasAutoSelectedRef.current,
            displayDataLength: displayData?.length,
            childDataLength: childData?.length
        });
        
        // CHỈ auto-select khi có selectedTarget
        if (!selectedTarget?.id) {
            console.log('[NewAdditionList] No selectedTarget, skip');
            return;
        }
        
        // Kiểm tra xem có phải là chức năng nhiệm vụ mới không
        const isNewTarget = selectedTarget?.id !== previousSelectedTargetRef.current;
        
        // Kiểm tra xem đã auto-select cho selectedTarget này chưa
        const alreadyAutoSelected = hasAutoSelectedRef.current[selectedTarget?.id];
        
        console.log('[NewAdditionList] Checks:', { isNewTarget, alreadyAutoSelected });
        
        // CHỈ auto-select khi là target mới VÀ chưa từng auto-select
        if (isNewTarget && !alreadyAutoSelected) {
            // Cập nhật previousSelectedTargetRef NGAY để tránh trigger lại
            previousSelectedTargetRef.current = selectedTarget?.id;
            
            // Function để thử auto-select
            const tryAutoSelect = (attemptCount = 0) => {
                const currentData = displayData;
                console.log('[NewAdditionList] tryAutoSelect attempt', attemptCount, 'dataLength:', currentData?.length);
                
                if (currentData?.length > 0) {
                    // Có mục tiêu năm → Auto-select item đầu tiên
                    console.log('[NewAdditionList] Auto-selecting first item:', currentData[0]);
                    handleTargetClick(currentData[0]);
                    // Đánh dấu đã auto-select cho target này
                    hasAutoSelectedRef.current[selectedTarget?.id] = true;
                } else if (attemptCount < 10) {
                    // Retry sau 300ms nếu data chưa có (tăng lên 10 lần và 300ms)
                    console.log('[NewAdditionList] displayData empty, retry', attemptCount + 1);
                    setTimeout(() => tryAutoSelect(attemptCount + 1), 300);
                } else {
                    // Không có mục tiêu năm sau 10 lần thử → Reset selection
                    console.log('[NewAdditionList] No displayData after retries, reset selection');
                    onTargetClick?.(null);
                    hasAutoSelectedRef.current[selectedTarget?.id] = true;
                }
            };
            
            // Bắt đầu thử auto-select sau delay dài hơn để chờ API
            const timer = setTimeout(() => tryAutoSelect(), 300);
            
            return () => clearTimeout(timer);
        }
    }, [selectedTarget?.id]); // CHỈ depend on selectedTarget?.id, KHÔNG depend on displayData?.length để tránh re-trigger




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
                setDropdownPosition({
                    top: rect.bottom + window.scrollY,
                    left: rect.right - 160 + window.scrollX, // 160px là minWidth của dropdown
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

    // Component DropdownPortal để render dropdown ra ngoài DOM tree
    const DropdownPortal = ({ isOpen, position, children }) => {
        if (!isOpen) return null;
        if (typeof document === 'undefined' || !document.body) return null; //

        return ReactDOM.createPortal(
            <Box
                ref={dropdownRef}
                style={{
                    position: 'absolute',
                    top: position.top,
                    left: position.left,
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
                            maxHeight: '350px',
                            overflowY: 'auto',
                        }}
                    >
                        {displayData.map((item) => (
                            <Box
                                key={item.id}
                                className={`target-item ${selectedTargetYearId === item.id ? 'active' : ''}`}
                                onClick={() => handleTargetClick(item)}
                                style={{ cursor: 'pointer' }}
                                data-selected={selectedTargetYearId === item.id ? 'true' : 'false'}
                            >
                                <Typography
                                    style={{
                                        color: `${selectedTargetYearId === item.id ? '#1976d2' : '#000'}`,
                                        wordBreak: 'break-word'
                                    }}
                                >
                                    {item.year_objective_code} - {item.year_objective_name}
                                </Typography>

                                {/* Nẩn nếu là bản nháp */}
                                <Box className='g-action' onClick={(e) => e.stopPropagation()}>
                                    {!isReadOnly && !isYearObjectiveDisabled &&
                                        <img
                                            ref={(el) => (triggerRefs.current[item.id] = el)}
                                            onClick={() => toggleActions(item.id)}
                                            src={icons?.iconMenuDots}
                                            alt='#'
                                            style={{ cursor: 'pointer' }}
                                        />
                                    }
                                </Box>
                            </Box>
                        ))}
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

        </>
    );
}
