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
    applyWithMonthAction,
    deleteTargetAction,
    getTargetMonth,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE } from '@components/GoalManagement/constant';
import Checkbox from '@newCommon/Checkbox';
import { getFutureMonths } from '@components/GoalManagement/helper';
import { toastSuccess } from '@commons/utils';

export default function NewAdditionList(props) {
    const {
        handleClickTargetYear,
        onTargetClick,
        selectedTarget = {},
        getChildTarget,
        componentType = COMPONENT_TYPE.DETAIL,
        isReadOnly,
        dataTargetSubmenu,
        selectedTargetYearId,
    } = props;

    const schema = Yup.object().shape({
        targetCode: Yup.string().required('Mã mục tiêu là bắt buộc'),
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
        defaultValues: { targetCode: '', targetName: '' },
    });
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

    const dropdownRef = useRef(null);
    const triggerRefs = useRef({});
    const initializedRef = useRef(false);

    const [isOpenEditTargetPopup, setOpenEditTargetPopup] = useToggle();
    const [isOpenDeleteTargetPopup, setOpenDeleteTargetPopup] = useToggle();
    const [isOpenApplyMonthPopup, setOpenApplyMonthPopup] = useToggle();
    const [isSelectedTargetYear, setSelectedTargetYear] = useState();
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const childData = useSelector((state) => state?.targetList?.childData);

    const year_props = detailData?.year || '2025';

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.TARGET_SUBMENU && dataTargetSubmenu?.id) {
            handleTargetClick(dataTargetSubmenu);
        }
    }, [dataTargetSubmenu]);

    useEffect(() => {
        if (
            !initializedRef.current &&
            [COMPONENT_TYPE.EDIT, COMPONENT_TYPE.DETAIL].includes(componentType) &&
            childData?.length > 0
        ) {
            handleTargetClick(childData[0]);
            initializedRef.current = true;
        }
    }, [childData,]);



    useEffect(() => {
        if (isOpenApplyMonthPopup) {
            const initialMonths = initSelectedMonths(year_props);
            setSelectedMonths(initialMonths);

            const allSelected = Object.values(initialMonths).every((v) => v === true);
            setSelectAll(allSelected);
        }
    }, [isOpenApplyMonthPopup]);

    function isPastMonth(month, year) {
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();
        if (Number(year) < Number(currentYear)) return false;
        if (Number(year) === Number(currentYear) && Number(currentMonth) > month) return false;
        return true;
    }

    const initSelectedMonths = (year) => {
        const result = {};
        for (let month = 1; month <= 12; month++) {
            result[month] = isPastMonth(month, year);
        }
        return result;
    };

    const [selectedMonths, setSelectedMonths] = useState({});
    const [selectAll, setSelectAll] = useState(
        Object.values(selectedMonths).every((value) => value === true)
    );

    const handApplicableMonth = (itemId) => {
        handleClickTargetYear(itemId);
        setOpenApplyMonthPopup();
        setValue('applyMonthItemId', itemId);
    };

    const handleTargetClick = (target) => {
        if (!target) return;
        setSelectedTargetYear(target);
        // Thêm thông tin để phân biệt target mới/cũ
        onTargetClick?.(target);
    };

    const toggleActions = (itemId) => {
        const itemSelect = childData.find(item => item.id === itemId) || '';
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
        const dataEdit = childData.find((item) => item.id === itemId);

        const { year_objective_code, year_objective_name } = dataEdit;
        setValue('targetCode', year_objective_code);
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
    };

    const handleConfirmDeleteTarget = () => {
        const params = {
            login: userInfo.login,
            params: {
                ids: [Number(getValues('deleteId'))],
                model_env: DELETE_TYPE.TARGET_YEAR,
            },
        };
        const callback = () => {
            getChildTarget(selectedTarget?.id);
            setOpenDeleteTargetPopup();
        };
        dispatch(deleteTargetAction({ params, callback }));
    };

    const handleSelectAll = (checked) => {
        setSelectAll(checked);
        const newSelectedMonths = {};

        arrMonthInTheFuture.forEach(element => {
            newSelectedMonths[element] = checked;
        });
        setSelectedMonths(newSelectedMonths);
    };

    const handleSelectMonth = (month, checked) => {
        const newSelectedMonths = { ...selectedMonths, [month]: checked };
        setSelectedMonths(newSelectedMonths);

        // Kiểm tra xem có phải tất cả tháng đều được chọn không
        const allSelected = Object.values(newSelectedMonths).every((value) => value === true);
        setSelectAll(allSelected);
    };

    const handleConfirmApplicableMonth = () => {
        // Lấy danh sách các tháng đã được chọn
        const checkedMonths = Object.keys(selectedMonths)
            .filter((month) => selectedMonths[month])
            .map((month) => String(month));

        const params = {
            login: userInfo.login,
            params: {
                objective_year_id: getValues('applyMonthItemId'),
                months: checkedMonths,
            },
        };

        const callback = () => {
            setOpenApplyMonthPopup();
            const params = {
                login: userInfo.login,
                params: {
                    objective_year_id: getValues('applyMonthItemId'),
                },
            };
            getChildTarget(selectedTarget?.id);
            dispatch(getTargetMonth(params));
        };

        dispatch(applyWithMonthAction({ params, callback }));
    };

    const arrMonthInTheFuture = getFutureMonths(year_props) || [];

    return (
        <>
            {childData?.length > 0 ? (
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

                    <Box
                        style={{
                            maxHeight: '350px',
                            overflowY: 'auto',
                        }}
                    >
                        {childData.map((item) => (
                            <Box
                                key={item.id}
                                className={`target-item ${selectedTargetYearId === item.id ? 'active' : ''}`}
                                onClick={() => handleTargetClick(item)}
                                style={{ cursor: 'pointer' }}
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
                                    {/* todo btn này chỉ hiện nếu là target mới tạo */}
                                    {!item.applied_for_months && !isReadOnly && (
                                        <ButtonIconText
                                            onClick={() => handApplicableMonth(item.id)}
                                            style={{
                                                alignTtems: 'center',
                                                width: '115px',
                                                height: 'unset',
                                                padding: '5px 14px',
                                                background: 'transparent',
                                                borderRadius: '50px',
                                                border: '1px solid #005FAF',
                                            }}
                                            styleTitle={{
                                                color: '#005FAF',
                                                fontSize: '12px',
                                                fontWeight: '500',
                                            }}
                                            title='Áp dụng tháng'
                                            className='btn-applicable-month'
                                        />
                                    )}
                                    {!isReadOnly &&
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
                <Box>
                    <Box display={'flex'} alignItems={'start'} style={{ gap: '12px' }}>
                        <Box
                            style={{
                                maxWidth: '172px',
                                gap: '12px',
                            }}
                        >
                            <TextFieldDefault
                                title='Mã mục tiêu'
                                placeholder='Mã mục tiêu'
                                control={control}
                                name='targetCode'
                                labelMarginBottom={8}
                                error=''
                                disabled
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
                                value={getValues('targetCode')}
                            />
                        </Box>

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

            {/* Popup áp dụng tháng */}
            <CommonDialog
                open={isOpenApplyMonthPopup}
                onClose={setOpenApplyMonthPopup}
                nameDialog='Áp dụng tháng'
                title=''
                maxWidth='md'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 28px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Áp dụng',
                    variant: 'contained',
                    onClick: handleConfirmApplicableMonth,
                    width: '128px',
                    disabled: Object.values(selectedMonths).every((value) => value === false),
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: setOpenApplyMonthPopup,
                    width: '128px',
                }}
            >
                <Box>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 500,
                            marginBottom: '16px',
                        }}
                    >
                        Vui lòng chọn các tháng để áp dụng mục tiêu
                    </Typography>

                    <Box
                        className='wrap-checkbox-month'
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '7px',
                        }}
                    >
                        {/* Đặt "Chọn tất cả" ở cột đầu tiên để thẳng hàng với cột Tháng 1 */}
                        <Checkbox
                            checked={selectAll}
                            onChange={(e) => handleSelectAll(e.target.checked)}
                            showLabel={true}
                            label='Chọn tất cả'
                            labelStyle={{
                                fontSize: '16px',
                                color: '#151515',
                                fontWeight: 500,
                            }}
                            justifyContent='start'
                        />

                        {/* render 2 ô trống để giữ bố cục hàng đầu tiên */}
                        <span />
                        <span />

                        {Array.from({ length: 12 }, (_, index) => {
                            const month = index + 1;
                            return (
                                <Checkbox
                                    key={month}
                                    checked={selectedMonths[month]}
                                    onChange={(e) => handleSelectMonth(month, e.target.checked)}
                                    showLabel={true}
                                    disabled={arrMonthInTheFuture.includes(month) ? false : true}
                                    label={`Tháng ${month}`}
                                    labelStyle={{
                                        fontSize: '16px',
                                        color: '#151515',
                                        fontWeight: 500,
                                    }}
                                    justifyContent='start'
                                />
                            );
                        })}
                    </Box>
                </Box>
            </CommonDialog>
        </>
    );
}
