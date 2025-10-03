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
import React, { useEffect, useMemo, useState } from 'react';
import useStyles from './stylesTable';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import { useParams } from 'react-router';
import TextFieldDefault from '@commons/TextFieldDefault';
import AutoSelect from '@commons/AutoSelect';
import { getUserInfoAruze } from '@commons/storage';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { toastFail } from '@commons/utils';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { convertDataListDescription, formatDataValueToId } from '@constants/shared';
import InputSearchComponent from '@commons/InputSearchComponent';
import CustomizePagination from '@commons/CustomizePagination';
import { checkSearch, handlePagingDataList } from '../handle';

const defaultNewRow = { ids: [] };

const colunms = [
    {
        title: 'Mã chức năng nhiệm vụ',
        minWidth: 150,
        width: 400,
    },

    {
        title: 'Tên chức năng nhiệm vụ',
        minWidth: 200,
    },

    {
        title: 'Nhóm chức năng',
        minWidth: 150,
    },
    {
        title: 'Thao tác',
        minWidth: 100,
        align: 'center',
    },
];

const TableRequestType = (props) => {
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { dataSubmit, control, setDataSubmit, isEdit } = props;
    const { id } = useParams();
    const [newRow, setNewRow] = useState(defaultNewRow);
    const [dataOption, setDataOption] = useState([]);
    const [dataSearch, setDataSearch] = useState({ data: [], isSuccess: false });
    const [isLoading, setIsLoading] = useState(false);
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);

    const [allRequestTypes, setAllRequestTypes] = useState([]);
    const [pageRequestTypes, setPageRequestTypes] = useState(1);
    // filter List View

    const [filterSearchView, setFilterSearchView] = useState({
        data: [],
        keyword: '',
        isSuccess: false,
    });

    // flexible attribute values
    // const handleChange = (name, value) => {
    //     setNewRow((old) => {
    //         return {
    //             ...old,
    //             [name]: value,
    //         };
    //     });
    // };

    // flexible attribute values
    const handleChange = (name, value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(allRequestTypes);
        const idsSubmit = formatDataValueToId(dataSubmit.request_type_ids);
        const isEqual = _.isEqual(valueIds, dataIds);

        if (item?.id === 0 && !isEqual) {
            return setNewRow((old) => {
                return {
                    ...old,
                    [name]: allRequestTypes.filter((i) => !idsSubmit.includes(i.id)),
                };
            });
        }

        if (item?.id === 0 && isEqual) {
            return setNewRow((old) => {
                return {
                    ...old,
                    [name]: [],
                };
            });
        }
        setNewRow((old) => {
            return {
                ...old,
                [name]: value,
            };
        });
    };

    const formatItem = (item) => {
        if (item) {
            return {
                id: item?.data?.id,
                code: {
                    id: item?.data?.code,
                    label: item?.data?.code,
                    value: item?.data?.code,
                },
                name: item?.data?.name,
                name_service: item?.data?.service_ids?.name,
            };
        }
        return {};
    };
    const handleAddNewField = () => {
        const dataAddRow =
            newRow?.ids?.length > 0
                ? newRow?.ids?.map((item) => {
                      return formatItem(item);
                  })
                : [];

        setDataSubmit((d) => {
            d.request_type_ids = [...d.request_type_ids, ...dataAddRow];
            return d;
        });
        setNewRow(defaultNewRow);
    };

    const handleEdit = (index, name, value) => {
        const currentData = { ...dataSubmit };

        if (name === 'deleteFileds') {
            currentData.request_type_ids.splice(index, 1);
            setDataSubmit(currentData);
            return;
        }
        currentData.request_type_ids[index] = formatItem(value);
        setDataSubmit(currentData);
    };
    const onChangeSearch = (keyword) => {
        if (!_.isEmpty(keyword)) {
            const dataSearch =
                allRequestTypes?.length > 0
                    ? allRequestTypes.filter((i) =>
                          i.label.toLowerCase().includes(keyword.toLowerCase())
                      )
                    : [];
            setDataSearch({ data: dataSearch, isSuccess: true });
        }
        if (_.isEmpty(keyword)) {
            setDataSearch({ data: [], isSuccess: false });
        }
    };
    //
    // data Option

    useEffect(() => {
        fetchData(pageRequestTypes);
    }, [pageRequestTypes]);
    const fetchData = async (pageRequestTypes, keyword) => {
        setIsLoading(true);
        const LIMIT = 100;
        const payload = {
            login: userInfo?.login,
            limit: LIMIT,
            page: pageRequestTypes,
            keyword: keyword ?? undefined,
            service_ids:
                dataSubmit?.generic_service_ids?.length > 0
                    ? dataSubmit?.generic_service_ids.map((item) => +item?.id)
                    : [],
        };
        const res = await getListRequestTypesApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const total_record = res?.data?.result?.total_records;
            const data = convertDataListDescription(res?.data?.result?.DATA);

            setAllRequestTypes((DATA) => _.uniqBy(DATA.concat(data), 'id'));

            // if (dataOption?.length <= 0) {
            //     setDataOption(data);
            // }

            // if (keyword) {
            //     setDataSearch({ data, isSuccess: true });
            // }

            if (pageRequestTypes == 1) {
                setDataOption(data);
            }

            let totalPage = Math.floor(total_record / LIMIT);
            if (Math.floor(total % LIMIT) > 0) {
                totalPage += 1;
            }

            if (pageRequestTypes <= totalPage) {
                setPageRequestTypes((DATA) => DATA + 1);
            }
        } else {
            toastFail(res.data.result.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách chức năng nhiệm vụ');
            setDataSearch({ data: [], isSuccess: true });
        }
        setIsLoading(false);
    };
    const handleSearch = _.debounce(onChangeSearch, 700);
    const handleSearchKeyWord = (event) => {
        setFilterSearchView((data) => {
            return {
                ...data,
                keyword: event,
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
                dataSubmit?.request_type_ids?.filter(
                    (i) => checkSearch(i?.name, keyword) || checkSearch(i?.code?.label, keyword)
                ) || [];
            setFilterSearchView((d) => {
                return { ...d, data, isSuccess: true };
            });
        }
        if (_.isEmpty(keyword)) {
            setFilterSearchView({ data: [], keyword: '', isSuccess: false });
        }
    };

    // filter is selected for drop list selection
    const idsSelected = dataSubmit?.request_type_ids?.map((i) => i?.id) || [];
    const listOptions = useMemo(() => {
        return dataOption?.filter((item) => !idsSelected.includes(item?.id)) || [];
    }, [dataOption, idsSelected]);
    const listSearchShow = useMemo(() => {
        return dataSearch?.data?.filter((item) => !idsSelected.includes(item?.id)) || [];
    }, [dataSearch, idsSelected]);
    const listShow = useMemo(() => {
        return dataSearch.isSuccess ? listSearchShow : listOptions;
    }, [dataSearch, listSearchShow, listOptions]);

    // dataTableShow
    const dataShow = useMemo(() => {
        return filterSearchView.isSuccess
            ? handlePagingDataList(filterSearchView?.data, limit, page)
            : handlePagingDataList(dataSubmit?.request_type_ids, limit, page);
    }, [() => dataSubmit?.request_type_ids, () => filterSearchView, limit, page]);

    // Total Record Table
    const total = useMemo(() => {
        const lengthSubmit = dataSubmit?.request_type_ids?.length ?? 0;
        const lengthSearch = filterSearchView?.data?.length ?? 0;
        const totalRecord = filterSearchView.isSuccess ? lengthSearch : lengthSubmit;
        return totalRecord;
    }, [() => dataSubmit?.request_type_ids, () => filterSearchView]);
    //
    const isShowAdd = newRow?.ids?.length > 0 ? true : false;
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Box
                width={'100%'}
                style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12, gap: 16 }}
            >
                <Box style={{ justifySelf: 'flex-end' }} sx={{ width: '300px' }}>
                    <InputSearchComponent
                        placeholder='Nhập mã hoặc tên chức năng nhiệm vụ'
                        value={filterSearchView.keyword}
                        handleOnChange={(event) => handleSearchKeyWord(event)}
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
                        title='Tìm kiếm'
                    ></ButtonContainer>
                </Box>
            </Box>
            <Paper sx={{ width: '100%' }}>
                <TableContainer>
                    <Table stickyHeader aria-label='sticky table'>
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {colunms.map((column, index) => {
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
                            {isEdit && (
                                <TableRow className={classes.tableRow}>
                                    <TableCell align='left'>
                                        <div
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                width: '100%',
                                            }}
                                        >
                                            <AutoSelect
                                                allData={allRequestTypes}
                                                dataOption={listShow}
                                                listSelected={newRow.ids}
                                                setListSelected={(value, item) =>
                                                    handleChange('ids', value, item)
                                                }
                                                placeholder='Chọn chức năng nhiệm vụ'
                                                handleChangeSearch={_.debounce(onChangeSearch, 700)}
                                                ListboxProps={{
                                                    style: {
                                                        maxHeight: '300px',
                                                    },
                                                }}
                                                isDisable={!isEdit}
                                                isLoading={isLoading}
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell align='left'></TableCell>
                                    <TableCell align='left'></TableCell>
                                    <TableCell align='center'>
                                        {isShowAdd ? (
                                            <ButtonContainer
                                                style={{
                                                    backgroundColor: '#D8D8D8',
                                                    borderRadius: 10,
                                                    width: 61,
                                                }}
                                                title='Thêm'
                                                onClick={() => handleAddNewField()}
                                            />
                                        ) : null}
                                    </TableCell>
                                </TableRow>
                            )}
                            {Array.isArray(dataShow) &&
                                dataShow?.length > 0 &&
                                dataShow.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align='left'>
                                                    <SelectFieldSearch
                                                        isNoLabel={true}
                                                        name={`code-${index}`}
                                                        control={control}
                                                        placeholder='Chọn mã chức năng nhiệm vụ'
                                                        dataOption={listShow}
                                                        handleChange={(value) =>
                                                            handleEdit(index, 'code', value)
                                                        }
                                                        onChangeSearch={({ inputValue }) =>
                                                            handleSearch(inputValue)
                                                        }
                                                        value={row?.code}
                                                        isDisable={!isEdit}
                                                        menuPosition={'fixed'}
                                                    />
                                                </TableCell>
                                                <TableCell align='left'>
                                                    <TextFieldDefault
                                                        isNoLabel={true}
                                                        name={`name-${index}`}
                                                        idError={`name-${index}`}
                                                        control={control}
                                                        handleOnChange={() => {}}
                                                        value={row?.name ?? ''}
                                                        disabled={true}
                                                    />
                                                </TableCell>
                                                <TableCell align='left'>
                                                    <TextFieldDefault
                                                        isNoLabel={true}
                                                        name={`name-service-${index}`}
                                                        idError={`name-service-${index}`}
                                                        control={control}
                                                        handleOnChange={() => {}}
                                                        value={row?.name_service ?? ''}
                                                        disabled={true}
                                                    />
                                                </TableCell>
                                                {dataShow.length > 0 && isEdit ? (
                                                    <TableCell align='left'>
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 8,
                                                                justifyContent: 'center',
                                                            }}
                                                        >
                                                            <img
                                                                src={icons.iconCarbonDelete}
                                                                alt=''
                                                                onClick={() =>
                                                                    handleEdit(
                                                                        index,
                                                                        'deleteFileds'
                                                                    )
                                                                }
                                                                style={{ cursor: 'pointer' }}
                                                            />
                                                        </div>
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
                        Không có chức năng nhiệm vụ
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

export default TableRequestType;
