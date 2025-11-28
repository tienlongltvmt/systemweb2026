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
import { getReportListApi, deleteReportApi } from '@services/apis/workReport';
import PopupCreateWorkReport from './PopupCreateWorkReport';
import { commonApi } from '@services/apis/common';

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
    const [itemIdToDelete, setItemIdToDelete] = useState('');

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

    const handleEditReport = (event) => {
        // TODO: Navigate to edit page
        console.log('Edit report:', event);
    };

    const handleClickRow = (id, request_id, row) => {
        // TODO: Navigate to detail/preview page
        console.log('Click row:', row);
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

    const handleSubmitCreate = (data) => {
        // TODO: Navigate to create/edit page with params
        console.log('Create work report with data:', data);
        // history.push({
        //     pathname: `${PATH_ROUTE.createWorkReport}/null`,
        //     search: `?report_type=${data.report_type}&report_period_id=${data.report_period_id}&yearly_period_id=${data.yearly_period_id}&monthly_period_id=${data.monthly_period_id}`,
        //     state: {
        //         componentType: 'CREATE',
        //         reportInfo: data,
        //     },
        // });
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
        </MainLayout>
    );
}
