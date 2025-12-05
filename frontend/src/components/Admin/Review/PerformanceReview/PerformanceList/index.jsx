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
import { getPerformanceListApi, deletePerformanceApi, getDetailPerformanceApi } from '@services/apis/performanceReview';
import PopupCreatePerformance from './PopupCreatePerformance';
import { COMPONENT_TYPE } from '@constants/options';
import PopupConfirmCase2 from './PopupConfirmCase2';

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
                { label: 'MyEWG', path: '/home-page' },
                { label: 'Đánh giá chỉ tiêu', path: PATH_ROUTE.performanceList },
                { label: 'Danh sách bảng đánh giá chỉ tiêu' },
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
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [messageCase2, setMessageCase2] = useState('');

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
        console.log('handleEditReport called with event:', event);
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
                    kpiReviewData: detailData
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

    const cols = React.useMemo(
        () => columns(clickDeleteButton, performanceList, handleEditReport),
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
        //const unitCode = data.block_code; // mã đơn vị
        const unitName = data.block_name; // tên đơn vị
        const planPeriod = data.monthly_period_name; // kỳ kế hoạch
        const yearPeriod = data.yearly_period_year; // năm
        // const reportPeriod = data.report_period_name; // kỳ báo cáo

        const message = `Đã tồn tại bảng Đánh giá chỉ tiêu của ${unitName} ${planPeriod}/${yearPeriod}`;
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
                {...(Array.isArray(performanceList) &&
                    performanceList.length > 0 && {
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
