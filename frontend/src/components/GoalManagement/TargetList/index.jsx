import React, { useEffect, useState, useRef } from 'react';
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
import TextFieldDefault from '@commons/TextFieldDefault';
import { icons } from '@assets/index';
import useDynamicTableHeight from '@hook/useDynamicTableHeight';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import _ from 'lodash';
import * as yup from 'yup';

import './index.scss';
import {
    createObjective,
    deleteTargetAction,
    exportExcelTarget,
    getDetailTargetAction,
    getTargetListAction,
    getTargetMonth,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE, STATE } from '../constant';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { downloadExcelFile } from '../helper';
import { exportExcelApi } from '@services/apis/targetListApi';

export default function TargetList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();

    const currentYear = new Date().getFullYear();

    const schema = yup.object().shape({
        yearlyGoal: yup
            .string()
            .required('Vui lòng nhập năm')
            .matches(/^\d{4}$/, 'Năm phải có 4 chữ số')
            .test('year-not-past', 'Năm phải từ hiện tại trở đi', (val) => {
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

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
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

    console.log('selected, ', selected);

    const [openNewTargetModal, setOpenNewTargetModal] = useToggle(false);
    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        planningYear: new Date(new Date().getFullYear(), 0, 1),
        status: '',
    });

    const totalDataTable = useSelector((state) => state?.targetList?.totalData);
    const targetList = useSelector((state) => state?.targetList?.targetList);
    const loading = useSelector((state) => state?.targetList?.status?.isLoading);
    const isLoadingClone = useSelector((state) => state?.targetList?.status?.isLoadingClone);
    const isLoadingDetail = useSelector((state) => state?.targetList?.status.isLoadingDetail);

    const dispatch = useDispatch();

    // Ref để đo chiều cao footer thực tế
    const footerRef = useRef(null);

    // Sử dụng custom hook để tính toán chiều cao linh động cho table
    const dynamicTableHeight = useDynamicTableHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        filterHeight: 130, // Chiều cao của FilterTargetList
        actionHeight: 60, // Chiều cao của ActionTargetList
        paginationHeight: 52, // Chiều cao của CustomizePagination
        footerHeight: 100, // Fallback height nếu không đo được
        showFooter: true, // MainLayout có showFooter={true}
        footerRef: footerRef, // Ref để đo chiều cao footer thực tế
        //padding: 40,          // Padding tổng cộng (tăng để đảm bảo footer hiển thị)
        minHeight: 200, // Chiều cao tối thiểu
        // maxHeight: null,     // Không giới hạn chiều cao tối đa
    });

    const handleSearch = () => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    year: searchParams.planningYear.getFullYear(),
                    department_ids: searchParams.unit?.id
                        ? [String(searchParams.unit?.id || '')]
                        : null,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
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

    const cols = React.useMemo(() => columns(clickDeleteButton), []);

    useEffect(() => {
        handleSearch();
    }, []);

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

    const getRootElement = (data, id) => {
        return data.find((item) => item.id === id) || null;
    };

    const handleTargetSubmenu = (item) => {
        if (targetList?.length <= 0) return;
        const nodeRootId = findParentIdByChildId(targetList, item?.id);
        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                componentType: COMPONENT_TYPE.TARGET_SUBMENU,
                dataTargetSubmenu: { ...item, nodeRootId },
                state: getStateByRootId(targetList, nodeRootId),
            },
        });
    };

    const childrenColumns = React.useMemo(
        () => getChildrenColumns(renderMonthCell, handleTargetSubmenu),
        [targetList]
    );

    const handleContinue = (data) => {
        const callback = () => {
            history.push({
                pathname: PATH_ROUTE.createTarget,
                state: {
                    componentType: COMPONENT_TYPE.CREATE,
                    yearlyGoal: data?.yearlyGoal,
                    state: STATE.DRAFF,
                },
            });

            setOpenNewTargetModal(false);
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
    };

    const handExportExcell = () => {
        if (selected?.length <= 0) return;

        for (const element of selected) {
            const el = getRootElement(targetList, element);
            const fileName = `MucTieuCongViec_${el?.department_id?.code}_${el.year}`;
            const params = {
                login: userInfo.login,
                id: element,
            };
            try {
                dispatch(exportExcelTarget({ params, fileName }));
            } catch (error) {
                console.error('Lỗi khi tải file ', error);
            }
        }
        setSelected([]);
    };

    const handImportExcel = () => {
        // console.log('handImportExcel');
    };

    const handleClickRow = (id) => {
        const params = {
            login: userInfo.login,
            id,
        };

        const callback = () => {
            history.push({
                pathname: PATH_ROUTE.createTarget,
                state: {
                    componentType: COMPONENT_TYPE.DETAIL,
                    state: getStateByRootId(targetList, id),
                },
            });
        };

        dispatch(getDetailTargetAction({ params, callback }));
    };

    const handleConfirmDeleteTarget = () => {
        const params = {
            login: userInfo.login,
            params: {
                ids: [Number(itemIdToDelete)],
                model_env: DELETE_TYPE.TARGET_NODE,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeleteTargetModal();
        };
        dispatch(deleteTargetAction({ params, callback }));
    };

    return (
        <MainLayout showFooter={true} footerRef={footerRef}>
            <LoadingHelper openDialog={loading || isLoadingClone || isLoadingDetail} />
            <FilterTargetList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
            />

            <ActionTargetList
                title='Danh sách mục tiêu'
                handAddNew={setOpenNewTargetModal}
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={true}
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
                height={dynamicTableHeight}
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

            {/* Modal theem mục tiêu */}
            <CommonDialog
                open={openNewTargetModal}
                onClose={setOpenNewTargetModal}
                nameDialog='Năm lập kế hoạch'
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
            </CommonDialog>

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
