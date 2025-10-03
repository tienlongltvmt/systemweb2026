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
import { COMPONENT_TYPE, DELETE_TYPE } from '@components/GoalManagement/constant';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingHelper } from '@helpers/index';
import { getUserInfoAruze } from '@commons/storage';
import {
    createRequestTarget,
    deleteTargetAction,
    getChildTargetAction,
    getTargetMonth,
    getTargetMonthFalse,
} from '@services/actions/targetList';
import { PATH_ROUTE } from '@constants/pathRoute';
import ReactDOM from 'react-dom';
import useToggle from '@newCommon/useToggle';
import CommonDialog from '@newCommon/Dialog';
import PopupEditTargetMonth from './PopupEditTargetMonth';


export default function MainCreate(props) {
    const {
        handleClickTargetYear,
        onSearchFunction,
        onLoadTargetMonthlyData,
        onCreateNewTask,
        listMissionFunction,
        isReadOnly,
        componentType,
        dataTargetSubmenu,
        filterVersionsRef,
        selectedTargetYearId,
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

    const [searchValue, setSearchValue] = useState('');
    const [targetYearly, setTargetYearly] = useState('');
    const [selectedTaskItem, setSelectedTaskItem] = useState(null);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const [openPopupDelete, setOpenPopupDelete] = useToggle('');
    const [idMonthItemToDelete, setIdMonthItemToDelete] = useState('');
    const [openPopupEdit, setOpenPopupEdit] = useToggle('');
    const [monthInfoToEdit, setMonthInfoToEdit] = useState('');

    const [selectedTarget, setSelectedTarget] = useState();
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const isLoadingChild = useSelector((state) => state?.targetList?.status.isLoadingChild);
    const childData = useSelector((state) => state?.targetList?.childData);
    const targetMonthList = useSelector((state) => state?.targetList?.targetMonthList);
    const targetObjectCaseAdd = useSelector((state) => state.targetList?.targetObjectCaseAdd);
    const cloneData = useSelector((state) => state.targetList?.cloneData);

   
    // Ref để đo chiều cao zone-bottom thực tế
    const zoneBottomRef = useRef(null);

    const handleSearch = () => {
        onSearchFunction?.(searchValue);
    };

    const handleSearchTargetYearly = () => {
        const recordId =
            componentType === COMPONENT_TYPE.CREATE
                ? targetObjectCaseAdd?.id
                : componentType === COMPONENT_TYPE.TARGET_SUBMENU
                ? dataTargetSubmenu?.nodeRootId
                : detailData?.id;
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    type_id: selectedTarget?.id,
                    keyword: targetYearly,
                    objective_id: recordId,
                },
            },
        };
        dispatch(getChildTargetAction(params));
    };

    const handleTargetClick = (target) => {
        onLoadTargetMonthlyData?.(target);
    };

    const handleCreateNewTask = (item) => {
        onCreateNewTask?.(item);
    };

    const getChildTarget = (subItemId) => {
        const recordId =
            componentType === COMPONENT_TYPE.CREATE
                ? targetObjectCaseAdd?.id
                : componentType === COMPONENT_TYPE.TARGET_SUBMENU
                ? dataTargetSubmenu?.nodeRootId
                : detailData?.id;

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    type_id: subItemId,
                    keyword: searchValue,
                    objective_id: recordId,
                },
            },
        };
        dispatch(getChildTargetAction(params));

        //reset targetMonth
        dispatch(getTargetMonthFalse(''));
    };

    // Handler cho TaskList khi click sub item
    const handleSubItemClick = (subItemId, subItemData) => {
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

    const handSave = () => {
        const targetId = componentType === COMPONENT_TYPE.CREATE ? targetObjectCaseAdd?.id : componentType === COMPONENT_TYPE.COPPY
            ? cloneData?.id
            : detailData?.id;

        const params = {
            login: userInfo.login,
            id: targetId,
        };

        const callback = (data) => {
             history.push(`${PATH_ROUTE.detailRequestNew}/${data}`);
        };
        
        dispatch(createRequestTarget({ params, callback }));
    };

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

    const toggleActions = (itemId, monthInfo) => {
        const targetMonthItem = monthInfo?.detailMonth?.find(item => item.id === itemId);
        setMonthInfoToEdit({...monthInfo, ...targetMonthItem });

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

    const handleEditTargetMonth =(monthId)=>{
        setOpenPopupEdit();
    };

    const handleDeleteTargetMonth =(monthId)=>{
        setIdMonthItemToDelete(monthId);
        setOpenPopupDelete();
    };

    const handleConfirmDeleteMonthItem = () => {
    const params = {
            login: userInfo.login,
            params: {
                ids: [Number(idMonthItemToDelete)],
                model_env: DELETE_TYPE.TARGET_MONTH,
            },
        };
        const callback = () => {
            dispatch(getTargetMonth(
                    {
                        login: userInfo.login,
                        params: {
                            objective_year_id: selectedTargetYearId,
                        },
                    }
                ));
            setOpenPopupDelete();
        };
        dispatch(deleteTargetAction({ params, callback }));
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
                                placeholder='Chức năng - Nhiệm vụ'
                                handleSearch={handleSearch}
                            />
                        </Box>
                        <Box className='list-func'>
                            <TaskList
                                dataSrc={listMissionFunction}
                                componentType={componentType}
                                selectedSubItemId={dataTargetSubmenu?.type_id?.id}
                                selectedParentId={dataTargetSubmenu?.parent_type_id?.id}
                                dataTargetSubmenu={dataTargetSubmenu}
                                onSubItemClick={handleSubItemClick}
                                footerRef={zoneBottomRef}
                                filterVersionsRef={filterVersionsRef}
                            />
                        </Box>
                    </Box>

                    <Box
                        className='wrap-goal'
                        style={{
                            background: targetMonthList?.length > 0 ? '#F6F6F6' : '#fff',
                            borderTopLeftRadius: '16px',
                            borderTopRightRadius: '16px',
                        }}
                    >
                        <Box
                            className='yearly-goal'
                            style={{
                                width: targetMonthList?.length > 0 ? '469px' : '100%',
                            }}
                        >
                            <Box className='search-crtl'>
                                <InputSearchOutline
                                    value={targetYearly}
                                    setValue={setTargetYearly}
                                    placeholder='Mục tiêu năm'
                                    handleSearch={handleSearchTargetYearly}
                                    disabled={!selectedTaskItem}
                                />
                            </Box>

                            {/* Nếu là bản nháp sẽ ẩn đi, hiển thị lại  chỉnh sửa*/}
                            {!isReadOnly && 
                                <AddNewTarget
                                    isReadOnly={isReadOnly}
                                    className={targetMonthList?.length > 0 ? 'with-monthly-goals' : ''}
                                    selectedTarget={selectedTarget}
                                    disabled={!selectedTaskItem}
                                    getChildTarget={getChildTarget}
                                    componentType={componentType}
                                />
                            }

                            <NewAdditionList
                                isReadOnly={isReadOnly}
                                handleClickTargetYear={handleClickTargetYear}
                                componentType={componentType}
                                listTarget={childData}
                                selectedTarget={selectedTarget}
                                onTargetClick={handleTargetClick}
                                getChildTarget={getChildTarget}
                                dataTargetSubmenu={dataTargetSubmenu}
                            />
                        </Box>

                        {targetMonthList?.length > 0 && Array.isArray(targetMonthList) && (
                            <Box className='monthly-goals'>
                                <Typography className='task-title' style={{ color: '#677383', fontWeight: '500', fontSize: '12px'}}>Mục tiêu tháng</Typography>
                                <Box className='wrap-month'>
                                    {targetMonthList.map((item) => {
                                        const { month } = item;
                                        const yearByDetail =
                                            componentType === COMPONENT_TYPE.CREATE
                                                ? targetObjectCaseAdd?.year
                                                : detailData?.year;
                                        const now = new Date();
                                        const currentMonth = now.getMonth(); // 0-based
                                        const currentYear = now.getFullYear();
                                        const isPast =
                                            Number(yearByDetail) < currentYear ||
                                            (Number(yearByDetail) === currentYear &&
                                                Number(month) - 1 < currentMonth);

                                        const disabled = isPast;
                                        return (
                                            <Box className='month-item' key={month}>
                                                <Box
                                                    display={'flex'}
                                                    alignItems={'center'}
                                                    justifyContent={'space-between'}
                                                    mb={3}
                                                >
                                                    <Typography
                                                        className='month-title'
                                                        style={{
                                                            fontWeight: '500',
                                                            color: '#151515',
                                                        }}
                                                    >
                                                        Tháng {item.month}
                                                    </Typography>
                                                    {!isReadOnly && !isPast && 
                                                        <Button
                                                            onClick={() => handleCreateNewTask(item)}
                                                            disabled={disabled || isReadOnly}
                                                            style={{
                                                                padding: '0',
                                                                background: 'transparent',
                                                                color: '#005FAF',
                                                                fontSize: '14px',
                                                                fontWeight: '500',
                                                                minWidth: 'unset',
                                                                textTransform: 'capitalize',
                                                                cursor: disabled ? 'none' : 'pointer',
                                                            }}
                                                        >
                                                            <img src={icons?.iconPlusBlue} alt='#' />
                                                        </Button>
                                                    }
                                                </Box>

                                                {item?.detailMonth?.length ? (
                                                    <Box
                                                        className='tasks'
                                                        display={'flex'}
                                                        flexDirection={'column'}
                                                        style={{
                                                            gap: '16px',
                                                            maxHeight: '400px',
                                                            overflowY: 'auto',
                                                        }}
                                                    >
                                                        {item?.detailMonth?.map((task) => (
                                                            <Box
                                                                className='task-item'
                                                                style={{ display:'flex', alignItems: 'start', justifyContent: 'space-between', gap: '5px'  }}
                                                                key={task.id}
                                                            >
                                                                <Typography
                                                                    className='task-title'
                                                                    style={{
                                                                        color: '#000000',
                                                                        display: '-webkit-box',
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: 'vertical',
                                                                        overflow: 'hidden'
                                                                    }}
                                                                    title={task.month_objective_name}
                                                                >
                                                                    {task.month_objective_name}
                                                                </Typography>
                                                               {!isReadOnly && !isPast && 
                                                                    <img
                                                                        ref={(el) => (triggerRefs.current[task.id] = el)}
                                                                        onClick={() => toggleActions(task.id, item)}
                                                                        src={icons?.iconMenuDots}
                                                                        alt='#'
                                                                        style={{ cursor: 'pointer' }}
                                                                    />
                                                                }

                                                                
                                                            </Box>
                                                        ))}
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
                                                                Bạn chưa tạo mục tiêu tháng.
                                                                <Button
                                                                    style={{
                                                                        padding: '0',
                                                                        background: 'transparent',
                                                                        color: '#005FAF',
                                                                        fontSize: '12px',
                                                                        fontWeight: '400',
                                                                        minWidth: 'unset',
                                                                        textTransform: 'capitalize',
                                                                        cursor: 'pointer',
                                                                    }}
                                                                    onClick={() =>
                                                                        handleCreateNewTask(item)
                                                                    }
                                                                >
                                                                    Tạo ngay
                                                                </Button>
                                                            </Typography>
                                                        }
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Box>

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
                                onClick={() => handleEditTargetMonth(openDropdown)}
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
                                onClick={() => handleDeleteTargetMonth(openDropdown)}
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
                                Hủy
                            </Button>

                            <ButtonContainer
                                onClick={handSave}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 24px',
                                    height: 'auto',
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
                />}

        </>
    );
}
