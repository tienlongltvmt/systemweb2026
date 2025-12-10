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
    getNextPeriodAction,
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
import { getYearMonthFromPlanning, getYearMonthFromTermAndPlan } from '../helper';
import { convertDataList } from '@constants/shared';
import { checkCreatePlanApi, createNewVersionPlanApi } from '@services/apis/planListApi';
import { toastFail, toastSuccess } from '@commons/utils';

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
        planning: '', // Giữ để backward compatibility
        term: null, // Kỳ năm
        plan: null, // Kỳ kế hoạch khai báo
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
        // Lấy monthly_period_ids từ plan (có thể là array hoặc single object)
        let monthly_period_ids = null;
        if (searchParams.plan) {
            if (Array.isArray(searchParams.plan)) {
                // Nếu là array (multi-select)
                monthly_period_ids = searchParams.plan
                    .map(p => p?.id || p?.value)
                    .filter(id => id != null);
            } else {
                // Nếu là single object
                const planId = searchParams.plan?.id || searchParams.plan?.value;
                if (planId) {
                    monthly_period_ids = [planId];
                }
            }
        }

        // Lấy yearly_period_id từ term (kỳ năm)
        let yearly_period_id = null;
        if (searchParams.term) {
            const termId = searchParams.term?.id || searchParams.term?.value || null;
            if (termId) {
                yearly_period_id = termId;
            }
        }

        // Fallback về planning cũ nếu không có term/plan
        let year = null;
        let month = null;
        if (!searchParams.term && !searchParams.plan && searchParams.planning) {
            const result = getYearMonthFromPlanning(searchParams.planning);
            year = result.year;
            month = result.month;
        }

        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    // Dùng monthly_period_ids nếu có, ngược lại dùng year/month
                    ...(monthly_period_ids && monthly_period_ids.length > 0 
                        ? { monthly_period_ids } 
                        : (year && month ? { year, month } : {})),
                    // Truyền yearly_period_id khi chọn kỳ năm
                    ...(yearly_period_id ? { yearly_period_id } : {}),
                    state_list: searchParams?.status?.code
                        ? [String(searchParams.status.code)]
                        : null,
                    // Thêm filter nâng cao
                    create_uid: Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                        ? searchParams.createUser.map(user => user.id)
                        : null,
                    // from_date và to_date chỉ lấy từ createDate (ngày tạo)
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

    const handleClickUpgrade = async (row) => {
        const params = {
            login: userInfo.login,
            params: {
                department_id: row?.department_id?.id,
                monthly_period_id: row?.monthly_period_id?.id,
            }
        };

        try {
            const response = await checkCreatePlanApi(params);
            const result = response?.data?.result;

            if (result?.RESULT === 'ERROR') {
                toastFail(result?.MESSAGE || 'Có lỗi xảy ra');
                return;
            }

            const apiData = result?.DATA;
            const caseNum = apiData?.case;
            const caseType = apiData?.case_type;

            if (caseNum === 2 && caseType === 'can_upgrade') {
                const currentVersionData = apiData?.current_version_data;
                
                if (!currentVersionData) {
                    toastFail('Không tìm thấy thông tin phiên bản hiện tại');
                    return;
                }

                const oldVersion = currentVersionData.version || '';
                let newVersion = oldVersion;
                
                const versionMatch = oldVersion.match(/^(.+\.)(\d+)$/);
                if (versionMatch) {
                    const prefix = versionMatch[1];
                    const number = parseInt(versionMatch[2]);
                    newVersion = `${prefix}${String(number + 1).padStart(2, '0')}`;
                }

                const upgradeParams = {
                    login: userInfo.login,
                    id: currentVersionData.id,
                    params: {
                        code: currentVersionData.code,
                        name: currentVersionData.name,
                        version: newVersion
                    }
                };

                const upgradeResponse = await createNewVersionPlanApi(upgradeParams);
                
                if (upgradeResponse?.data?.result?.RESULT === 'SUCCESS') {
                    const newPlanId = upgradeResponse?.data?.result?.DATA?.record?.id;
                    toastSuccess('Tạo phiên bản mới thành công!');
                    
                    if (newPlanId) {
                        history.push({
                            pathname: `${PATH_ROUTE.createPlanConfig}/${newPlanId}`,
                            state: { componentType: COMPONENT_TYPE.EDIT }
                        });
                    }
                } else {
                    toastFail('Tạo phiên bản mới thất bại!');
                }
            } else {
                toastFail('Không thể nâng cấp kế hoạch này');
            }
        } catch (error) {
            console.error('Upgrade error:', error);
            toastFail('Có lỗi xảy ra khi nâng cấp kế hoạch');
        }
    };
    
    const handleClickCreateNewPeriod = (row) => {
        const getNextPeriodParams = {
            params: {
                login: userInfo.login,
                yearly_period_id: row?.yearly_period_id?.id,
                monthly_period_id: row?.monthly_period_id?.id,
                limit,
                page,
            },
            callback: async (nextMonthlyPeriodId) => {
                const checkParams = {
                    login: userInfo.login,
                    params: {
                        department_id: row?.department_id?.id,
                        monthly_period_id: nextMonthlyPeriodId,
                    }
                };

                try {
                    const response = await checkCreatePlanApi(checkParams);
                    const result = response?.data?.result;

                    if (result?.RESULT === 'ERROR') {
                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                        return;
                    }

                    const apiData = result?.DATA;
                    const caseNum = apiData?.case;
                    const caseType = apiData?.case_type;

                    if (caseNum === 3 && caseType === 'create') {
                        const planTime = row?.monthly_period_id?.description || '';
                        const rawDeptName = row?.department_id?.name || '';
                        const departmentName = rawDeptName.includes(' - ') 
                            ? rawDeptName.split(' - ').slice(1).join(' - ').trim()
                            : rawDeptName;
                        const departmentCode = row?.department_id?.code || '';
                        const monthlyPeriodName = row?.monthly_period_id?.description || '';
                        const yearlyPeriodName = row?.yearly_period_id?.description || '';
                        
                        const queryString = new URLSearchParams({
                            department_id: row?.department_id?.id,
                            monthly_period_id: nextMonthlyPeriodId,
                            department_name: departmentName,
                            department_code: departmentCode,
                            plan_time: planTime,
                            monthly_period_name: monthlyPeriodName,
                            yearly_period_name: yearlyPeriodName,
                        }).toString();
                        
                        history.push({
                            pathname: PATH_ROUTE.createPlanConfig,
                            search: `?${queryString}`,
                            state: { componentType: COMPONENT_TYPE.CREATE }
                        });
                    } else {
                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                    }
                } catch (error) {
                    console.error('Create new period error:', error);
                    toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                }
            },
            errorCallback: (errorMessage) => {
                toastFail(errorMessage);
            }
        };

        dispatch(getNextPeriodAction(getNextPeriodParams));
    };

    const cols = useMemo(() => columns(
        clickDeleteButton,
        handleClickEdit,
        planList,
        handleClickUpgrade,
        handleClickCreateNewPeriod,
    ), [planList]);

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
    }, [searchParams.unit, searchParams.status, searchParams.planning, searchParams.term, searchParams.plan]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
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
                        Bạn có muốn xóa kế hoạch này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
