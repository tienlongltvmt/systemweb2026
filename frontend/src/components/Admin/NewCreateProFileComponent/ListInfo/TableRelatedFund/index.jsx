import React, { memo, useEffect, useMemo, useState } from 'react';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import useStyles from './styles';
import { TextFieldDefault } from '@helpers/';
import { useHistory, useLocation, useParams } from 'react-router';
import CustomizedTable from '@commons/CustomizedTable';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import icons from '@assets/icon';
import clsx from 'clsx';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import iconPlus from '@assets/icon/newIconPlus.svg';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';

const defaultValue = [{ id: false, name: '', name_request: '', is_add: true, state: {} }];
const TableRelatedFund = (props) => {
    const { control, isDisabled, handleGetData, dataDefault, style, setValue } = props;
    const classes = useStyles();
    const { id } = useParams();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const history = useHistory();
    const [dataTable, setDataTable] = useState([
        { id: false, name: '', name_request: '', is_add: true, state: {} },
    ]);
    const workStatus = useSelector((state) => state.work.status);
    const location = useLocation();
    const { state } = location;
    const [listReturn, setListReturn] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [paramSearch, setParamSearch] = useState('');
    const [dataSearch, setDataSearch] = useState([]);
    const [isSearchSuccess, setIsSearchSucces] = useState(false);

    const handleChange = (event, row) => {
        const newDataTable = [...dataTable];
        let data;
        if (row.index === 0) {
            data = { ...event?.data, is_add: true };
        } else {
            data = { ...event?.data, is_add: false };
        }
        newDataTable[row.index] = data ? data : null;
        setDataTable(newDataTable);
        
        // Tự động fill name_request vào form khi chọn mã hồ sơ
        if (data?.name_request && setValue) {
            setValue(`name_request-${row.index}`, data.name_request);
        }
        
        if (row?.index !== 0) {
            handleGetData && handleGetData(newDataTable);
        }
    };
    React.useEffect(() => {
        if (!_.isEmpty(paramSearch)) {
            const timeOutId = setTimeout(() => {
                const payload = {
                    data: {
                        login: userInfo?.login,
                        params: {
                            filter_conditions: {
                                keyword: paramSearch,
                            },
                        },
                        limit: 20,
                        page: 1,
                    },
                    key: 'request.request',
                    method: 'get_returned_requests',
                };
                commonApi(payload)
                    .then((res) => {
                        const { data = {} } = res;
                        const { result = {} } = data;
                        const { DATA, MESSAGE = '' } = result;
                        if (res.status === 200 && result.RESULT === 'SUCCESS') {
                            setDataSearch(convertListOptionsReturn(DATA?.records));
                        } else {
                            toastFail(
                                MESSAGE
                                    ? MESSAGE
                                    : t('da_co_loi_xay_ra_khi_lay_danh_sach_ho_so_tra_lai')
                            );
                        }
                    })
                    .catch((error) => {
                        toastFail(
                            error?.data?.MESSAGE
                                ? error?.data?.MESSAGE
                                : t('da_co_loi_xay_ra_khi_lay_danh_sach_ho_so_tra_lai')
                        );
                    })
                    .finally(() => {
                        setIsSearching(false);
                        setIsSearchSucces(true);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
        return;
    }, [paramSearch]);

    const onChangeSearch = (params) => {
        const { inputValue } = params;

        if (!_.isEmpty(inputValue)) {
            setIsSearching(true);
            setParamSearch(inputValue);
        }

        if (_.isEmpty(inputValue)) {
            setDataSearch([]);
            setParamSearch('');
            setIsSearchSucces(false);
        }
    };

    const getDefaultOption = () => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: { filter_conditions: {} },
                limit: 20,
                page: 1,
            },
            key: 'request.request',
            method: 'get_returned_requests',
        };
        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA, MESSAGE = '' } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setListReturn(convertListOptionsReturn(DATA?.records));
                } else {
                    toastFail(
                        MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách hồ sơ trả lại'
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE
                        ? error?.data?.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy danh sách hồ sơ trả lại'
                );
            });
    };

    useEffect(() => {
        getDefaultOption();
    }, []);

    useEffect(() => {
        if (id && Array.isArray(dataDefault) && dataDefault?.length > 0) {
            if (isDisabled) {
                return setDataTable(dataDefault?.filter((i) => !i?.is_add));
            }
            setDataTable([...defaultValue, ...dataDefault]);
        }
    }, [dataDefault, id, isDisabled]);

    const convertListOptionsReturn = (data = []) => {
        if (Array.isArray(data) && data?.length > 0) {
            return data.map((i) => {
                return {
                    id: i.id,
                    label: `${i.name}==${i.name_request}`,
                    value: i.id,
                    data: i,
                };
            });
        }
        return [];
    };
    const dataOption = dataSearch && isSearchSuccess ? dataSearch : listReturn;

    const columns = useMemo(() => {
        return [
            {
                id: 1,
                title: 'ma_ho_so',
                key: '',
                minWidth: 250,
                render: (row) => {
                    const value =
                        row && row?.id && row?.name
                            ? {
                                  id: row?.id,
                                  label: row?.name,
                                  value: row?.id,
                              }
                            : null;
                    const listIdsSelected = dataTable.map((i) => i.id);
                    const listOption = dataOption.filter(
                        (item) => !listIdsSelected.includes(item?.id)
                    );
                    const isHidden = isDisabled && row?.is_add ? true : false;

                    const handleChangePage = () => {
                        if (!isDisabled) return;
                        history.push(`${PATH_ROUTE.detailRequestNew}/${row?.id}`);
                    };
                    return (
                        <div
                            className={classes.clone}
                            style={{
                                visibility: isHidden && 'hidden',
                                cursor: 'pointer',
                            }}
                            onClick={handleChangePage}
                        >
                            <SelectFieldSearch
                                name={`name-${row.index}`}
                                placeholder={t('chon_ma_ho_so')}
                                control={control}
                                dataOption={isSearching ? [] : listOption}
                                isSearching={isSearching}
                                handleChange={(event) => handleChange(event, row)}
                                onChangeSearch={_.debounce(onChangeSearch, 20)}
                                value={value}
                                isDisable={isDisabled || row?.isReadOnly}
                                // menuPosition='fixed'
                                styles={{
                                    indicatorsContainer: (styles, { data }) => ({
                                        ...styles,
                                        display: 'none',
                                    }),
                                    control: (styles) => ({
                                        ...styles,
                                        borderRadius: '8px',
                                        border: '1px solid #E3E3E3 !important',
                                    }),
                                    singleValue: (styles) => ({
                                        ...styles,
                                        color: '#343434',
                                    }),
                                }}
                            />
                        </div>
                    );
                },
            },
            {
                id: 2,
                title: 'tieu_de',
                key: '',
                minWidth: 350,
                render: (row) => {
                    const isHidden = isDisabled && row?.is_add ? true : false;
                    return (
                        <div className={classes.clone} style={{ visibility: isHidden && 'hidden' }} title={row?.name_request}>
                            <TextFieldDefault
                                key={`name_request-${row.index}-${row?.name_request || 'empty'}`}
                                isNoLabel={true}
                                placeholder={t('ten_tieu_de')}
                                control={control}
                                name={`name_request-${row.index}`}
                                disabled={true}
                                textDefault={row?.name_request}
                            />
                        </div>
                    );
                },
            },
            {
                id: 2,
                title: 'trang_thai',
                key: 'state',
                minWidth: 100,
                render: (row) => {
                    return (
                        <div className={classes.clone}>
                            <img src={icons[row?.state?.code]}></img>
                        </div>
                    );
                },
            },
            {
                id: 3,
                title: '',
                key: '',
                minWidth: 101,
                width: 101,
                render: (row) => {
                    return (
                        <div
                            className={classes.divAction}
                            style={{
                                visibility: (isDisabled || row?.isReadOnly) && 'hidden',
                            }}
                        >
                            {dataTable?.length > 1 && (
                                <img
                                    src={icons.NewUIClose}
                                    alt=''
                                    width={20}
                                    height={20}
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => handleRemoveField(row)}
                                />
                            )}
                        </div>
                    );
                },
            },
        ];
    }, [dataTable, dataSearch, listReturn, isSearching, isDisabled, isSearchSuccess]);
    const handleAddField = () => {
        if (isDisabled) return;
        const newData = dataTable.map((i) => {
            return {
                ...i,
                is_add: false,
            };
        });

        const newDataTable = [...newData, ...defaultValue];
        setDataTable(newDataTable);
        
        if (setValue) {
            newDataTable.forEach((row, index) => {
                if (row.is_add) {
                    setValue(`name_request-${index}`, '');
                } else {
                    setValue(`name_request-${index}`, row?.name_request || '');
                }
            });
        }
        
        handleGetData && handleGetData(newDataTable);
    };
    const handleRemoveField = (row) => {
        if (isDisabled) return;
        const currentData = [...dataTable];
        currentData.splice(row?.index, 1);
        setDataTable(currentData);
        
        if (setValue) {
            dataTable.forEach((item, index) => {
                setValue(`name_request-${index}`, '');
            });
            
            currentData.forEach((item, index) => {
                setValue(`name_request-${index}`, item?.name_request || '');
            });
        }
        
        handleGetData && handleGetData(currentData);
    };
    useEffect(() => {
        if (state?.related_bid && workStatus.isCloneWork) {
            let nowData = [...defaultValue];
            nowData.push({
                id: state.id,
                name_request: state?.related_bid?.name_request ?? false,
                name: state?.related_bid?.name ?? '',
                isReadOnly: true,
            });
            setDataTable(nowData ?? []);
        }
    }, [state, workStatus.isCloneWork]);
    return (
        <Box className={`${clsx(classes.root, { [classes.rootCreate]: !id })} ho-so-lien-quan`} style={style}>
            <CustomizedGroupTable
                defaultCollapse
                dataSource={dataTable}
                columns={columns}
                // isDivide={true}
                hideExpandIcon={true}
                {...(Array.isArray(dataTable) && dataTable.length > 0 && {
                    styleScrollX: {
                        overflowX: 'unset',
                        overflowY: 'unset',
                        xl: { overflowX: 'unset' },
                    }
                })}
            />
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    marginTop: '8px',
                    width: 'fit-content',
                }}
                onClick={() => handleAddField()}
            >
                <img src={iconPlus} />
                <span
                    style={{
                        frontSize: '14px',
                        fontWeight: 500,
                        color: '#005FAF',
                        marginLeft: '12px',
                    }}
                >
                    {t('them_ho_so')}
                </span>
            </div>
        </Box>
    );
};
export default TableRelatedFund;
