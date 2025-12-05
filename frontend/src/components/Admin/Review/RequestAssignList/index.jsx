import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import FilterAssignList from './FilterAssignList';
import ActionAssignList from './ActionAssignList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import './index.scss';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE } from '../constant';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import PopupSelectYear from './PopupSelectYear';
import PopupConfirm1 from './PopupConfirm1';
import PopupConfirm2 from './PopupConfirm2';
import {
    checkCreateRequestAssign,
    deleteRequestAssign,
    getRequestAssignListAction,
    resetRequestAssignDetail,
} from '@services/actions/requestAssign';
import { getYearMonthFromPlanning } from '@components/Admin/Review/helper';
import { icons } from '@assets/index';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import { toastFail } from '@commons/utils';

export default function RequestAssignList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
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
        setValue: setFormValue,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            yearlyGoal: String(currentYear),
        },
    });

    useEffect(() => {
        dispatch(resetRequestAssignDetail());
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Giao việc chi tiết', path: PATH_ROUTE.requestAssignConfig },
            ]),
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);

    const [openSelectYearModal, setOpenSelectYearModal] = useToggle(false);
    const [openConfirmModal1, setOpenConfirmModal1] = useToggle(false);
    const [openConfirmModal2, setOpenConfirmModal2] = useToggle(false);
    const [idEdit, setIdEdit] = useState(null);
    const [paramUrlEdit, setParamUrlEdit] = useState({
        monthly_period_id: null,
        yearly_period_id: null,
        department_id: null,
        department_name: null,
        department_code: null,
        yearly_period_year: null,
    });
    const [existingObjectiveData, setExistingObjectiveData] = useState(null);
    const [openDeleteModal, setOpenDeleteModal] = useToggle();
    const [itemIdToDelete, setItemIdToDelete] = useState('');

    // Hàm mở dialog chọn kỳ năm (khi click button "Thêm mới")
    const handleOpenSelectYear = () => {
        setOpenSelectYearModal(true);
    };

    // Hàm đóng dialog chọn kỳ năm
    const handleCloseSelectYear = () => {
        setOpenSelectYearModal(false);
    };

    // Hàm xử lý khi submit từ PopupSelectYear
    const handleSubmitPopupSelectYear = (data) => {
        const {
            department_id,
            department_name,
            department_code,
            yearly_period_id,
            yearly_period_year,
            yearly_period_description,
            monthly_period_id,
            monthly_period_description,
            monthly_period_data,
        } = data;

        if (monthly_period_data?.to_date) {
            const currentDate = new Date();
            const endDate = new Date(monthly_period_data.to_date);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn giao chỉ tiêu cá nhân');
                return;
            }
        }

        const params = {
            login: userInfo.login,
            params: {
                department_id: department_id,
                monthly_period_id: monthly_period_id,
            },
        };

        // Callback sau khi call API thành công
        const callback = (responseData) => {
            // Đóng dialog và reset form khi API thành công
            setOpenSelectYearModal(false);

            let caseCheck = responseData.case;

            switch (caseCheck) {
                case 1:
                    setOpenConfirmModal1(true);
                    setIdEdit(responseData.record_id.id);
                    setParamUrlEdit({
                        monthly_period_id,
                        yearly_period_id,
                        department_id,
                        department_name,
                        department_code,
                        yearly_period_year,
                        yearly_period_description,
                        kpi_plan_id: responseData.kpi_plan_id,
                        kpi_employee_id: responseData.kpi_employee_id,
                    });
                    break;
                case 2:
                    setExistingObjectiveData(responseData.current_version_data || null);
                    setOpenConfirmModal2(true);
                    setParamUrlEdit({
                        monthly_period_id,
                        yearly_period_id,
                        department_id,
                        department_name,
                        department_code,
                        yearly_period_year,
                        yearly_period_description,
                        kpi_plan_id: responseData.kpi_plan_id,
                        kpi_employee_id: responseData.kpi_employee_id,
                    });
                    break;
                case 3: {
                    const draftKey = `draft_assign_${monthly_period_id}_${yearly_period_id}_${department_id}`;
                    try {
                        localStorage.removeItem(draftKey);
                    } catch (error) {
                        console.error('Error clearing draft:', error);
                    }

                    history.push({
                        pathname: `${PATH_ROUTE.createRequestAssign}`,
                        search: '?mode=create',
                        state: {
                            componentType: COMPONENT_TYPE.CREATE,
                            departmentInfo: {
                                yearly_period_id,
                                department_id,
                                department_name,
                                department_code,
                                yearly_period_year,
                                yearly_period_description,
                                monthly_period_id,
                                monthly_period_description,
                            },
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        },
                    });
                    break;
                }
                default:
                    break;
            }
        };

        // Dispatch action để gọi API
        dispatch(checkCreateRequestAssign({ params, callback }));
    };

    // Hàm đóng dialog xác nhận
    const handleCloseConfirm1 = () => {
        setOpenConfirmModal1(false);
        setIdEdit(null);
        setParamUrlEdit({
            service_id: null,
            yearly_period_id: null,
            department_id: null,
            department_name: null,
            department_code: null,
            yearly_period_year: null,
            kpi_plan_id: null,
            kpi_employee_id: null,
        });
        setOpenSelectYearModal(true);
    };

    const handleOpenConfirm1 = () => {
        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/${idEdit}`,
            search: '?mode=edit',
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: paramUrlEdit.department_id,
                    department_name: paramUrlEdit.department_name,
                    department_code: paramUrlEdit.department_code,
                    yearly_period_year: paramUrlEdit.yearly_period_year,
                    yearly_period_description: paramUrlEdit.yearly_period_description,
                },
                kpi_plan_id: paramUrlEdit.kpi_plan_id,
                kpi_employee_id: paramUrlEdit.kpi_employee_id,
            },
        });
    };

    const handleOpenConfirm2 = () => {
        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}`,
            search: '?mode=create&isUpgrade=1',
            state: {
                componentType: COMPONENT_TYPE.CREATE,
                departmentInfo: {
                    department_id: paramUrlEdit.department_id,
                    monthly_period_id: paramUrlEdit.monthly_period_id
                },
                kpi_plan_id: paramUrlEdit.kpi_plan_id,
                kpi_employee_id: paramUrlEdit.kpi_employee_id,
            },
        });
    };

    const handleClickEdit = (event) => {
        setIdEdit(event.id);
        setParamUrlEdit({
            monthly_period_id: event.monthly_period_id,
            yearly_period_id: event.yearly_period_id.id,
            department_id: event.department_id.id,
            department_name: event.department_id.name,
            department_code: event.department_id.code,
            yearly_period_year: event.yearly_period_id.year,
            kpi_plan_id: event.kpi_plan_id,
            kpi_employee_id: event.kpi_employee_id,
        });

        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/${event.id}`,
            search: '?mode=edit',
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: event.department_id.id,
                    department_name: event.department_id.name,
                    department_code: event.department_id.code,
                    yearly_period_year: event.yearly_period_id.year,
                },
                kpi_plan_id: event.kpi_plan_id,
                kpi_employee_id: event.kpi_employee_id,
            },
        });
    };

    const handleCloseConfirm2 = () => {
        setOpenConfirmModal2(false);
        setIdEdit(null);
        setParamUrlEdit({
            service_id: null,
            yearly_period_id: null,
            department_id: null,
            department_name: null,
            department_code: null,
            yearly_period_year: null,
        });
        setOpenSelectYearModal(true);
    };

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        plan: '',
        term: '',
        status: '',
        createDate: [],
        createUser: [],
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    const totalDataTable = useSelector((state) => state?.requestAssign?.totalData);
    const requestAssignList = useSelector((state) => state?.requestAssign?.requestAssignList);
    const loading = useSelector((state) => state?.requestAssign?.status?.isLoading);
    const isLoadingCreateTarget = useSelector(
        (state) => state?.targetList?.status?.isLoadingCreateTarget,
    );

    const handleSearch = () => {
        if (page !== 1) {
            setPage(1);
        } else {
            fetchDataList();
        }
    };

    const fetchDataList = () => {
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

        let yearly_period_id = null;
        if (searchParams.term) {
            const termId = searchParams.term?.id || searchParams.term?.value || null;
            if (termId) {
                yearly_period_id = termId;
            }
        }

        let year = null;
        let month = null;
        if (!searchParams.term && !searchParams.plan && searchParams.planning) {
            const result = getYearMonthFromPlanning(searchParams.planning);
            year = result.year;
            month = result.month;
        }

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams.unit?.id
                        ? [Number(searchParams.unit?.id || '')]
                        : null,
                    ...(monthly_period_ids && monthly_period_ids.length > 0
                        ? { monthly_period_ids }
                        : (year && month ? { year, month } : {})),
                    // Truyền yearly_period_id khi chọn kỳ năm
                    ...(yearly_period_id ? { yearly_period_id } : {}),
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                    // Thêm filter nâng cao
                    create_uid:
                        Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                            ? searchParams.createUser.map((user) => user.id)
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
        dispatch(getRequestAssignListAction(params));
    };

    const handleClickDelete = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteModal();
    };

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
        dispatch(deleteRequestAssign(params, callback));
    };

    const cols = React.useMemo(
        () =>
            columns(
                requestAssignList,
                handleClickEdit,
                handleClickDelete,
            ),
        [requestAssignList],
    );

    const handleClickRow = (id) => {
        const isValidAssign = requestAssignList?.find(item => item.id === id);
        if(isValidAssign){
            history.push({
                pathname: `${PATH_ROUTE.createRequestAssign}/${id}`,
                search: '?mode=detail',
                state: {
                    componentType: COMPONENT_TYPE.DETAIL,
                },
            });
        }
    };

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
    }, [searchParams.status, searchParams.term, searchParams.plan]);
    useEffect(() => {
        fetchDataList();
    }, [page, limit]);

    useEffect(() => {
        setCanSearchWithUnit(true);
    }, []);

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper
                openDialog={loading || isLoadingCreateTarget}
            />
            <FilterAssignList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionAssignList
                title="Danh sách bảng giao việc"
                handAddNew={handleOpenSelectYear}
            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                dataSource={requestAssignList}
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
                {...(Array.isArray(requestAssignList) &&
                    requestAssignList.length > 0 && {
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

            <PopupSelectYear
                open={openSelectYearModal}
                onClose={handleCloseSelectYear}
                onSubmit={handleSubmitPopupSelectYear}
            />

            <PopupConfirm1
                open={openConfirmModal1}
                onClose={handleCloseConfirm1}
                onOpenConfirm={handleOpenConfirm1}
            />
            <PopupConfirm2
                open={openConfirmModal2}
                onClose={handleCloseConfirm2}
                onOpenConfirm={handleOpenConfirm2}
                existingData={existingObjectiveData}
            />

            <CommonDialog
                open={openDeleteModal}
                onClose={setOpenDeleteModal}
                nameDialog=""
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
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
                        Bạn có muốn xóa bảng giao việc này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
