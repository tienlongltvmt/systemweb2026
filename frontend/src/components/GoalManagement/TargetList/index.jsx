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
import TextFieldDefault from '@commons/TextFieldDefault';
import { icons } from '@assets/index';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import _ from 'lodash';
import * as yup from 'yup';

import './index.scss';
import {
    deleteTargetAction,
    getDetailTargetAction,
    getTargetListAction,
    getTargetMonth,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE } from '../constant';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';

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

    const dispatch = useDispatch();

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

    const handleTargetSubmenu = (item) => {
        const params = {
            login: userInfo.login,
            params: {
                objective_year_id: item?.id,
            },
        };
        dispatch(getTargetMonth(params));

        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                targetIdFromState: item.parent_type_id.id,
                activeFromTargetCode: '',
                componentType: COMPONENT_TYPE.TARGET_SUBMENU,
                dataTargetSubmenu: item,
            },
        });
    };

    const childrenColumns = React.useMemo(
        () => getChildrenColumns(renderMonthCell, handleTargetSubmenu),
        []
    );

    const handleContinue = (data) => {
        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                componentType: COMPONENT_TYPE.CREATE,
                yearlyGoal: data?.yearlyGoal,
            },
        });
        setOpenNewTargetModal(false);
    };

    const handExportExcell = () => {
        console.log('handExportExcell');
    };

    const handImportExcel = () => {
        console.log('handImportExcel');
    };

    const handleClickRow = (id) => {
        const params = {
            login: userInfo.login,
            id,
        };
        dispatch(getDetailTargetAction(params));

        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                targetIdFromState: id,
                activeFromTargetCode: '',
                componentType: COMPONENT_TYPE.DETAIL,
            },
        });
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
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading || isLoadingClone} />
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
                height={420}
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
