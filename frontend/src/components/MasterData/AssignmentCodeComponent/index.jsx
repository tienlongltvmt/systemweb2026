import React, { useState, useEffect, useMemo } from 'react';
import useStyles from './styles';
import { useHistory, useLocation } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import PageComponent from '@commons/PageComponent';
import HeaderSearch from './HeaderSearch';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import icons from '@assets/icon';
import { PATH_ROUTE } from '@constants/pathRoute';
import moment from 'moment';
import ExportExcel from '@helpers/GroupButton/ButtonExport';
import { LoadingHelper } from '@helpers/index';
import DiaLogActive from './DialogActive';
import DialogUnActive from './DialogUnActive';
import { ExportExcelAction } from '@commons/export';
import {
    API_DOWNLOAD_ASSIGNMENET_CODE,
    API_EXPORT_ASSIGMENT_CODE,
} from '@services/types/apiEndPoint';
import { getListCodeApi } from '@services/apis/assignCode';
import { toastFail } from '@commons/utils';
import ButtonBase from '@components/MasterData/ButtonBase';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';

const AssignmentCodeComponent = () => {
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const classes = useStyles();
    const history = useHistory();
    const [isLoadingExport, setIsLoadingExport] = useState(false);
    const [dataDefault, setDataDefault] = useState([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [filterWork, setFilterWork] = useState(
        location.state
            ? location.state
            : {
                  filter_condition: {
                      active: true,
                  },
                  value: {
                      active: {
                          id: 2,
                          value: true,
                          label: 'Hiệu lực',
                      },
                  },
                  limit: limit,
                  page: 1,
                  login: userInfo?.info,
                  sort: '',
              }
    );

    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    const [isLoading,setIsLoading] = useState(false);
    const [dataRow,setDataRow] = useState([]);
    const [totalRecord,setTotalRecord] = useState(0);

    const actionSearchListAssignCode = () => {
        if(page === 1){
            getListCode(filterWork);
        }
        setPage(1)
    };
    const getListCode = (payLoad) => {
        if (payLoad) {
            const { filter_condition } = payLoad;

            const key = Object.keys(filter_condition);

            if (Array.isArray(key) && key.length > 0) {
                const filterEmpty = key.filter((item) => {
                    return filter_condition[item] === '';
                });

                if (filterEmpty.length > 0) {
                    filterEmpty.forEach((element) => {
                        delete filter_condition[element];
                    });

                    const filter = {
                        filter_condition: filter_condition,
                        limit: limit,
                        page: payLoad && payLoad?.page ? payLoad?.page : 1,
                        login: userInfo?.info,
                    };

                    fetchData(filter)
                } else {
                    fetchData(payLoad)
                }
            }
        }else {
            fetchData(filterWork)
        }
    };
    const fetchData = (data) => {
        setIsLoading(true)
        getListCodeApi(data)
        .then(response =>{
            const { result = {}} = response?.data
            const { DATA = [] ,RESULT, TOTAL_RECORDS = 0,MESSAGE =""} = result
            if(RESULT === "SUCCESS"){
                setDataRow(DATA);
                setTotalRecord(TOTAL_RECORDS);
                if(dataDefault?.length > 0) return;
                setDataDefault(DATA)
            }else{
                toastFail(MESSAGE ? MESSAGE : "Đã có lỗi xảy ra khi lấy danh sách mã giao việc")
            }
        })
        .catch(error => {
            toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : "Đã có lỗi xảy ra khi lấy danh sách mã giao việc")
            console.error(error)

        }).finally(()=>{
            setIsLoading(false)
        })
    }
    const handleChangeFilterWork = (key, value) => {
        if (key === 'department_id') {
            return setFilterWork({
                ...filterWork,
                page: 1,
                filter_condition: {
                    ...filterWork.filter_condition,
                    department_id: value?.value,
                    employee_id: '',
                },
                value: {
                    ...filterWork.value,
                    department_id: value,
                    employee_id: null,
                },
            });
        }
        if (key) {
            setFilterWork({
                ...filterWork,
                page: 1,
                filter_condition: {
                    ...filterWork.filter_condition,
                    [key]: value?.value,
                },
                value: {
                    ...filterWork.value,
                    [key]: value,
                },
            });
        }
    };
    const columns = useMemo(() => {
        return [
            {
                id: 2,
                title: 'Mã giao việc',
                key: 'code',
                minWidth: 150,
                isSortable: true,
            },
            {
                id: 3,
                title: 'Bộ phận tiếp nhận',
                key: 'department',
                minWidth: 200,
                type: 'object',
                isSortable: true,
            },
            {
                id: 4,
                title: 'Nhân viên',
                key: 'employee',
                minWidth: 200,
                type: 'object',
                isSortable: true,
            },
            {
                id: 5,
                title: 'Email',
                key: 'email',
                minWidth: 250,
                isSortable: true,
                render: (row) => {
                    return <>{row?.employee?.email}</>;
                },
            },
            {
                id: 5,
                title: 'Ghi chú',
                key: 'note',
                minWidth: 200,
            },
            {
                id: 6,
                title: 'Ngày hiệu lực',
                key: 'date',
                minWidth: 225,
                render: (row) => {
                    const { active_from = '', active_to = '' } = row;
                    const dateActiveForm = moment(active_from, 'DD-MM-YYYY').format('DD/MM/YYYY');
                    const dateActiveTo = moment(active_to, 'DD-MM-YYYY').format('DD/MM/YYYY');
                    return (
                        <>
                            {active_from && active_to
                                ? `${dateActiveForm} ~ ${dateActiveTo}`
                                : dateActiveForm
                                ? dateActiveForm
                                : dateActiveTo
                                ? dateActiveTo
                                : ''}
                        </>
                    );
                },
            },
            {
                id: 12,
                title: 'Trạng thái',
                key: 'state',
                minWidth: 150,
                render: (row) => {
                    return (
                                <ActiveBoxComponent 
                                    active={row?.active} 
                                />
                            );
                },
            },
            {
                id: 14,
                title: 'Hành động',
                key: '',
                sticky: true,
                minWidth: 10,
                render: (row) => {
                    return (
                        <>
                            <img
                                src={icons.iconEditWorkFlow}
                                style={{ marginRight: '8px', cursor: 'pointer' }}
                                onClick={() =>
                                    history.push({
                                        pathname: `${PATH_ROUTE.listWorkAssignCode}/${row.id}`,
                                        state: {
                                            item: row,
                                            filterWork,
                                            urlPrev: location.pathname,
                                        },
                                    })
                                }
                            />
                        </>
                    );
                },
            },
        ];
    }, [dataRow,filterWork]);

    useEffect(() => {
        if (page && limit) {
            const payload = {
                ...filterWork,
                page: page,
                limit: limit,

            };
            setFilterWork(payload);
            getListCode(payload);
        }
    }, [page,limit]);


    const handleExportExcel = () => {
        const paramRequest = {
            login: userInfo?.login,
            active: filterWork?.filter_condition?.active,
            user: filterWork?.filter_condition?.employee_id,
            department: filterWork?.filter_condition?.department_id,
            keyword: filterWork?.filter_condition?.keyword,
        };
        setIsLoadingExport(true);
        if (
            filterWork?.filter_condition?.active &&
            filterWork?.filter_condition?.active === 'none'
        ) {
            delete paramRequest.active;
        }
        ExportExcelAction(
            paramRequest,
            userInfo,
            API_EXPORT_ASSIGMENT_CODE,
            API_DOWNLOAD_ASSIGNMENET_CODE,
            'Mã giao việc',
            setIsLoadingExport
        );
    };
    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterWork,
                sort: `${checkProperty(orderBy)} ${order}`,
                page:1,
                limit:limit,
            };
            setFilterWork(payload);
            if(page === 1){
                return  getListCode(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);

    const checkProperty = (key) => {
        switch(key){
            case 'department':
            return 'department_id';
            case 'employee':
            return 'employee_id';
            case 'email':
            return 'employee_mail';
            default:
            return key  
        }
    }
    return (
        <>
            <PageComponent
                showHeader={true}
                headerTitle="Mã giao việc"
                showFilter={true}
                showFooter={true}
                showGroupButtonAction={true}
                filter={
                    <HeaderSearch
                        handleChangeFilterWork={handleChangeFilterWork}
                        defaultListCode={dataDefault}
                        actionSearchListAssignCode={actionSearchListAssignCode}
                        filterWork={filterWork}
                    />
                }
                groupButtonAction={
                    <div className={classes.groupAction}>
                        <ButtonBase onClick={handleExportExcel} title='Export excel'/>
                        <LoadingHelper
                            openDialog={isLoadingExport}
                            onCloseDialog={() => setIsLoadingExport(false)}
                        />
                        <DiaLogActive selected={selected} reset={getListCode} setSelected={setSelected}/>
                        <DialogUnActive selected={selected} reset={getListCode} setSelected={setSelected}/>
                    </div>
                }
                footer={
                    <CustomizePagination
                        total={totalRecord}
                        setLimit={setLimit}
                        limit={limit}
                        page={page}
                        setPage={setPage}
                    />
                }
            >
                <CustomizedTable
                    columns={columns}
                    dataSource={dataRow}
                    isHasCheckbox={true}
                    selected={selected}
                    setSelected={setSelected}
                    setOrder={setOrder}
                    order={order}
                    setOrderBy={setOrderBy}
                    orderBy={orderBy}
                    isLoading={isLoading}
                />
            </PageComponent>
        </>
    );
};

export default AssignmentCodeComponent;
