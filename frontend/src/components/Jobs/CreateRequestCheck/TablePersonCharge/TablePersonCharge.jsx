import {
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Box,
    Paper,
} from '@material-ui/core';
import React, { useMemo, useState, useEffect } from 'react';
import useStyles from './stylesTable';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import CustomizePagination from '@commons/CustomizePagination';
import { useParams } from 'react-router';
import { colunmsPersonCharge, colunmsPersonDetailCharge } from '../data';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import { checkSearch, handlePagingDataList } from '@components/MasterData/CreateProfileType/handle';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectionPersonCharge from './SelectionPersonCharge';
import SelectionProfileType from './SelectionProfileType';
import { colors } from '@constants/colors';
import { commonApi } from '@services/apis/common';
import { convertDataListDescription, formatDataValueToId } from '@constants/shared';
import ActiveBoxComponent from "@commons/ActiveBoxComponent";
import AddCircleOutlineIcon from '@material-ui/icons/AddCircleOutline';
import { toastFail } from '@commons/utils';
import Submit from '@components/Admin/CreateNewWork/Submit';


const defaultNewRow = {
    person_in_charge: '',
    request_group_id: [],
    date_from: '',
    date_to: '',
};

const TablePersonCharge = (props) => {
    const classes = useStyles();
    const { dataSubmit, control, setDataSubmit, isEdit } = props;
    const { id } = useParams();
    const [isLoading, setIsLoading] = useState(false);
    const [dataOptionRequestGroup, setDataOptionRequestGroup] = useState([]);
    const [dataOptionUser, setDataOptionUser] = useState([]);
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);
    const [filterSearchView, setFilterSearchView] = useState({
        data: [],
        keyword: '',
        isSuccess: false,
    });

    
    const [allRequestGroups, setAllRequestGroups] = useState([]);
    const [pageRequestGroups,setPageRequestGroups] = useState(1);

    const handleChangeProfileType = (position,name, value = [],item) => {
        const currentData = { ...dataSubmit };
        const requestGroupId = dataSubmit?.tracking_details[position]?.request_group_id

        const valueIds = formatDataValueToId(value.filter((i) =>i.id !== 0));
        const dataIds = formatDataValueToId(allRequestGroups);
        const idsSubmit = formatDataValueToId(requestGroupId);
        const isEqual = _.isEqual(valueIds,dataIds)

        let data = value;

        if(item?.id === 0){
            data = [];
        }

        if(item?.id === 0 && !isEqual){
            data = allRequestGroups
        }


        currentData.tracking_details[position][name] = data;
        setDataSubmit({
            ...dataSubmit,
            tracking_details:currentData?.tracking_details.map((i)=>{
                delete i.errors
                return i
            })
        });
    };

    const handleAddNew = () => {
        const arr = [...dataSubmit.tracking_details];
        const newData = { ...dataSubmit };
        if (
            Array.isArray(dataSubmit?.tracking_details) &&
            dataSubmit?.tracking_details?.length > 0
        ) {
            arr.unshift({
                person_in_charge: '',
                request_group_id: [],
                date_from: '',
                date_to: '',
            });
            newData.tracking_details = arr;

            setDataSubmit(newData);
        }
    };

    const handleEditTable = (position, name, value) => {
        const currentData = { ...dataSubmit };

        if (name === 'deleteFileds') {
            currentData.tracking_details.splice(position, 1);
            setDataSubmit(currentData);
            return;
        }
        currentData.tracking_details[position][name] = value;
        setDataSubmit({
            ...currentData,
            tracking_details:currentData?.tracking_details.map((i)=>{
                delete i.errors
                return i
            })
        });
    };

    const handleSearch = (keyword) => {
        setFilterSearchView((data) => {
            return {
                ...data,
                keyword,
            };
        });
    };

    const onClickSearch = () => {
        const { keyword } = filterSearchView;
        if (page !== 1) {
            setPage(1);
        }
        if (!_.isEmpty(keyword)) {
            const data =
                dataSubmit.tracking_details?.filter((i) =>
                    checkSearch(i?.person_in_charge?.label, keyword)
                ) || [];
            setFilterSearchView((d) => {
                return { ...d, data, isSuccess: true };
            });
        }
        if (_.isEmpty(keyword)) {
            setFilterSearchView({ data: [], keyword: '', isSuccess: false });
        }
    };

    const dataShow = useMemo(() => {
        return filterSearchView.isSuccess
            ? handlePagingDataList(filterSearchView?.data, limit, page)
            : handlePagingDataList(dataSubmit.tracking_details, limit, page);
    }, [() => dataSubmit.tracking_details, () => filterSearchView, limit, page]);

    // option selection
    useEffect(() => {
        fetchDataRequestGroup(pageRequestGroups);
    }, [pageRequestGroups]);

    const fetchDataRequestGroup = async (pageRequestGroups, keyword = '') => {
        const LIMIT = 100;
        const payload = {
            data: {
                params: {
                    limit: LIMIT,
                    page: pageRequestGroups,
                    sort: 'create_date desc',
                    filter_conditions: {
                        keyword,
                        active: true,
                    },
                },
            },
            key: 'request.group',
            method: 'get_list_request_group',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records);
            const total_record = res?.data?.result?.DATA?.total_record;
            if (dataOptionRequestGroup?.length <= 0) {
                // setDataOptionRequestGroup(data);
                                    
                setAllRequestGroups(records => _.uniqBy(records.concat(data),'id'));

                let totalPage = Math.floor(total_record / LIMIT);
                if (Math.floor(total % LIMIT) > 0) {
                    totalPage += 1;
                };

                if(pageRequestGroups < totalPage){
                    setPageRequestGroups((records) => records + 1)
                };
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? `Lấy danh sách loại hồ sơ thất bại`);
        }
    };

    // option selection user

    useEffect(() => {
        fetchDataUser();
    }, []);

    const fetchDataUser = async (keyword = '') => {
        const payload = {
            data: {
                params: {
                    limit: 100,
                    page: 1,
                    name: keyword,
                },
            },
            key: 'request.request',
            method: 'get_user_for_assignment',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (dataOptionUser?.length <= 0) {
                setDataOptionUser(data.map((i) => {
                    return {
                        ...i,
                        label:i?.label && i?.data?.work_email ? `${i?.label} (${i?.data?.work_email})` : i?.label
                    }
                }));
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? `Lấy danh sách người phụ trách thất bại`);
        }
    };

    // Total Record Table

    const total = useMemo(() => {
        const lengthSubmit = dataSubmit.tracking_details?.length ?? 0;
        const lengthSearch = filterSearchView?.data?.length ?? 0;
        const totalRecord = filterSearchView.isSuccess ? lengthSearch : lengthSubmit;
        return totalRecord;
    }, [() => dataSubmit.tracking_details, () => filterSearchView]);
    //

    const userSelected =
        dataSubmit?.tracking_details?.length > 0
            ? dataSubmit?.tracking_details?.map((item) => item?.person_in_charge?.id)
            : [];
    const columns = id && !isEdit ? colunmsPersonDetailCharge : colunmsPersonCharge;
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Box
                width={'100%'}
                style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12, gap: 16 }}
            >
                <Box style={{ justifySelf: 'flex-end' }} sx={{ width: '300px' }}>
                    <InputSearchComponent
                        placeholder="Nhập tên người phụ trách"
                        value={filterSearchView.keyword}
                        handleOnChange={(event) => handleSearch(event)}
                        isNoLabel={true}
                        handleSearch={onClickSearch}
                    />
                </Box>
                <Box>
                    <ButtonContainer
                        onClick={onClickSearch}
                        style={{
                            backgroundColor: 'rgb(247, 194, 69)',
                            width: 96,
                            color: 'rgb(255, 255, 255)',
                            fontWeight: 500,
                            fontSize: '14px',
                        }}
                        title="Tìm kiếm"
                    ></ButtonContainer>
                </Box>
            </Box>
            <Paper sx={{ width: '100%' }}>
                <TableContainer>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {columns.map((column, index) => {
                                    return (
                                        <TableCell
                                            align={column?.align ?? 'left'}
                                            key={`${column}-${index}`}
                                            style={{
                                                minWidth: column.minWidth ? column.minWidth : '',
                                                height: 40,
                                            }}
                                            colSpan={column?.colSpan ?? ''}
                                            width={column.width ? column.width : ''}
                                        >
                                            {
                                                <Typography style={{ fontSize: 14 }}>
                                                    {column.title}
                                                    {column.require && (
                                                        <span style={{ color: '#F64E60' }}>
                                                            &nbsp;*
                                                        </span>
                                                    )}
                                                </Typography>
                                            }
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody className={classes.bodyRow}>
                            {Array.isArray(dataShow) &&
                                dataShow?.length > 0 &&
                                dataShow.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    <SelectionPersonCharge
                                                        idError={`person_in_charge-${index}`}
                                                        isNoLabel={true}
                                                        label="Người phụ trách"
                                                        placeholder="Chọn người phụ trách"
                                                        handleChange={(value) =>
                                                            handleEditTable(
                                                                index,
                                                                'person_in_charge',
                                                                value
                                                            )
                                                        }
                                                        value={row.person_in_charge}
                                                        control={control}
                                                        name={`person_in_charge-${index}`}
                                                        idsSelected={userSelected}
                                                        isDisable={!isEdit}
                                                        dataOption={dataOptionUser}
                                                        error={_.get(
                                                            row?.errors,
                                                            'person_in_charge',
                                                            ''
                                                        )}
                                                    />
                                                </TableCell>
                                                <TableCell align="left" >
                                                    <SelectionProfileType
                                                        idError={`request_group_id-${index}`}
                                                        listSelected={row.request_group_id}
                                                        setListSelected={(value, item) =>
                                                            handleChangeProfileType(
                                                                index,
                                                                'request_group_id',
                                                                value,
                                                                item
                                                            )
                                                        }
                                                        label="Loại hồ sơ"
                                                        placeholder="Chọn loại hồ sơ"
                                                        isDisable={!isEdit}
                                                        dataOption={allRequestGroups}
                                                        error={_.get(
                                                            row?.errors,
                                                            'request_group_id',
                                                            ''
                                                        )}
                                                    />
                                                </TableCell>
                                                {id && !isEdit && (
                                                    <TableCell align="center">
                                                        <div style={{width:'100%',display:'flex'}}>
                                                        {row?.status?.code && (
                                                            <ActiveBoxComponent active={row?.status?.code === 'active' ? true : false}/>
                                                        )}
                                                        </div>
                                                    </TableCell>
                                                )}
                                                <TableCell align="left">
                                                    <TextFieldDatePicker
                                                        idError={`date_from-${index}`}
                                                        isNoLabel={true}
                                                        title="Hiệu lực từ"
                                                        placeholder="Chọn hiệu lực từ"
                                                        control={control}
                                                        setValue={(e) => {
                                                            handleEditTable(index, 'date_from', e);
                                                        }}
                                                        name={`date_from-${index}`}
                                                        selectTimeStamp
                                                        value={row?.date_from}
                                                        // minDate={new Date()}
                                                        error={_.get(row?.errors, 'date_from', '')}
                                                        disabled={!isEdit}
                                                    />
                                                </TableCell>
                                                <TableCell align="left">
                                                    <TextFieldDatePicker
                                                        idError={`date_to-${index}`}
                                                        isNoLabel={true}
                                                        title="Hiệu lực đến"
                                                        placeholder="Chọn hiệu lực đến"
                                                        control={control}
                                                        setValue={(e) => {
                                                            handleEditTable(index, 'date_to', e);
                                                        }}
                                                        name={`date_to-${index}`}
                                                        selectTimeStamp
                                                        value={row?.date_to}
                                                        minDate={
                                                            row?.date_from
                                                                ? new Date(row?.date_from)
                                                                : false
                                                        }
                                                        disabled={!isEdit}
                                                    />
                                                </TableCell>
                                                {dataShow.length > 0 ? (
                                                    <TableCell align="left">
                                                        {isEdit && (
                                                            <div
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 8,
                                                                    justifyContent: 'center',
                                                                }}
                                                            >
                                                                <AddCircleOutlineIcon
                                                                    style={{
                                                                        color: '#2068F5',
                                                                        width: 20,
                                                                        height: 20,
                                                                    }}
                                                                    onClick={() => handleAddNew()}
                                                                />
                                                                {dataShow?.length > 1 && (
                                                                    <img
                                                                        src={icons.iconCarbonDelete}
                                                                        alt=""
                                                                        onClick={() =>
                                                                            handleEditTable(
                                                                                index,
                                                                                'deleteFileds'
                                                                            )
                                                                        }
                                                                        style={{
                                                                            cursor: 'pointer',
                                                                        }}
                                                                    />
                                                                )}
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                ) : (
                                                    <TableCell></TableCell>
                                                )}
                                            </TableRow>
                                        </>
                                    );
                                })}
                        </TableBody>
                    </Table>
                </TableContainer>
                {!isLoading && dataShow?.length <= 0 && !isEdit && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height: 200,
                            alignItems: 'center',
                        }}
                    >
                        Không có người phụ trách
                    </Box>
                )}
                <CustomizePagination
                    limit={limit}
                    setLimit={setLimit}
                    setPage={setPage}
                    page={page}
                    total={total}
                />
            </Paper>
        </Box>
    );
};

export default TablePersonCharge;
