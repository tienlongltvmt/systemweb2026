import { Table, TableCell, TableContainer, TableHead, TableRow, TableBody, Typography, Box, Paper } from '@material-ui/core';
import React, { useEffect, useMemo, useState } from 'react';
import useStyles from './stylesTable';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import CustomizePagination from '@commons/CustomizePagination';
import { useParams } from 'react-router';
import TextFieldDefault from '@commons/TextFieldDefault';
import { colunmsPersonCharge } from '../data';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import AutoSelect from '@commons/AutoSelect';
import { getConfigInfoApi } from '@services/apis/config';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription, formatDataValueToId } from '@constants/shared';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import InputSearchComponent from '@commons/InputSearchComponent';
import { checkSearch, handlePagingDataList } from '../handle';
import Submit from '@components/Admin/CreateNewWork/Submit';

const defaultNewRow = { ids: [] };

const colunms = [
    {
        title: 'Mã nhóm chức năng',
        minWidth: 100,
        width:400,
    },

    {
        title: 'Tên nhóm chức năng',
        minWidth: 250,
    },
    {
        title: 'Thao tác',
        minWidth: 100,
        align: 'center',
    },
];

const TableSerivce = (props) => {
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { dataSubmit, control, setDataSubmit, isEdit } = props;
    const { id } = useParams();
    const [newRow, setNewRow] = useState(defaultNewRow);
    const [dataOption, setDataOption] = useState([]);
    const [keySearch, setKeySearch] = useState('');
    const [isLoading,setIsLoading] = useState(false);
    const [limit,setLimit] = useState(20);
    const [page,setPage] = useState(1);
    const [filterSearchView, setFilterSearchView] = useState({ data: [], keyword: '', isSuccess: false });
    
    const [allService, setAllService] = useState([]);
    const [pageService,setPageService] = useState(1)
    // flexible attribute values
    const handleChange = (name, value,item) => {
        const valueIds = formatDataValueToId(value.filter((i) =>i.id !== 0));
        const dataIds = formatDataValueToId(allService);
        const idsSubmit = formatDataValueToId(dataSubmit.generic_service_ids);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return setNewRow((old) => {
                return {
                    ...old,
                    [name]: allService.filter((i) => !idsSubmit.includes(i.id)),
                };
            });
        }

        if(item?.id === 0 && isEqual){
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
            d.generic_service_ids = [...d.generic_service_ids, ...dataAddRow];
            return d;
        });
        setNewRow(defaultNewRow);
    };

    const handleEdit = (index, name, value) => {
        const currentData = { ...dataSubmit };

        if (name === 'deleteFileds') {
            currentData.generic_service_ids.splice(index, 1);
            setDataSubmit(currentData);
            return;
        }
        currentData.generic_service_ids[index] = formatItem(value);
        setDataSubmit(currentData);
    };
    const onChangeSearch = () => {};
    //
    // data Option

    useEffect(() => {
        fetchData(pageService);
    }, [pageService]);

    const fetchData = () => {
        setIsLoading(true);
        const LIMIT = 100;
        const payload = {
            login: userInfo?.login,
            limit: LIMIT,
            page: pageService,
            config_type:'service',
            type:"",
        };
        getConfigInfoApi(payload)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', info_request = {} } = result;
                const { list_service = [], total_record} = info_request
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataListDescription(list_service);
                    
                    setAllService(data => _.uniqBy(data.concat(newData),'id'));

                    let totalPage = Math.floor(total_record / LIMIT);
                    if (Math.floor(total % LIMIT) > 0) {
                        totalPage += 1;
                    };

                    if(pageService < totalPage){
                        setPageService((data) => data + 1)
                    };
                };

            })
            .catch((err) => {
                console.error(err);
            }).finally(()=>{
                setIsLoading(false);
            });
    };

    // call full data ==> loop 

    // set dữ liệu vào 1 biến ==> không thay đổi

    // drop list ==> data cứng / 20 

    // tich chọn all ==>> lấy tất cả dữ liệu biến chứa tất cả lưu vào data Submit

    // bỏ chọn all ==>> xóa đi tất cả dữ liệu đã chọn 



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
        if(page !== 1){
            setPage(1);
        }
        if (!_.isEmpty(keyword)) {
            const data = dataSubmit.generic_service_ids?.filter((i) => checkSearch(i?.name, keyword) || checkSearch(i?.code?.label, keyword)) || [];
            setFilterSearchView((d) => {
                return { ...d, data, isSuccess: true };
            });
        }
        if (_.isEmpty(keyword)) {
            setFilterSearchView({ data: [], keyword: '', isSuccess: false });
        }
    };
    //
    const idsSelected = dataSubmit.generic_service_ids?.length > 0 ? dataSubmit.generic_service_ids.map((i) => i?.id) : [];
    const listShow = allService?.length > 0 ? allService.filter((item) => !idsSelected.includes(item?.id)) : [];
     // dataTableShow
    const dataShow = useMemo(() => {
            return filterSearchView.isSuccess
                ? handlePagingDataList(filterSearchView?.data, limit, page)
                : handlePagingDataList(dataSubmit.generic_service_ids, limit, page);
        }, [() => dataSubmit.generic_service_ids, () => filterSearchView, limit, page]);
    
        // Total Record Table
        const total = useMemo(() => {
            const lengthSubmit = dataSubmit.generic_service_ids?.length ?? 0;
            const lengthSearch = filterSearchView?.data?.length ?? 0;
            const totalRecord = filterSearchView.isSuccess ? lengthSearch : lengthSubmit;
            return totalRecord;
        }, [() => dataSubmit.generic_service_ids, () => filterSearchView]);
    //
    const isShowAdd = newRow?.ids?.length > 0 ? true : false;
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
                <Box width={'100%'} style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12, gap: 16 }}>
                <Box style={{ justifySelf: 'flex-end' }} sx={{width:'300px'}}>
                    <InputSearchComponent
                        placeholder="Nhập mã hoặc tên nhóm chức năng"
                        value={filterSearchView.keyword}
                        handleOnChange={(event) => handleSearch(event)}
                        isNoLabel={true}
                        handleSearch={onClickSearch}
                    />
                </Box>
                <Box>
                    <ButtonContainer
                        onClick={onClickSearch}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 96, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title="Tìm kiếm"
                    ></ButtonContainer>
                </Box>
            </Box>
            <Paper sx={{ width: '100%' }}>
                <TableContainer>
                    <Table stickyHeader aria-label="sticky table">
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
                                                    {column.require && <span style={{ color: '#F64E60' }}>&nbsp;*</span>}
                                                </Typography>
                                            }
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody className={classes.bodyRow}>
                            {
                                isEdit && 
                                <TableRow className={classes.tableRow}>
                                <TableCell align="left">
                                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                                        <AutoSelect
                                            dataOption={listShow}
                                            listSelected={newRow.ids}
                                            setListSelected={(value,item) => handleChange('ids', value, item)}
                                            placeholder="Chọn mã nhóm chức năng"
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
                                <TableCell align="left"></TableCell>
                                <TableCell align="center">
                                    {isShowAdd ? (
                                        <ButtonContainer
                                            style={{ backgroundColor: '#D8D8D8', borderRadius: 10, width: 61 }}
                                            title="Thêm"
                                            onClick={() => handleAddNewField()}
                                        />
                                    ) : null}
                                </TableCell>
                            </TableRow>
                            }
                            {Array.isArray(dataShow) &&
                                dataShow?.length > 0 &&
                                dataShow.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    <SelectFieldSearch
                                                        isNoLabel={true}
                                                        name={`code-${index}`}
                                                        control={control}
                                                        placeholder="Chọn mã nhóm chức năng"
                                                        dataOption={listShow}
                                                        handleChange={(value) => handleEdit(index, 'code', value)}
                                                        onChangeSearch={_.debounce(onChangeSearch, 700)}
                                                        value={row?.code}
                                                        isDisable={!isEdit}
                                                        menuPosition={'fixed'}
                                                    />
                                                </TableCell>
                                                <TableCell align="left">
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
                                                {dataShow?.length > 0 && isEdit ? (
                                                    <TableCell align="left">
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                                                            <img
                                                                src={icons.iconCarbonDelete}
                                                                alt=""
                                                                onClick={() => handleEdit(index, 'deleteFileds')}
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
                            height:200,
                            alignItems: 'center',
                        }}
                    >
                        Không có nhóm chức năng
                    </Box>
                )}
                <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={total} />
            </Paper>
        </Box>
    );
};

export default TableSerivce;
