import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography } from '@material-ui/core';
import FilterTargetList from './FilterTargetList';
import ActionTargetList from './ActionTargetList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import _ from 'lodash';
import * as yup from 'yup';
import './index.scss';
import {
    createObjective,
    deleteTargetAction,
    createNewVersion,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE, STATE } from '../constant';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import PopupSelectYear from './PopupSelectYear';
import PopupConfirm1 from './PopupConfirm1';
import PopupConfirm2 from './PopupConfirm2';
import { checkCreateObjective, getRequestAssignListAction } from '@services/actions/kpiList';

export default function RequestAssignList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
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

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Giao việc chi tiết', path: PATH_ROUTE.requestAssignConfig },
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

    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useToggle(false);
    const [openSelectYearModal, setOpenSelectYearModal] = useToggle(false);
    const [openConfirmModal1, setOpenConfirmModal1] = useToggle(false);
    const [openConfirmModal2, setOpenConfirmModal2] = useToggle(false);
    const [openPopupChooseEditType, setOpenPopupChooseEditType] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');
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

    // const [openNewTargetModal, setOpenNewTargetModal] = useToggle(false);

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
            monthly_period_description
        } = data;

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
                    });
                    break;
                case 2:
                    // Lưu thông tin mục tiêu đã tồn tại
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
                    });
                    break;
                case 3:
                    const draftKey = `draft_objective_${monthly_period_id}_${yearly_period_id}_${department_id}`;
                    try {
                        localStorage.removeItem(draftKey);
                    } catch (error) {
                        console.error('Error clearing draft:', error);
                    }

                    history.push({
                        pathname: `${PATH_ROUTE.createRequestAssign}/null`,
                        search: `?monthly_period_id=${monthly_period_id}&yearly_period_id=${yearly_period_id}&department_id=${department_id}`,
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
                                monthly_period_description
                            },
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        },
                    });
                    break;
                default:
                    break;
            }
        };

        // Dispatch action để gọi API
        dispatch(checkCreateObjective({ params, callback }));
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
        });
    };

    const handleOpenConfirm1 = () => {
        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/${idEdit}`,
            search: `?monthly_period_id=${paramUrlEdit.monthly_period_id}&yearly_period_id=${paramUrlEdit.yearly_period_id}&department_id=${paramUrlEdit.department_id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: paramUrlEdit.department_id,
                    department_name: paramUrlEdit.department_name,
                    department_code: paramUrlEdit.department_code,
                    yearly_period_year: paramUrlEdit.yearly_period_year,
                    yearly_period_description: paramUrlEdit.yearly_period_description, // Thêm description
                },
            },
        });
    };

    const handleOpenConfirm2 = () => {
        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/null`,
            search: `?monthly_period_id=${paramUrlEdit.monthly_period_id}&yearly_period_id=${paramUrlEdit.yearly_period_id}&department_id=${paramUrlEdit.department_id}`,
            state: {
                componentType: COMPONENT_TYPE.CREATE,
                departmentInfo: {
                    department_id: paramUrlEdit.department_id,
                    department_name: paramUrlEdit.department_name,
                    department_code: paramUrlEdit.department_code,
                    yearly_period_year: paramUrlEdit.yearly_period_year,
                    yearly_period_description: paramUrlEdit.yearly_period_description, // Thêm description
                },
            },
        });
    };

    const handleEditTargets = (event) => {
        setIdEdit(event.id);
        setParamUrlEdit({
            monthly_period_id: event.monthly_period_id,
            yearly_period_id: event.yearly_period_id.id,
            department_id: event.department_id.id,
            department_name: event.department_id.name,
            department_code: event.department_id.code,
            yearly_period_year: event.yearly_period_id.year,
        });

        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/${event.id}`,
            search: `?monthly_period_id=${event.monthly_period_id.id}&yearly_period_id=${event.yearly_period_id.id}&department_id=${event.department_id.id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: event.department_id.id,
                    department_name: event.department_id.name,
                    department_code: event.department_id.code,
                    yearly_period_year: event.yearly_period_id.year,
                },
            },
        });
    };

    const handleClickVersion = (row) => {
        // Navigate đến màn preview
        history.push({
            pathname: `${PATH_ROUTE.previewTarget}/${row.id}`,
            search: `?monthly_period_id=${row.monthly_period_id?.id}&yearly_period_id=${row.yearly_period_id?.id}&department_id=${row.department_id?.id}`,
            state: {
                backUrl: PATH_ROUTE.targetList,
            },
        });
    };

    const submissionCode = (e, row) => {
        e.stopPropagation();
        if (row?.request_id?.id) {
            window.open(
                `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${
                    row.request_id.id
                }`,
                '_blank'
            );
        }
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
    };

    const handleClosePopupChooseEditType = () => {
        setOpenPopupChooseEditType(false);
        setExistingObjectiveData(null);
    };

    // Handler tạo version mới
    const handleCreateNewVersion = (upgradeData) => {
        const callback = (responseData) => {
            history.push({
                pathname: `${PATH_ROUTE.createRequestAssign}/${responseData.record.id}`,
                search: `?monthly_period_id=${responseData.record.monthly_period_id.id}&yearly_period_id=${responseData.record.yearly_period_id.id}&department_id=${responseData.record.department_id.id}`,
                state: {
                    componentType: COMPONENT_TYPE.EDIT,
                    editType: upgradeData.params.edit_type, // Lưu loại chỉnh sửa
                    departmentInfo: {
                        department_id: responseData.record.department_id.id,
                        department_name: responseData.record.department_id.name,
                        department_code: responseData.record.department_id.code,
                        yearly_period_year: responseData.record.yearly_period_id.year,
                    },
                },
            });
        };

        dispatch(createNewVersion({ params: upgradeData, callback }));
    };

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        monthlyPeriod: '',
        yearlyPeriod: '',
        term: '', // Kỳ năm từ SelectWithPagination
        status: '',
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    const totalDataTable = useSelector((state) => state?.targetList?.totalData);
    const targetList = useSelector((state) => state?.targetList?.targetList);
    const loading = useSelector((state) => state?.targetList?.status?.isLoading);
    const isLoadingGetList = useSelector((state) => state?.targetList?.status?.isLoadingGetList);
    const isLoadingClone = useSelector((state) => state?.targetList?.status?.isLoadingClone);
    const isLoadingCreateTarget = useSelector(
        (state) => state?.targetList?.status?.isLoadingCreateTarget
    );

    const handleSearch = () => {
        if (page !== 1) {
            setPage(1);
        } else {
            fetchDataList();
        }
    };

    const fetchDataList = () => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams.unit?.id
                        ? [Number(searchParams.unit?.id || '')]
                        : null,
                    yearly_period_ids: searchParams.term?.id
                        ? [Number(searchParams.term?.id || '')]
                        : null,
                    monthly_period_ids: searchParams.monthlyPeriod?.id
                        ? [Number(searchParams.monthlyPeriod?.id || '')]
                        : null,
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

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteTargetModal();
    };

    const cols = React.useMemo(
        () =>
            columns(
                clickDeleteButton,
                targetList,
                handleEditTargets,
                handleClickVersion,
                submissionCode
            ),
        [targetList, handleEditTargets, handleClickVersion, submissionCode]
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
    }, [searchParams.status, searchParams.term, searchParams.service]);
    useEffect(() => {
        setCanSearchWithUnit(true);
    }, []);

    const getStateByRootId = (data, id) => {
        return data.find((item) => item.id === id)?.state || null;
    };

    const handleContinue = React.useMemo(
        () =>
            _.throttle(
                (data) => {
                    const callback = (id) => {
                        history.push({
                            pathname: `${PATH_ROUTE.createRequestAssign}/${id}`,
                            state: {
                                componentType: COMPONENT_TYPE.CREATE,
                                yearlyGoal: data?.yearlyGoal,
                                state: STATE.DRAFF,
                            },
                        });

                        setOpenSelectYearModal(false);
                        // setOpenNewTargetModal(false);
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
                },
                2000,
                { trailing: false }
            ),
        []
    );

    const handleClickRow = (id, request_id, row) => {
        console.log('[TargetList] handleClickRow - row:', row);
        // Navigate đến màn preview
        history.push({
            pathname: `${PATH_ROUTE.previewTarget}/${row.id}`,
            search: `?monthly_period_id=${row.monthly_period_id?.id}&yearly_period_id=${row.yearly_period_id?.id}&department_id=${row.department_id?.id}`,
            state: {
                backUrl: PATH_ROUTE.targetList,
            },
        });
    };

    const handleConfirmDeleteTarget = () => {
        setOpenDeleteTargetModal();
        const params = {
            login: userInfo.login,
            params: {
                ids: [Number(itemIdToDelete)],
                model_env: DELETE_TYPE.TARGET_NODE,
            },
        };

        const callback = () => {
            handleSearch();
        };
        dispatch(deleteTargetAction({ params, callback }));
    };

    const handleYearBlur = (fieldName, value) => {
        const numericValue = Number(value);
        if (!Number.isNaN(numericValue) && numericValue < currentYear) {
            setFormValue(fieldName, currentYear);
        }
    };

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper
                openDialog={loading || isLoadingClone || isLoadingGetList || isLoadingCreateTarget}
            />
            <FilterTargetList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionTargetList
                title='Danh sách mục tiêu'
                handAddNew={handleOpenSelectYear}
                // handAddNew={setOpenNewTargetModal}
            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                // isHasCheckbox={true}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                dataSource={targetList}
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
                {...(Array.isArray(targetList) &&
                    targetList.length > 0 && {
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
