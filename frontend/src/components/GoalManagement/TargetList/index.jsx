import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useHistory } from 'react-router-dom';
import FilterTargetList from './FilterTargetList';
import ActionTargetList from './ActionTargetList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import _ from 'lodash';
import * as yup from 'yup';
import './index.scss';
import {
    createObjective,
    deleteTargetAction,
    getTargetListAction,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE, STATE } from '../constant';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { convertDataList } from '@constants/shared';
import PopupSelectYear from './PopupSelectYear';
import PopupConfirm1 from './PopupConfirm1';

// import TextFieldDefault from '@commons/TextFieldDefault';


export default function TargetList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const dispatch = useDispatch();
    const currentYear = new Date().getFullYear();
    const schema = yup.object().shape({
        yearlyGoal: yup
            .string()
            .required('Vui lòng nhập năm')
            .matches(/^\d{4}$/, 'Năm phải có 4 chữ số')
            .test('year-not-past', 'Dữ liệu năm không hợp lệ', (val) => {
                const n = Number(val);
                if (Number.isNaN(n)) return false;
                return n >= currentYear;
            }),
    });

    const {
        formState: { errors },
        handleSubmit,
        control,
        setValue: setFormValue,
        getValues,
        watch,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            yearlyGoal: String(currentYear),
        },
    });

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);

    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useToggle(false);
    const [openSelectYearModal, setOpenSelectYearModal] = useToggle(false);
    const [openConfirmModal1, setOpenConfirmModal1] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');

    // const [openNewTargetModal, setOpenNewTargetModal] = useToggle(false);


    // Hàm mở dialog chọn kỳ năm (khi click button "Thêm mới")
    const handleOpenSelectYear = () => {
        setOpenSelectYearModal(true);
    };

    // Hàm đóng dialog chọn kỳ năm
    const handleCloseSelectYear = () => {
        setOpenSelectYearModal(false);
    };

    // Hàm mở dialog xác nhận
    const handleOpenConfirm = () => {
        //todo check case
        setOpenConfirmModal1(true);
    };

    // Hàm đóng dialog xác nhận
    const handleCloseConfirm1 = () => {
        setOpenConfirmModal1(false);
    };

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        planningYear: '',
        status: '',
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    const totalDataTable = useSelector((state) => state?.targetList?.totalData);
    const targetList = useSelector((state) => state?.targetList?.targetList);
    const loading = useSelector((state) => state?.targetList?.status?.isLoading);
    const isLoadingGetList = useSelector((state) => state?.targetList?.status?.isLoadingGetList);
    const isLoadingClone = useSelector((state) => state?.targetList?.status?.isLoadingClone);
    const isLoadingCreateTarget = useSelector((state) => state?.targetList?.status?.isLoadingCreateTarget);

    const handleSearch = () => {
        if(page !== 1){
            setPage(1);
        }else{
            fetchDataList();
        }
    };

    const fetchDataList = ()=>{
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    year: searchParams.planningYear ? searchParams.planningYear.getFullYear() : '',
                    department_ids: searchParams.unit?.id
                        ? [Number(searchParams.unit?.id || '')]
                        : null,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                    // Thêm filter nâng cao
                    create_uid: Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                        ? searchParams.createUser.map(user => user.id)
                        : null,
                    from_date: 
                        searchParams.createDate && 
                        searchParams.createDate.length > 0 && 
                        searchParams.createDate[0]
                            ? searchParams.createDate[0].format('YYYY-MM-DD')
                            : null,
                    to_date: 
                        searchParams.createDate && 
                        searchParams.createDate.length > 1 && 
                        searchParams.createDate[1]
                            ? searchParams.createDate[1].format('YYYY-MM-DD')
                            : null,
                },
                page,
                limit,
            },
        };
        dispatch(getTargetListAction(params));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteTargetModal();
    };

    const cols = React.useMemo(() => columns(clickDeleteButton, targetList), [targetList]);

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';
                
                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    handleSearch();
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleSearch]);

    useEffect(() => {
        if(canSearchWithUnit){
            fetchDataList();
        }
    }, [page, limit, canSearchWithUnit]);

    useEffect(() => {
        if(canSearchWhenSelectOption){
            handleSearch();
        }
    }, [searchParams.unit, searchParams.status, searchParams.planningYear,]);

    useEffect(()=>{
        if(userInfo?.department_id){
            const newData = convertDataList([{id: userInfo?.department_id, code: userProfile?.department_code, name: userProfile?.department_name}]);
            setSearchParams({
                ...searchParams,
                unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
            });
            setCanSearchWithUnit(true);
        }
    },[userInfo?.department_id, userProfile?.department_code]);

    const renderMonthCell = (items = []) => {
        if (!Array.isArray(items) || items.length === 0) return <></>;
        return (
            <Box display={'flex'} flexDirection={'column'} className='month-cell'>
                {items.map((it) => (
                    <Typography key={it.id}>{it.title}</Typography>
                ))}
            </Box>
        );
    };

    const findParentIdByChildId = (data, childId) =>
        data.find((item) => item.children?.some((child) => child.id === childId))?.id || null;

    const getStateByRootId = (data, id) => {
        return data.find((item) => item.id === id)?.state || null;
    };

    function findParentId(tree, childId) {
        for (const parent of tree) {
            if (Array.isArray(parent.children)) {
            const found = parent.children.find(child => child.id === childId);
                if (found) {
                    return parent;
                }
            }
        }
        return null;
    }

    function findNodeById(tree, targetId) {
        for (const node of tree) {
            if (node.id === targetId) {
                return node;
            }
            if (node.children && node.children.length > 0) {
                const found = findNodeById(node.children, targetId);
                if (found) return found;
            }
        }
        return null;
    }

    const handleContinue = React.useMemo(
    () =>
        _.throttle((data) => {
        const callback = (id) => {
            history.push({
                pathname: `${PATH_ROUTE.createTarget}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.CREATE,
                    yearlyGoal: data?.yearlyGoal,
                    state: STATE.DRAFF,
                },
            });

            setOpenSelectYearModal(false);
            // setOpenNewTargetModal(false);

        };

        const params = {
            login: userInfo.login,
            params: {
                data: {
                    year: Number(data?.yearlyGoal),
                    department_id: userInfo.department_id,
                },
            },
        };
        dispatch(createObjective({ params, callback }));
        }, 2000, { trailing: false }),
    [] 
    );

    const handleClickRow = (id) => {
        const isValidItem = targetList?.find(item => item.id === id);
        if(isValidItem){
            history.push({
                    pathname: `${PATH_ROUTE.createTarget}/${id}`,
                    state: {
                        componentType: COMPONENT_TYPE.DETAIL,
                        state: getStateByRootId(targetList, id),
                    },
            });
        } else {
            if (targetList?.length <= 0) return;
            const nodeRootId = findParentIdByChildId(targetList, id);
            const version = findParentId(targetList, id)?.version;
            const year = findParentId(targetList, id)?.year;
            const state = findParentId(targetList, id)?.state;
            const item = findNodeById(targetList, id);

            history.push({
                pathname: `${PATH_ROUTE.createTarget}/${nodeRootId}`,
                state: {
                    componentType: COMPONENT_TYPE.TARGET_SUBMENU,
                    dataTargetSubmenu: { ...item, nodeRootId, version, year, state },
                    state: getStateByRootId(targetList, nodeRootId),
                },
            });
        }
    };

    const childrenColumns = React.useMemo(
        () => getChildrenColumns(renderMonthCell, handleClickRow),
        [targetList]
    );

    const handleConfirmDeleteTarget = () => {
        setOpenDeleteTargetModal();
        const params = {
            login: userInfo.login,
            params: {
                ids: [Number(itemIdToDelete)],
                model_env: DELETE_TYPE.TARGET_NODE,
            },
        };

        const callback = () => {
            handleSearch();
        };
        dispatch(deleteTargetAction({ params, callback }));
    };

    const handleYearBlur = (fieldName, value) => {
        const numericValue = Number(value);
        if (!Number.isNaN(numericValue) && numericValue < currentYear) {
            setFormValue(fieldName, currentYear);
        }
    };
    

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading || isLoadingClone || isLoadingGetList || isLoadingCreateTarget} />
            <FilterTargetList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionTargetList
                title='Danh sách mục tiêu'
                handAddNew={handleOpenSelectYear}
                // handAddNew={setOpenNewTargetModal}

            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                // isHasCheckbox={true}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                dataSource={targetList}
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
                styleScrollX={{
                    overflowX: 'auto',
                    overflowY: 'auto',
                    xl: { overflowX: 'hidden' },
                }}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            <PopupSelectYear
                open={openSelectYearModal}
                onClose={handleCloseSelectYear}
                onOpenConfirm={handleOpenConfirm}
            />

            <PopupConfirm1
                open={openConfirmModal1}
                onClose={handleCloseConfirm1}
            />

            {/* Modal theem mục tiêu */}
            {/* <CommonDialog
                open={openNewTargetModal}
                onClose={setOpenNewTargetModal}
                nameDialog='Năm lập mục tiêu'
                title=''
                maxWidth='sm'
                paddingTitle='40px 44px 0 44px'
                contentPadding='16px 44px'
                actionsPadding='0 24px 40px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Tiếp tục',
                    variant: 'contained',
                    onClick: handleSubmit(handleContinue),
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Đóng',
                    variant: 'outlined',
                    onClick: setOpenNewTargetModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <TextFieldDefault
                        title='Nhập năm'
                        control={control}
                        name='yearlyGoal'
                        value={watch('yearlyGoal')}
                        setValue={(val, fieldName) => setFormValue(fieldName, val)}
                        type='number'
                        inputProps={{
                            min: currentYear,
                        }}
                        maxLength={4}
                        handleOnBlur={handleYearBlur}
                        labelMarginBottom={8}
                        error={_.get(errors, 'yearlyGoal', '')}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '3px 16px',
                            height: 40,
                            minHeight: 40,
                        }}
                        titleWrapperStyle={{ marginBottom: 12 }}
                    />
                </Box>
            </CommonDialog> */}

            {/* Modal xác nhận xóa mục tiêu */}
            <CommonDialog
                open={openDeleteTargetModal}
                onClose={setOpenDeleteTargetModal}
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
                    onClick: setOpenDeleteTargetModal,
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
        </MainLayout>
    );
}
