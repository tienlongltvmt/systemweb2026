import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography } from '@material-ui/core';
import FilterPerformanceList from './FilterPerformanceList';
import ActionPerformanceList from './ActionPerformanceList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import _ from 'lodash';
import './index.scss';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { commonApi } from '@services/apis/common';
import { getPerformanceListApi, deletePerformanceApi, getDetailPerformanceApi, checkCreatePerformanceApi } from '@services/apis/performanceReview';
import { getYearlyPeriodList, getMonthlyPeriodList, getReportPeriodList } from '@services/actions/requestAssign';
import { toastFail } from '@commons/utils';
import PopupCreatePerformance from './PopupCreatePerformance';
import { COMPONENT_TYPE } from '@constants/options';
import PopupConfirmCase2 from './PopupConfirmCase2';
import PopupWarningUnits from './PopupWarningUnits';

export default function PerformanceList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const dispatch = useDispatch();

    const {
        formState: { errors },
        handleSubmit,
        control,
        setValue: setFormValue,
        getValues,
        watch,
    } = useForm({
        defaultValues: {},
    });

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Đánh giá chỉ tiêu', path: PATH_ROUTE.performanceList },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    // Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);

    const [openDeleteModal, setOpenDeleteModal] = useToggle(false);
    const [openCreateModal, setOpenCreateModal] = useToggle(false);
    const [openConfirmCase2, setOpenConfirmCase2] = useToggle(false);
    const [openWarningPopup, setOpenWarningPopup] = useState(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [messageCase2, setMessageCase2] = useState('');
    const [warningData, setWarningData] = useState({
        unreportedUnits: [],
        reportedUnits: [],
    });
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        yearPeriod: null, // Kỳ năm
        planPeriod: null, // Kỳ kế hoạch
        reportPeriod: null, // Kỳ báo cáo
        status: null, // Trạng thái
        unit: null, // Đơn vị (advanced)
        createUser: [], // Người tạo (advanced) - multi select
        createDate: [], // Ngày tạo (advanced) - range
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    // Data from API
    const [performanceList, setPerformanceList] = useState([]);
    const [totalDataTable, setTotalDataTable] = useState(0);
    const [loading, setLoading] = useState(false);

    const handleSearch = () => {
        if (page !== 1) {
            setPage(1);
        } else {
            fetchDataList();
        }
    };

    const fetchDataList = async () => {
        setLoading(true);
        try {
            const filter_conditions = {};
            
            // Chỉ thêm vào filter_conditions nếu có giá trị
            if (searchParams.searchText) {
                filter_conditions.keyword = searchParams.searchText;
            }
            if (searchParams.reportPeriod?.id) {
                filter_conditions.report_period_ids = [Number(searchParams.reportPeriod.id)];
            }
            if (searchParams.yearPeriod?.id) {
                filter_conditions.yearly_period_id = Number(searchParams.yearPeriod.id);
            }
            if (searchParams.planPeriod?.id) {
                filter_conditions.monthly_period_id = [Number(searchParams.planPeriod.id)];
            }
            if (searchParams.unit?.id) {
                filter_conditions.department_ids = [Number(searchParams.unit.id)];
            }
            if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) {
                filter_conditions.create_uid = searchParams.createUser.map((user) => user.id);
            }
            if (searchParams.createDate && searchParams.createDate.length === 2 && searchParams.createDate[0] && searchParams.createDate[1]) {
                filter_conditions.from_date = searchParams.createDate[0].format('YYYY-MM-DD');
                filter_conditions.to_date = searchParams.createDate[1].format('YYYY-MM-DD');
            }
            if (searchParams.status?.code) {
                filter_conditions.state_list = [String(searchParams.status.code)];
            }

            const params = {
                login: userInfo.login,
                params: {
                    limit,
                    page,
                    filter_conditions,
                },
            };

            const response = await getPerformanceListApi(params);
            const records = response?.data?.result?.DATA?.records || [];
            const total = response?.data?.result?.DATA?.total_record || 0;
            
            setPerformanceList(records);
            setTotalDataTable(total);
        } catch (error) {
            console.error('Error fetching performance list:', error);
            setPerformanceList([]);
            setTotalDataTable(0);
        } finally {
            setLoading(false);
        }
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteModal();
    };

    const handleEditReport = async (event) => {
        const recordId = event?.id;
        if (!recordId) {
            console.error('No record ID found');
            return;
        }

        setLoading(true);
        try {
            const params = {
                login: userInfo.login,
                id: Number(recordId)
            };
            
            const response = await getDetailPerformanceApi(params);
            const detailData = response?.data?.result?.DATA;
            
            if (detailData) {
                history.push('/request/kpi-review', {
                    kpiReviewData: detailData,
                    caseType: COMPONENT_TYPE.EDIT
                });
            } else {
                console.error('No detail data found in response');
            }
        } catch (error) {
            console.error('Error fetching performance detail:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClickRow = (id, request_id, row) => {
        // TODO: Navigate to detail/preview page
        console.log('Click row:', row);
        history.push({
            pathname: `${PATH_ROUTE.kpiReview}/${id}`,
            state: {
                caseType: COMPONENT_TYPE.VIEW_DETAIL,
            },
        });
    };

    const handleCreateNewPeriod = (row) => {
        const department_id = row.department_id?.id;
        const department_name = row.department_id?.name;
        const department_code = row.department_id?.code;
        const report_period_id = row.report_period_id?.id;
        const monthly_period_id = row.monthly_period_id?.id;
        const monthly_period_code = row.monthly_period_id?.code;
        const yearly_period_id = row.yearly_period_id?.id;
        const yearly_period_year = row.yearly_period_id?.year;
        const yearly_period_year_description = row.yearly_period_id?.description;
        const monthly_period_description = row.monthly_period_id?.description;

        dispatch(
            getYearlyPeriodList(
                {
                    login: userInfo.login,
                    params: {
                        limit: limit,
                        page: page,
                        filter_conditions: { keyword: '', get_past: false }
                    },
                },
                (yearlyPeriodList) => {
                    if (!yearlyPeriodList?.records) {
                        toastFail('Không lấy được danh sách kỳ năm');
                        return;
                    }

                    const yearlyIndex = yearlyPeriodList.records.findIndex(item => item.id === yearly_period_id);
                    if (yearlyIndex === -1) {
                        toastFail('Không tìm thấy kỳ năm hiện tại');
                        return;
                    }

                    dispatch(
                        getMonthlyPeriodList(
                            { login: userInfo.login, params: { yearly_period_id } },
                            (monthlyPeriodList) => {
                                if (!monthlyPeriodList?.records) {
                                    toastFail('Không lấy được danh sách kỳ tháng');
                                    return;
                                }

                                const monthlyIndex = monthlyPeriodList.records.findIndex(item => item.id === monthly_period_id);
                                if (monthlyIndex === -1) {
                                    toastFail('Không tìm thấy kỳ tháng hiện tại');
                                    return;
                                }

                                dispatch(
                                    getReportPeriodList(
                                        { login: userInfo.login, params: { monthly_period_id } },
                                        (reportPeriodList) => {
                                            if (!reportPeriodList?.records) {
                                                toastFail('Không lấy được danh sách kỳ báo cáo');
                                                return;
                                            }

                                            const reportIndex = reportPeriodList.records.findIndex(item => item.id === report_period_id);
                                            if (reportIndex === -1) {
                                                toastFail('Không tìm thấy kỳ báo cáo hiện tại');
                                                return;
                                            }

                                            if (reportIndex < reportPeriodList.records.length - 1) {
                                                processCreatePerformance(
                                                    reportPeriodList.records[reportIndex + 1].id,
                                                    reportPeriodList.records[reportIndex + 1],
                                                    yearly_period_year,
                                                    monthly_period_code
                                                );
                                            } else if (monthlyIndex < monthlyPeriodList.records.length - 1) {
                                                const nextMonthly = monthlyPeriodList.records[monthlyIndex + 1];
                                                dispatch(
                                                    getReportPeriodList(
                                                        { login: userInfo.login, params: { monthly_period_id: nextMonthly.id } },
                                                        (nextReportList) => {
                                                            if (!nextReportList?.records?.length) {
                                                                toastFail('Không có kỳ báo cáo trong kỳ tháng tiếp theo');
                                                                return;
                                                            }
                                                            processCreatePerformance(
                                                                nextReportList.records[0].id,
                                                                nextReportList.records[0],
                                                                yearly_period_year,
                                                                nextMonthly?.code
                                                            );
                                                        }
                                                    )
                                                );
                                            } else if (yearlyIndex < yearlyPeriodList.records.length - 1) {
                                                const nextYearly = yearlyPeriodList.records[yearlyIndex + 1];
                                                dispatch(
                                                    getMonthlyPeriodList(
                                                        { login: userInfo.login, params: { yearly_period_id: nextYearly.id } },
                                                        (nextMonthlyList) => {
                                                            if (!nextMonthlyList?.records?.length) {
                                                                toastFail('Không có kỳ tháng trong kỳ năm tiếp theo');
                                                                return;
                                                            }
                                                            const firstMonthly = nextMonthlyList.records[0];
                                                            dispatch(
                                                                getReportPeriodList(
                                                                    { login: userInfo.login, params: { monthly_period_id: firstMonthly.id } },
                                                                    (finalReportList) => {
                                                                        if (!finalReportList?.records?.length) {
                                                                            toastFail('Không có kỳ báo cáo');
                                                                            return;
                                                                        }
                                                                        processCreatePerformance(
                                                                            finalReportList.records[0].id,
                                                                            finalReportList.records[0],
                                                                            nextYearly.year,
                                                                            firstMonthly?.code,
                                                                        );
                                                                    }
                                                                )
                                                            );
                                                        }
                                                    )
                                                );
                                            } else {
                                                toastFail('Không đủ điều kiện tạo đánh giá kỳ sau');
                                            }
                                        }
                                    )
                                );
                            }
                        )
                    );
                }
            )
        );

        const processCreatePerformance = async (targetReportPeriodId, reportPeriodData, yearValue, monthlyCode) => {
            try {
                setLoading(true);
                
                const formatDate = (date) => date?.replace(/-/g, '/');
                const nameEvaluation = `Đánh giá chỉ tiêu ${department_name} ${monthly_period_description}/${yearly_period_year_description}`;
                const codeEvaluation = `DGCT.${department_code}.${yearValue}.${String(monthlyCode).slice(-2).padStart(2, '0')}.${String(reportPeriodData?.sequence+1).slice(-2).padStart(2, '0')}`;
                
                const payload = {
                    params: {
                        department_id: department_id,
                        report_period_id: targetReportPeriodId,
                        name: nameEvaluation,
                        code: codeEvaluation
                    }
                };

                const response = await checkCreatePerformanceApi(payload);
                const result = response?.data?.result;

                if (result?.DATA?.case === 3 && result?.DATA?.case_type === 'error') {
                    const childDepartments = result?.DATA?.child_departments_reports_summary || [];
                    
                    const unreportedUnits = [];
                    const reportedUnits = [];

                    childDepartments.forEach(dept => {
                        if (dept.report_state === '') {
                            unreportedUnits.push({
                                name: dept.department_name
                            });
                        } else if (dept.report_state === 'sent') {
                            reportedUnits.push({
                                name: dept.department_name,
                                status: 'pending',
                                statusLabel: 'Chờ phê duyệt'
                            });
                        } else if (dept.report_state === 'approve') {
                            reportedUnits.push({
                                name: dept.department_name,
                                status: 'approved',
                                statusLabel: 'Đã duyệt'
                            });
                        }
                    });

                    setWarningData({
                        unreportedUnits,
                        reportedUnits
                    });
                    setOpenWarningPopup(true);
                    return;
                }

                if (result?.DATA?.case === 3 && result?.DATA?.case_type === 'create') {
                    const recordData = result?.DATA?.record_data;
                    const caseType = result?.DATA?.case_type;
                    history.push('/request/kpi-review', {
                        kpiReviewData: recordData,
                        caseType
                    });
                } else {
                    toastFail('Không đủ điều kiện tạo đánh giá kỳ sau');
                }
            } catch (error) {
                toastFail('Không đủ điều kiện tạo đánh giá kỳ sau');
            } finally {
                setLoading(false);
            }
        };
    };

    const cols = React.useMemo(
        () => columns(clickDeleteButton, performanceList, handleEditReport, handleCreateNewPeriod),
        [performanceList, handleEditReport]
    );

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
        if (canSearchWithUnit) {
            fetchDataList();
        }
    }, [page, limit, canSearchWithUnit]);

    useEffect(() => {
        if (canSearchWhenSelectOption) {
            handleSearch();
        }
    }, [searchParams.yearPeriod, searchParams.planPeriod, searchParams.reportPeriod, searchParams.status]);

    // Load default data khi vào trang lần đầu
    useEffect(() => {
        // Kích hoạt tìm kiếm khi vào trang
        setCanSearchWithUnit(true);
    }, []);

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterArreaEl = document.querySelector('.filter-arrea');
            const filterArreaHeight = filterArreaEl 
                ? filterArreaEl.getBoundingClientRect().height
                : 0;

            const headerActionEl = document.querySelector('.header-action');
            const headerActionHeight = headerActionEl
                ? headerActionEl.getBoundingClientRect().height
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
            const totalOffset = headerPageHeight + filterArreaHeight + headerActionHeight + footerHeight + paginationHeight;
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
        const filterArreaEl = document.querySelector('.filter-arrea');
        const headerActionEl = document.querySelector('.header-action');
        const footerEl = document.querySelector('.wrap-footer');
        const paginationEl = document.querySelector('.pagination-wrapper');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterArreaEl) {
            resizeObserver.observe(filterArreaEl);
        }
        if (headerActionEl) {
            resizeObserver.observe(headerActionEl);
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

    const handleConfirmDelete = async () => {
        setOpenDeleteModal();
        setLoading(true);
        try {
            const params = {
                login: userInfo.login,
                params: {
                    record_id: Number(itemIdToDelete),
                },
            };
            await deletePerformanceApi(params);
            
            // Refresh list after delete
            handleSearch();
        } catch (error) {
            console.error('Delete performance review error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddNew = () => {
        setOpenCreateModal(true);
    };

    const handleCloseCreateModal = () => {
        setOpenCreateModal(false);
    };

    const handleSubmitCreate = (data) => {
        const unitCode = data.block_code; // mã đơn vị
        const unitName = data.block_name; // tên đơn vị
        const planPeriod = data.monthly_period_name; // kỳ kế hoạch
        const yearPeriod = data.yearly_period_year; // năm
        // const reportPeriod = data.report_period_name; // kỳ báo cáo

        const message = `Đã tồn tại bảng Đánh giá chỉ tiêu của [${unitCode}] - ${unitName} kỳ ${planPeriod}/${yearPeriod}`;
        setMessageCase2(message);
        setOpenConfirmCase2();
        // TODO: Navigate to create/edit page with params
        // history.push({
        //     pathname: `${PATH_ROUTE.createPerformanceReview}/null`,
        //     search: `?report_period_id=${data.report_period_id}&block_id=${data.block_id}`,
        //     state: {
        //         componentType: 'CREATE',
        //         performanceInfo: data,
        //     },
        // });
    };

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading} />
            <FilterPerformanceList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionPerformanceList title='Danh sách bảng đánh giá chỉ tiêu' handAddNew={handleAddNew} />

            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    defaultCollapse
                    hideExpandIcon={true}
                    handleClickRow={handleClickRow}
                    selected={selected}
                    setSelected={setSelected}
                    columns={cols}
                    dataSource={performanceList}
                    checkboxHeaderAlign={'center'}
                    checkboxCellAlign={'center'}
                    checkboxHeaderWidth={'56px'}
                    checkboxCellWidth={'56px'}
                    checkboxHeaderStyle={{ padding: '0' }}
                    checkboxCellStyle={{ padding: '0' }}
                    height={maxHeight}
                    {...(Array.isArray(performanceList) &&
                        performanceList.length > 0 && {
                            styleScrollX: {
                                overflowX: 'auto',
                                overflowY: 'auto',
                                xl: { overflowX: 'auto' },
                            },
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

            {/* Popup tạo đánh giá mới */}
            <PopupCreatePerformance
                open={openCreateModal}
                onClose={handleCloseCreateModal}
                onSubmit={handleSubmitCreate}
            />

            <PopupConfirmCase2
                open={openConfirmCase2}
                messageCase2={messageCase2}
                onClose={setOpenConfirmCase2}
            />

            {/* Popup cảnh báo các đơn vị chưa báo cáo */}
            <PopupWarningUnits
                open={openWarningPopup}
                onClose={() => setOpenWarningPopup(false)}
                data={warningData}
            />

            {/* Modal xác nhận xóa */}
            <CommonDialog
                open={openDeleteModal}
                onClose={setOpenDeleteModal}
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
                        Bạn có muốn xóa bảng đánh giá này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
