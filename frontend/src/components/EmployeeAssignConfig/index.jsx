import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    deleteEmployeeAssignAction,
    getEmployeeAssignListAction,
    getYearlyPeriodListAction,
    getMonthlyPeriodListAction,
} from '@services/actions/employeeAssignConfig';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { useHistory } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import useToggle from '@newCommon/useToggle';
import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';
import { Box, Typography } from '@material-ui/core';
import { checkCreateEmployeeAssignApi, updateLatestEmployeeReportApi } from '@services/apis/employeeAssignConfigApi';
import { toastFail, toastSuccess } from '@commons/utils';
import ConfirmUpdateDialog from './ConfirmUpdateDialog';

import ConfirmEditDraft from './ConfirmEditDraft';

export default function EmployeeAssignConfigList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    // -------- Filter --------
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        term: null, // Kỳ năm
        plan: null, // Kỳ kế hoạch khai báo
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });

    // -------- Paging --------
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    // Table
    const [selected, setSelected] = useState([]);

    const totalDataTable = useSelector((state) => state?.employeeAssignConfig?.totalData);
    const employeeAssignList = useSelector((state) => state?.employeeAssignConfig?.employeeAssignList);
    const isLoadingSearch = useSelector((state) => state?.employeeAssignConfig?.status?.isLoading);

    // Handle click row
    const handleClickRow = (id) => {
        const isValidPlan = employeeAssignList?.find(item => item.id === id);
        if(isValidPlan){
            // Navigate to detail page
            history.push({
                pathname: `${PATH_ROUTE.createEmployeeAssignConfig}/${id}`,
            });
        }
    };

    const handleClickEdit = (id) => {
        // Navigate to detail page với edit mode
        const isValidPlan = employeeAssignList?.find(item => item.id === id);
        if(isValidPlan){
            // Navigate to detail page với query parameter edit=true để tự động vào edit mode
            history.push({
                pathname: `${PATH_ROUTE.createEmployeeAssignConfig}/${id}`,
                search: '?edit=true',
            });
        }
        // history.push({
        //     pathname: `${PATH_ROUTE.employeeAssignConfig}/${id}/edit`,
        // });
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
                monthly_period_ids = searchParams.plan
                    .map(p => p?.id || p?.value)
                    .filter(id => id != null);
            } else {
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

        // Lấy state_list từ status
        let state_list = null;
        if (searchParams.status) {
            const statusCode = searchParams.status?.code || searchParams.status;
            if (statusCode) {
                state_list = [String(statusCode)];
            }
        }

        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    monthly_period_ids: monthly_period_ids && monthly_period_ids.length > 0 ? monthly_period_ids : null,
                    yearly_period_id: yearly_period_id || null,
                    state_list: state_list,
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
        dispatch(getEmployeeAssignListAction(req));
    };

    const [openDeleteModal, setOpenDeleteModal] = useToggle();
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [openConfirmEditDraft, setOpenConfirmEditDraft] = useToggle();
    const [openConfirmUpdate, setOpenConfirmUpdate] = useToggle();
    const [savedUpgradeData, setSavedUpgradeData] = useState(null);
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    const handleConfirmDelete = () => {
        const params = {
            login: userInfo.login,
            params: {
                record_id: itemIdToDelete,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeleteModal();
        };
        dispatch(deleteEmployeeAssignAction(params, callback));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteModal();
    };

    const handleClickUpgrade = async (event) => {
        const departmentId = event.department_id?.id || '';
        const monthlyPeriodId = event.monthly_period_id?.id || '';
        const periodName = event.monthly_period_id?.description || '';
        const departmentName = event.department_id?.name || '';
        const yearlyPeriodName = event.yearly_period_id?.code || '';
        const yearlyPeriodId = event.yearly_period_id?.id || '';
        const planCode = event.monthly_period_id?.code || '';
        const termCode = event.yearly_period_id?.code || '';
        const monthlyPeriodDescription = event.monthly_period_id?.description || '';
        const yearlyPeriodDescription = event.yearly_period_id?.description || '';

        try {
            const response = await checkCreateEmployeeAssignApi({
                login: userInfo?.login,
                params: {
                    department_id: departmentId,
                    monthly_period_id: monthlyPeriodId,
                }
            });

            const result = response?.data?.result;
            const apiData = result?.DATA;

            // Xử lý upgrade_available = true
            if (apiData?.case === 1 && apiData?.record_id && apiData?.upgrade_available === true) {
                const versionCode = apiData?.lastest_kpi_assign?.version || '';
                setSavedUpgradeData({
                    recordId: apiData.record_id.id,
                    versionCode,
                    apiData
                });
                setOpenConfirmUpdate();
                return;
            }

            // Xử lý case 1: Đã có record_id với state 'draft'
            if (apiData?.case === 1 && apiData?.record_id) {
                const recordState = apiData?.record_id?.state || apiData?.record_id?.state_code;
                if (recordState === 'draft' || recordState === 0) {
                    // Lưu data và hiển thị popup xác nhận
                    setSavedUpgradeData({
                        recordId: apiData.record_id.id
                    });
                    setOpenConfirmEditDraft();
                    return;
                }
            }

            // Xử lý case 2: Tạo phiên bản mới
            if (apiData?.case === 2 && apiData?.current_version_data) {
                const kpiAssignId = apiData?.kpi_assign_id || apiData?.current_version_data?.kpi_assign_id;
                
                const queryParams = new URLSearchParams({
                    department_id: departmentId,
                    monthly_period_id: monthlyPeriodId,
                    isUpgrade: '1',
                });
                
                if (kpiAssignId) {
                    queryParams.append('kpi_assign_id', String(kpiAssignId));
                }
                if (periodName) {
                    queryParams.append('period_name', periodName);
                }
                if (departmentName) {
                    queryParams.append('department_name', departmentName);
                }
                if (yearlyPeriodName) {
                    queryParams.append('yearly_period_name', yearlyPeriodName);
                }
                if (yearlyPeriodId) {
                    queryParams.append('yearly_period_id', String(yearlyPeriodId));
                }
                if (planCode) {
                    queryParams.append('plan_code', planCode);
                }
                if (termCode) {
                    queryParams.append('term_code', termCode);
                }
                if (monthlyPeriodDescription) {
                    queryParams.append('monthly_period_description', monthlyPeriodDescription);
                }
                if (yearlyPeriodDescription) {
                    queryParams.append('yearly_period_description', yearlyPeriodDescription);
                }
                
                history.push({
                    pathname: PATH_ROUTE.createEmployeeAssignConfig,
                    search: `?${queryParams.toString()}`,
                });
            } else {
                toastFail('Không đủ điều kiện nâng cấp');
            }
        } catch (error) {
            console.error('Error:', error);
            toastFail('Không đủ điều kiện nâng cấp');
        }
    };

    const handleClickCreateNewPeriod = (event) => {
        const departmentId = event.department_id?.id || '';
        const currentMonthlyPeriodId = event.monthly_period_id?.id || '';
        const departmentName = event.department_id?.name || '';
        const yearlyPeriodId = event.yearly_period_id?.id || '';

        dispatch(getYearlyPeriodListAction(
            { login: userInfo?.login, params: {
                        limit: limit,
                        page: page,
                        filter_conditions: {
                            keyword: '',
                            get_past: false,
                        }
                    } },
            (yearlyPeriods, error) => {
                if (error || !yearlyPeriods) {
                    toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                    return;
                }

                const yearlyIndex = yearlyPeriods.findIndex(p => p.id === yearlyPeriodId);
                if (yearlyIndex === -1) {
                    toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                    return;
                }

                dispatch(getMonthlyPeriodListAction(
                    { login: userInfo?.login, params: { yearly_period_id: yearlyPeriodId } },
                    (monthlyPeriods, error) => {
                        if (error || !monthlyPeriods) {
                            toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                            return;
                        }

                        const monthlyIndex = monthlyPeriods.findIndex(p => p.id === currentMonthlyPeriodId);
                        if (monthlyIndex === -1) {
                            toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                            return;
                        }

                        let nextMonthlyPeriod;
                        let nextYearlyPeriod = yearlyPeriods[yearlyIndex];

                        if (monthlyIndex < monthlyPeriods.length - 1) {
                            nextMonthlyPeriod = monthlyPeriods[monthlyIndex + 1];
                        } else {
                            if (yearlyIndex === yearlyPeriods.length - 1) {
                                toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                                return;
                            }

                            nextYearlyPeriod = yearlyPeriods[yearlyIndex + 1];
                            dispatch(getMonthlyPeriodListAction(
                                { login: userInfo?.login, params: { yearly_period_id: nextYearlyPeriod.id } },
                                (nextMonthlyPeriods, error) => {
                                    if (error || !nextMonthlyPeriods || nextMonthlyPeriods.length === 0) {
                                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                                        return;
                                    }

                                    nextMonthlyPeriod = nextMonthlyPeriods[0];
                                    checkAndNavigate(departmentId, nextMonthlyPeriod, departmentName, nextYearlyPeriod, nextMonthlyPeriod.description, nextYearlyPeriod.description);
                                }
                            ));
                            return;
                        }

                        checkAndNavigate(departmentId, nextMonthlyPeriod, departmentName, nextYearlyPeriod, nextMonthlyPeriod.description, nextYearlyPeriod.description);
                    }
                ));
            }
        ));
    };

    const checkAndNavigate = async (departmentId, monthlyPeriod, departmentName, yearlyPeriod, monthlyPeriodDescription, yearlyPeriodDescription) => {
        try {
            const response = await checkCreateEmployeeAssignApi({
                login: userInfo?.login,
                params: {
                    department_id: departmentId,
                    monthly_period_id: monthlyPeriod.id,
                }
            });

            const result = response?.data?.result;
            const apiData = result?.DATA;

            if (apiData?.case === 3 && apiData?.kpi_assign_id) {
                const queryParams = new URLSearchParams({
                    kpi_assign_id: apiData.kpi_assign_id,
                    department_id: departmentId,
                    monthly_period_id: monthlyPeriod.id,
                });
                
                if (departmentName) {
                    queryParams.append('department_name', departmentName);
                }
                if (yearlyPeriod?.id) {
                    queryParams.append('yearly_period_id', String(yearlyPeriod.id));
                }
                if (monthlyPeriod?.description) {
                    queryParams.append('period_name', monthlyPeriod.description);
                }
                if (yearlyPeriod?.code) {
                    queryParams.append('yearly_period_name', yearlyPeriod.code);
                }
                if (monthlyPeriod?.code) {
                    queryParams.append('plan_code', monthlyPeriod.code);
                }
                if (yearlyPeriod?.code) {
                    queryParams.append('term_code', yearlyPeriod.code);
                }
                if (monthlyPeriodDescription) {
                    queryParams.append('monthly_period_description', monthlyPeriodDescription);
                }
                if (yearlyPeriodDescription) {
                    queryParams.append('yearly_period_description', yearlyPeriodDescription);
                }
                
                history.push({
                    pathname: PATH_ROUTE.createEmployeeAssignConfig,
                    search: `?${queryParams.toString()}`,
                });
            } else {
                toastFail('Không đủ điều kiện tạo bản ghi kỳ sau');
            }
        } catch (error) {
            toastFail('Không đủ điều kiện tạo bản ghi kỳ sau');
        }
    };

    const cols = useMemo(() => columns(
        clickDeleteButton,
        handleClickEdit,
        handleClickUpgrade,
        handleClickCreateNewPeriod,
        employeeAssignList
    ), [employeeAssignList]);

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

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterPlanCtrlEl = document.querySelector('.filter-plan-ctrl');
            const filterPlanCtrlHeight = filterPlanCtrlEl 
                ? filterPlanCtrlEl.getBoundingClientRect().height
                : 0;

            const wrapPlanActionsEl = document.querySelector('.wrap-plan-actions');
            const wrapPlanActionsHeight = wrapPlanActionsEl
                ? wrapPlanActionsEl.getBoundingClientRect().height
                : 0;

            const footerEl = document.querySelector('.wrap-footer');
            const footerHeight = footerEl
                ? footerEl.getBoundingClientRect().height
                : 0;

            const paginationEl = document.querySelector('.pagination-wrapper');
            const paginationHeight = paginationEl
                ? paginationEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + filterPlanCtrlHeight + wrapPlanActionsHeight + footerHeight + paginationHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 50;
            
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const filterPlanCtrlEl = document.querySelector('.filter-plan-ctrl');
        const wrapPlanActionsEl = document.querySelector('.wrap-plan-actions');
        const footerEl = document.querySelector('.wrap-footer');
        const paginationEl = document.querySelector('.pagination-wrapper');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterPlanCtrlEl) {
            resizeObserver.observe(filterPlanCtrlEl);
        }
        if (wrapPlanActionsEl) {
            resizeObserver.observe(wrapPlanActionsEl);
        }
        if (footerEl) {
            resizeObserver.observe(footerEl);
        }
        if (paginationEl) {
            resizeObserver.observe(paginationEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        if(canSearchWhenSelectOption){
            handleSearch();
        }
    }, [
        searchParams.unit, 
        searchParams.status, 
        searchParams.term, 
        searchParams.plan, 
        searchParams.createUser, 
        searchParams.createDate
    ]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Bảng phân bổ chỉ tiêu cá nhân', path: PATH_ROUTE.employeeAssignConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    return (
        <MainLayout showFooter>
            <LoadingHelper openDialog={isLoadingSearch} />
            <FilterPlan
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionsComponent />

            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    defaultCollapse
                    hideExpandIcon={true}
                    handleClickRow={handleClickRow}
                    isHasCheckbox={false}
                    selected={selected}
                    setSelected={setSelected}
                    columns={cols}
                    dataSource={employeeAssignList}
                    checkboxHeaderAlign='center'
                    checkboxCellAlign='center'
                    checkboxHeaderWidth='56px'
                    checkboxCellWidth='56px'
                    checkboxHeaderStyle={{ padding: 0 }}
                    checkboxCellStyle={{ padding: 0 }}
                    height={maxHeight}
                    {...(Array.isArray(employeeAssignList) && employeeAssignList.length > 0 && {
                      styleScrollX: {
                          overflowX: 'auto',
                          overflowY: 'auto',
                          xl: { overflowX: 'auto' },
                      }
                  })}
                />
            </Box>

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            <CommonDialog
                open={openDeleteModal}
                onClose={setOpenDeleteModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0 24px'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDelete,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeleteModal,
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
                        Bạn có muốn xóa bảng phân bổ chỉ tiêu cá nhân này không?
                    </Typography>
                </Box>
            </CommonDialog>

            <ConfirmEditDraft
                open={openConfirmEditDraft}
                onClose={() => {
                    setOpenConfirmEditDraft();
                    setSavedUpgradeData(null);
                }}
                onConfirm={() => {
                    setOpenConfirmEditDraft();
                    if (savedUpgradeData?.recordId) {
                        history.push(`${PATH_ROUTE.createEmployeeAssignConfig}/${savedUpgradeData.recordId}?edit=true`);
                    }
                    setSavedUpgradeData(null);
                }}
            />
            <ConfirmUpdateDialog
                open={openConfirmUpdate}
                versionCode={savedUpgradeData?.versionCode || ''}
                onClose={() => {
                    setOpenConfirmUpdate();
                    setSavedUpgradeData(null);
                }}
                onConfirm={async () => {
                    setOpenConfirmUpdate();
                    
                    try {
                        const recordId = savedUpgradeData?.recordId;
                        if (!recordId) {
                            toastFail('Không tìm thấy thông tin bản ghi');
                            return;
                        }

                        const updateParams = {
                            login: userInfo.login,
                            id: recordId,
                            params: {
                                lastest_kpi_assign_id: savedUpgradeData?.apiData?.lastest_kpi_assign?.id,
                            }
                        };

                        const updateRes = await updateLatestEmployeeReportApi(updateParams);

                        if (updateRes?.data?.result?.RESULT === 'SUCCESS') {
                            toastSuccess('Cập nhật thành công');
                            history.push(`${PATH_ROUTE.createEmployeeAssignConfig}/${recordId}?edit=true`);
                        } else {
                            toastFail(updateRes?.data?.result?.MESSAGE || 'Cập nhật thất bại');
                        }
                    } catch (error) {
                        toastFail('Đã có lỗi xảy ra');
                    } finally {
                        setSavedUpgradeData(null);
                    }
                }}
            />
        </MainLayout>
    );
}

