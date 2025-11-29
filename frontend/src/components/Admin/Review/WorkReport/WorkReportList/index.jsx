import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography } from '@material-ui/core';
import FilterWorkReportList from './FilterWorkReportList';
import ActionWorkReportList from './ActionWorkReportList';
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
import { getReportListApi, getReportDetailApi, deleteReportApi, checkCreateDepartmentReportApi, checkCreateEmployeeReportApi } from '@services/apis/workReport';
import PopupCreateWorkReport from './PopupCreateWorkReport';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';

export default function WorkReportList() {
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
                { label: 'MyEWG', path: '/home-page' },
                { label: 'Báo cáo công việc', path: PATH_ROUTE.workReportList },
                { label: 'Danh sách báo cáo công việc' },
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
    const [openConfirmEditModal, setOpenConfirmEditModal] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [editConfirmData, setEditConfirmData] = useState(null);

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        reportType: null, // Loại báo cáo
        yearPeriod: null, // Kỳ năm
        planPeriod: null, // Kỳ kế hoạch
        reportPeriod: null, // Kỳ báo cáo
        status: null, // Trạng thái (advanced)
        unit: null, // Đơn vị (advanced)
        createUser: [], // Người tạo (advanced) - multi select
        createDate: [], // Ngày tạo (advanced) - range
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    // Data from API
    const [workReportList, setWorkReportList] = useState([]);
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
                filter_conditions.yearly_period_ids = [Number(searchParams.yearPeriod.id)];
            }
            if (searchParams.planPeriod?.id) {
                filter_conditions.monthly_period_ids = [Number(searchParams.planPeriod.id)];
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
            if (searchParams.reportType?.code) {
                filter_conditions.report_type = searchParams.reportType.code;
            }

            const params = {
                login: userInfo.login,
                params: {
                    limit,
                    page,
                    filter_conditions,
                },
            };

            const response = await getReportListApi(params);
            const records = response?.data?.result?.DATA?.records || [];
            const total = response?.data?.result?.DATA?.total_record || 0;
            
            setWorkReportList(records);
            setTotalDataTable(total);
        } catch (error) {
            console.error('Error fetching work report list:', error);
            setWorkReportList([]);
            setTotalDataTable(0);
        } finally {
            setLoading(false);
        }
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteModal();
    };

    const handleEditReport = async (reportId) => {
        try {
            setLoading(true);
            console.log('Edit report ID:', reportId);

            // Gọi API get_detail
            const params = {
                login: userInfo.login,
                id: Number(reportId)
            };

            console.log('Get report detail API params:', params);
            const response = await getReportDetailApi(params);
            console.log('Get report detail response:', response);

            const result = response?.data?.result?.RESULT;

            if (result === 'ERROR') {
                const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra khi lấy thông tin báo cáo';
                toastFail(errorMessage);
                return;
            }

            if (result === 'SUCCESS') {
                const reportDetailData = response?.data?.result?.DATA;
                const reportType = reportDetailData?.report_type;

                console.log('Report type:', reportType);
                console.log('Report detail data:', reportDetailData);

                // Chuẩn bị dữ liệu để truyền sang màn hình edit
                const reportData = {
                    // Thông tin từ API detail
                    detailData: reportDetailData,
                    // Mapping công việc (đúng với cấu trúc get_detail)
                    workData: {
                        prev_period: reportDetailData?.requests_data?.prev_period || [],
                        current_period: reportDetailData?.requests_data?.current_period || [],
                        next_period: reportDetailData?.requests_data?.next_period || []
                    },
                    // Dữ liệu KPI từ get_detail (đã có actual_amount và note)
                    kpiData: reportDetailData?.kpi_data || {},
                    // Thông tin bổ sung từ response
                    kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                    kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                    // Thêm checkResponseData để tương thích với PersonalPerformanceReport
                    checkResponseData: {
                        kpi_data: reportDetailData?.kpi_data || {},
                        kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                        kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                        kpi_professional_percent: 0, // Không có trong get_detail, set default
                        kpi_personal_percent: 0,
                        kpi_management_percent: 0
                    },
                    // Thông tin form để edit (lấy từ đúng fields trong response)
                    formData: {
                        report_id: reportDetailData?.id,
                        report_type: reportType === 'employee' ? 'personal' : 'department',
                        report_period_id: reportDetailData?.report_period_id?.id,
                        employee_id: reportDetailData?.employee_id?.id,
                        department_id: reportDetailData?.department_id?.id || null,
                        employee_name: reportDetailData?.employee_id?.name,
                        employee_code: reportDetailData?.employee_id?.code,
                        department_name: reportDetailData?.department_id?.name
                    }
                };

                // Redirect tới màn hình edit tương ứng với report_type
                if (reportType === 'employee') {
                    // Báo cáo cá nhân - redirect tới personal-report với dữ liệu edit
                    history.push({
                        pathname: '/request/personal-report',
                        state: {
                            reportData: reportData,
                            isFromEdit: true,
                            editId: reportId
                        }
                    });
                } else if (reportType === 'department') {
                    // Báo cáo đơn vị - redirect tới department-report với dữ liệu edit
                    history.push({
                        pathname: '/request/department-report',
                        state: {
                            reportData: reportData,
                            isFromEdit: true,
                            editId: reportId
                        }
                    });
                } else {
                    toastFail('Loại báo cáo không được hỗ trợ');
                }
            }

        } catch (error) {
            console.error('Error getting report detail:', error);
            toastFail('Đã có lỗi xảy ra khi lấy thông tin báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const handleClickRow = async (id, request_id, row) => {
        try {
            setLoading(true);
            console.log('View detail report ID:', id);

            // Gọi API get_detail
            const params = {
                login: userInfo.login,
                id: Number(id)
            };

            console.log('Get report detail API params:', params);
            const response = await getReportDetailApi(params);
            console.log('Get report detail response:', response);

            const result = response?.data?.result?.RESULT;

            if (result === 'ERROR') {
                const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra khi lấy thông tin báo cáo';
                toastFail(errorMessage);
                return;
            }

            if (result === 'SUCCESS') {
                const reportDetailData = response?.data?.result?.DATA;
                const reportType = reportDetailData?.report_type;

                console.log('Report type:', reportType);
                console.log('Report detail data:', reportDetailData);

                // Chuẩn bị dữ liệu để truyền sang màn hình detail
                const reportData = {
                    // Thông tin từ API detail
                    detailData: reportDetailData,
                    // Mapping công việc (đúng với cấu trúc get_detail)
                    workData: {
                        prev_period: reportDetailData?.requests_data?.prev_period || [],
                        current_period: reportDetailData?.requests_data?.current_period || [],
                        next_period: reportDetailData?.requests_data?.next_period || []
                    },
                    // Dữ liệu KPI từ get_detail (đã có actual_amount và note)
                    kpiData: reportDetailData?.kpi_data || {},
                    // Thông tin bổ sung từ response
                    kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                    kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                    // Thêm checkResponseData để tương thích với PersonalPerformanceReport
                    checkResponseData: {
                        kpi_data: reportDetailData?.kpi_data || {},
                        kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                        kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                        kpi_professional_percent: 0, // Không có trong get_detail, set default
                        kpi_personal_percent: 0,
                        kpi_management_percent: 0
                    },
                    // Thông tin form để detail (lấy từ đúng fields trong response)
                    formData: {
                        report_id: reportDetailData?.id,
                        report_type: reportType === 'employee' ? 'personal' : 'department',
                        report_period_id: reportDetailData?.report_period_id?.id,
                        employee_id: reportDetailData?.employee_id?.id,
                        department_id: reportDetailData?.department_id?.id || null,
                        employee_name: reportDetailData?.employee_id?.name,
                        employee_code: reportDetailData?.employee_id?.code,
                        department_name: reportDetailData?.department_id?.name
                    }
                };

                // Redirect tới màn hình detail tương ứng với report_type
                if (reportType === 'employee') {
                    // Báo cáo cá nhân - redirect tới personal-report với dữ liệu detail
                    history.push({
                        pathname: '/request/personal-report',
                        state: {
                            reportData: reportData,
                            isFromDetail: true,
                            detailId: id
                        }
                    });
                } else if (reportType === 'department') {
                    // Báo cáo đơn vị - redirect tới department-report với dữ liệu detail
                    history.push({
                        pathname: '/request/department-report',
                        state: {
                            reportData: reportData,
                            isFromDetail: true,
                            detailId: id
                        }
                    });
                } else {
                    toastFail('Loại báo cáo không được hỗ trợ');
                }
            }

        } catch (error) {
            console.error('Error getting report detail:', error);
            toastFail('Đã có lỗi xảy ra khi lấy thông tin báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const cols = React.useMemo(
        () => columns(clickDeleteButton, workReportList, handleEditReport),
        [workReportList, handleEditReport]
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
    }, [searchParams.reportType, searchParams.yearPeriod, searchParams.planPeriod, searchParams.reportPeriod, searchParams.status]);

    // Load default year period (Năm 2025) khi vào trang lần đầu
    useEffect(() => {
        const loadDefaultYearPeriod = async () => {
            try {
                const payload = {
                    data: {
                        login: userInfo.login,
                        params: {
                            limit: 10,
                            page: 1,
                            filter_conditions: {
                                keyword: '',
                                get_past: false,
                            },
                        },
                    },
                    key: 'kpi.masterdata.yearly.period',
                    method: 'get_list',
                };
                const response = await commonApi(payload);
                const records = response?.data?.result?.DATA?.records || [];
                
                // Tìm record có year = 2025
                const year2025 = records.find(record => record.year === 2025);
                if (year2025) {
                    const defaultYearPeriod = {
                        id: year2025.id,
                        value: year2025.id,
                        label: `Năm ${year2025.year}`,
                        data: year2025,
                    };
                    setSearchParams(prev => ({
                        ...prev,
                        yearPeriod: defaultYearPeriod,
                    }));
                    // Kích hoạt tìm kiếm sau khi set năm mặc định
                    setCanSearchWithUnit(true);
                }
            } catch (error) {
                console.error('Error loading default year period:', error);
                // Vẫn cho phép tìm kiếm ngay cả khi load năm mặc định lỗi
                setCanSearchWithUnit(true);
            }
        };

        loadDefaultYearPeriod();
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
            await deleteReportApi(params);
            // Refresh list after delete
            handleSearch();
        } catch (error) {
            console.error('Delete report error:', error);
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

    const handleSubmitCreate = async (data) => {
        try {
            setLoading(true);

            // Chuẩn bị params cho API
            const apiParams = {
                login: userInfo.login,
                params: {
                    report_period_id: data.report_period_id,
                },
            };

            let res;

            // Gọi API tương ứng với loại báo cáo
            if (data.report_type === 'personal') {
                // Báo cáo cá nhân - gọi API check_create_employee_report
                apiParams.params.employee_id = data.employee_id;
                console.log('Check create employee report API params:', apiParams);
                res = await checkCreateEmployeeReportApi(apiParams);
            } else if (data.report_type === 'department') {
                // Báo cáo đơn vị - gọi API check_create_department_report
                apiParams.params.department_id = data.department_id;
                console.log('Check create department report API params:', apiParams);
                res = await checkCreateDepartmentReportApi(apiParams);
            }

            console.log('Check create report response:', res);

            // Kiểm tra response từ API
            const result = res?.data?.result?.RESULT;

            if (result === 'ERROR') {
                // Hiển thị thông báo lỗi và dừng logic
                const errorMessage = res?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra khi tạo báo cáo';
                toastFail(errorMessage);
                return;
            }

            if (result === 'SUCCESS') {
                // Lấy data từ response
                const responseData = res?.data?.result?.DATA;
                const caseValue = responseData?.case;

                // Kiểm tra case và xử lý tương ứng
                if (caseValue === 1) {
                    // Lưu data để sử dụng khi user confirm edit
                    setEditConfirmData({
                        recordId: responseData?.record_id?.id,
                        reportType: data.report_type
                    });
                    // Hiển thị modal xác nhận edit
                    setOpenConfirmEditModal(true);
                } else if (caseValue === 2) {
                    toastFail('Đã tồn tại bảng báo cáo Chờ duyệt!');
                } else if (caseValue === 3) {
                    // Đóng modal trước khi redirect
                    handleCloseCreateModal();

                    // Chuẩn bị dữ liệu để truyền sang màn hình báo cáo
                    const reportData = {
                        // Thông tin form
                        formData: data,
                        // Dữ liệu từ API check
                        checkResponseData: responseData,
                        // Mapping công việc theo yêu cầu
                        workData: {
                            prev_period: responseData?.requests_data?.prev_period || [],      // Công việc tồn đọng kỳ trước
                            current_period: responseData?.requests_data?.current_period || [], // Công việc kỳ này
                            next_period: responseData?.requests_data?.next_period || []       // Công việc kỳ sau
                        },
                        // Dữ liệu KPI
                        kpiData: responseData?.kpi_data || {},
                        // Thông tin bổ sung
                        kpi_assign_target_id: responseData?.kpi_assign_target_id,
                        kpi_assign_employee_id: responseData?.kpi_assign_employee_id
                    };

                    // Redirect tới màn hình tương ứng với dữ liệu
                    if (data.report_type === 'personal') {
                        // Báo cáo cá nhân - redirect tới personal-report
                        history.push({
                            pathname: '/request/personal-report',
                            state: {
                                reportData: reportData,
                                isFromCreate: true
                            }
                        });
                    } else if (data.report_type === 'department') {
                        // Báo cáo đơn vị - redirect tới department-report
                        history.push({
                            pathname: '/request/department-report',
                            state: {
                                reportData: reportData,
                                isFromCreate: true
                            }
                        });
                    }
                }
            }

        } catch (error) {
            console.error('Error checking create report:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmEdit = async () => {
        setOpenConfirmEditModal(false);

        if (editConfirmData?.recordId) {
            // Gọi handleEditReport với record ID từ response
            await handleEditReport(editConfirmData.recordId);
        }

        // Reset data
        setEditConfirmData(null);
    };

    const handleCancelEdit = () => {
        setOpenConfirmEditModal(false);
        setEditConfirmData(null);
        // Đóng popup create modal
        handleCloseCreateModal();
    };

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading} />
            <FilterWorkReportList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionWorkReportList title='Danh sách báo cáo công việc' handAddNew={handleAddNew} />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                dataSource={workReportList}
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
                {...(Array.isArray(workReportList) &&
                    workReportList.length > 0 && {
                        styleScrollX: {
                            overflowX: 'auto',
                            overflowY: 'auto',
                            xl: { overflowX: 'auto' },
                        },
                    })}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            {/* Popup tạo báo cáo mới */}
            <PopupCreateWorkReport
                open={openCreateModal}
                onClose={handleCloseCreateModal}
                onSubmit={handleSubmitCreate}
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
                        Bạn có muốn xóa báo cáo này không?
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Modal xác nhận sửa báo cáo tồn tại */}
            <CommonDialog
                open={openConfirmEditModal}
                onClose={setOpenConfirmEditModal}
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
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleConfirmEdit,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCancelEdit,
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
                        Đang tồn tại bản báo cáo cá nhân đang soạn thảo, bạn có muốn sửa không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
