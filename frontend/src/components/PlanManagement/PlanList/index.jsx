import React, { useState, useEffect, useMemo, useCallback } from 'react';
import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    deletePlanAction,
    getPlanListAction,
} from '@services/actions/planList';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import useToggle from '@newCommon/useToggle';
import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';
import { Box, Typography } from '@material-ui/core';
import { getYearMonthFromPlanning } from '../helper';
import { convertDataList } from '@constants/shared';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const history = useHistory();

    // -------- Filter --------
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: '', // Bỏ default kỳ khai báo
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });

    // -------- Paging --------
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    // -------- Store selects --------

    // Table
    const childrenColumns = useMemo(() => getChildrenColumns(), []);
    const [selected, setSelected] = useState([]);

    const totalDataTable = useSelector((state) => state?.planList?.totalData);
    const planList = useSelector((state) => state?.planList?.planList);
    const isLoadingSearch = useSelector((state) => state?.planList?.status?.isLoading);
    const isLoadingAddPlan = useSelector((state) => state?.planList?.status?.isLoadingAddPlan);

    // Handle click row
    const handleClickRow = (id) => {
        const isValidPlan = planList?.find(item => item.id === id);
        if(isValidPlan){
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.VIEW_DETAIL,
                },
            });
        }
    };

    const handleClickEdit = (id) => {
        history.push({
            pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
            },
        });
    };

    const handleSearch = ()=> {
        if(page !== 1){
            setPage(1);
        }else{
            fetchDataList();
        }
    };

    const fetchDataList = () => {
        const { year, month } = getYearMonthFromPlanning(searchParams.planning);
        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    year,
                    month,
                    state_list: searchParams?.status?.code
                        ? [String(searchParams.status.code)]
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
        dispatch(getPlanListAction(req));
    };

    const [openDeletePlanModal, setOpenDeletePlanModal] = useToggle();
    const [itemIdToDelete, setItemIdToDelete] = useState('');

    const handleConfirmDeletePlan = () => {
        const params = {
            login: userInfo.login,
            params: {
                plan_id: itemIdToDelete,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeletePlanModal();
        };
        dispatch(deletePlanAction({ params, callback }));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeletePlanModal();
    };
    const cols = useMemo(() => columns(clickDeleteButton, handleClickEdit, planList), [planList]);

    const handExportExcell = () => {};

    const handImportExcel = () => {};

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

    // Call API lần đầu khi vào màn (không có filter default)
    useEffect(() => {
        fetchDataList();
    }, [page, limit]);

    useEffect(() => {
        if(canSearchWhenSelectOption){
            handleSearch();
        }
    }, [searchParams.unit, searchParams.status, searchParams.planning]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    // Bỏ logic search default theo đơn vị hiện tại
    // useEffect(()=>{
    //         if(userInfo?.department_id){
    //             const departmentData = {
    //                 id: userInfo?.department_id,
    //                 code: userProfile?.department_code,
    //                 name: userProfile?.department_name
    //             };
    //             const newData = convertDataList([departmentData]);
    //             setSearchParams({
    //                 ...searchParams,
    //                 unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
    //             });
    //             setCanSearchWithUnit(true);
    //         }
    // },[userInfo?.department_id, userProfile?.department_code]);

    return (
        <MainLayout showFooter>
            <LoadingHelper openDialog={isLoadingSearch || isLoadingAddPlan} />
            <FilterPlan
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionsComponent
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <CustomizedGroupTable
                defaultCollapse
                hideExpandIcon={true}
                handleClickRow={handleClickRow}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                dataSource={planList}
                checkboxHeaderAlign='center'
                checkboxCellAlign='center'
                checkboxHeaderWidth='56px'
                checkboxCellWidth='56px'
                checkboxHeaderStyle={{ padding: 0 }}
                checkboxCellStyle={{ padding: 0 }}
                {...(Array.isArray(planList) && planList.length > 0 && {
                  styleScrollX: {
                      overflowX: 'auto',
                      overflowY: 'auto',
                      xl: { overflowX: 'auto' },
                  }
              })}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            <CommonDialog
                open={openDeletePlanModal}
                onClose={setOpenDeletePlanModal}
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
                    onClick: handleConfirmDeletePlan,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeletePlanModal,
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
                        Bạn có muốn xóa công việc này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
