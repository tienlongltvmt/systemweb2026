import React, { memo, useEffect, useState } from 'react';
import { TableContainer, TableCellDetail, TableCellIcon, LoadingHelper } from '@helpers/index';
import { PageComponent } from '@helpers';
import { Typography, Box, Checkbox, TableCell, Button, TableRow } from '@material-ui/core';
import HeaderSearchComponent from './HeaderSearch';
import { PATH_ROUTE } from '@constants/pathRoute';

import { useHistory, useLocation } from 'react-router';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import useStyles from '@components/Admin/configuration/TableConfiGuration/styles';
import moment from 'moment';
import TableConfiguration from '@components/Admin/configuration/TableConfiGuration';
import { columsProject, nameColumns } from './colums';
import DialogNews from './DialogNews';
import { toastSuccess, toastFail } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import { convertDateToSubmit } from '@constants/shared';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import * as settingCommonAction from '@services/actions/settingCommon';
import _ from 'lodash';
import { colors } from '@constants/colors';

const ListNewsComponent = (props) => {
    const [listSelect, setListSelect] = useState([]);
    const dispatch = useDispatch();
    const history = useHistory();
    const [selected, setSelected] = useState([]);
    const classes = useStyles();
    const { ChangePageDetail, onClickSave, handleCloneWork } = props;
    const [param, setParam] = useState('');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dataNewUser, setdDataNewUser] = useState([]);
    const [dataKindNews, setDataKindOfNews] = useState([]);
    const [dataNewsStatus, setDataNewsStatus] = useState([]);
    const [dataNewsState, setDataNewsState] = useState([]);

    const [checkSaveFilter, setCheckSaveFilter] = useState([]);
    const userInfoAruze = getUserInfoAruze();
    const location = useLocation();
    const { t } = useTranslation();

    useEffect(() => {
        setListSelect(columsProject);
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: '/' },
            { label: 'Danh sách bản tin', path: PATH_ROUTE.newsPost }
        ]));
        // Set show icon back for news list page
        dispatch(settingCommonAction.setShowIconBack(false));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    const [filterWork, setFilterWork] = useState(
        location?.state
            ? location?.state
            : {
                  login: userInfoAruze.login,
                  params: {
                      limit: 20,
                      page: 1,
                      filter_conditions: {},
                  },
              }
    );

    const payload = {
        data: {
            ...filterWork,
        },
        key: 'insider.news',
        method: 'get_insider_news_list',
    };

    const handleGetList = (data) => {
        setLoading(true);
        commonApi(data)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setData(DATA);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('loi_xay_ra_khi_lay_danh_sach_bai_dang'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_bai_dang')
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                setLoading(false);
            });
    };
    const { records = [], total_record = '', buttons = [] } = data;
    const dataNews = records;
    const dataButtons = buttons;

    useEffect(() => {
        // handleGetList(payload)
        getListNewsUser();
        getListkindNews();
        getListStatusNews();
        getListStateNews();
    }, []);

    const getListkindNews = () => {
        const payload = {
            data: {
                login: userInfoAruze.login,
            },
            key: 'insider.news',
            method: 'get_kind_of_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataKindOfNews(DATA?.DATA);
                } else {
                    return '';
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_nhom_tin')
                );
                console.log(error, '<<<------error');
            });
    };

    const getListStatusNews = () => {
        const payload = {
            data: {
                login: userInfoAruze.login,
                params: {
                    field: 'status',
                },
            },
            key: 'insider.news',
            method: 'get_selection_field_info',
        };

        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataNewsStatus(DATA);
                } else {
                    return '';
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_tinh_trang')
                );
                console.log(error, '<<<------error');
            });
    };

    const getListStateNews = () => {
        const payload = {
            data: {
                login: userInfoAruze.login,
                params: {
                    field: 'state',
                },
            },
            key: 'insider.news',
            method: 'get_selection_field_info',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataNewsState(DATA);
                } else {
                    return '';
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_trang_thai')
                );
                console.log(error, '<<<------error');
            });
    };

    const getListNewsUser = (name = '') => {
        const payload = {
            data: {
                login: userInfoAruze.login,
                params: {
                    name,
                },
            },
            key: 'res.users',
            method: 'get_users',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setdDataNewUser(DATA?.records);
                } else {
                    return '';
                }
            })
            .catch((error) => {
                toastFail(error?.result?.MESSAGE ? error.result.MESSAGE : t('da_co_loi_xay_ra'));
                console.log(error, '<<<------error');
            });
    };

    const handleChooseOptions = (value) => () => {
        const currentIndex = listSelect.findIndex((item) => item?.key == value?.key);
        const newChecked = [...listSelect];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        newChecked.sort(function (a, b) {
            return a?.id - b?.id;
        });
        setListSelect(newChecked);
    };

    const handleChangePage = (id) => {
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.viewNews.slice(1)}/${id}`, '_blank');
    };

    const handleChangeFilterWork = (key, value) => {
        if (key === 'perPage') {
            const payload = {
                ...filterWork,
                params: {
                    limit: value,
                    page: 1,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                    },
                },
            };
            handleGetList({ data: payload, key: 'insider.news', method: 'get_insider_news_list' });
        }
        if (key === 'page') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: value,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                    },
                },
            });
        }
        if (key === 'key_word') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        keyword: value ? value : '',
                    },
                },
                [key]: value ? value : '',
            });
        }
        if (key === 'filter_state') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        state: value?.value ? value?.value : '',
                    },
                },
                [key]: value?.value ? value?.value : '',
            });
        }
        if (key === 'filter_status') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        status: value?.value ? value?.value : '',
                    },
                },
                [key]: value?.value ? value?.value : '',
            });
        }
        if (key === 'filter_kind_of_news') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        kind_of_news_id: value?.value ? value?.value : '',
                    },
                },
                [key]: value?.value ? value?.value : '',
            });
        }
        if (key === 'filter_hot_news') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        hot_news: value?.value ? +value?.value : '',
                    },
                },
                [key]: value?.value ? value?.value : '',
            });
        }
        if (key === 'filter_user_created') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        author_id: value?.value ? value?.value : '',
                    },
                },
                [key]: value?.value ? value?.value : '',
            });
        }
        if (key === 'date_created') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,
                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        create_date:
                            value?.length > 0
                                ? [
                                      convertDateToSubmit(
                                          value?.[0].format(userInfoAruze?.format_lang?.date_format)
                                      ),
                                      convertDateToSubmit(
                                          value?.[1].format(userInfoAruze?.format_lang?.date_format)
                                      ),
                                  ] || false
                                : [],
                    },
                },
                [key]: value ? [`${value[0]}`, `${value[1]}`] : '',
            });
        }
        if (key === 'date_submit') {
            return setFilterWork({
                ...filterWork,
                params: {
                    page: 1,

                    limit: 20,
                    filter_conditions: {
                        ...filterWork.params.filter_conditions,
                        date_submit:
                            value?.length > 0
                                ? [
                                      convertDateToSubmit(
                                          value?.[0].format(userInfoAruze?.format_lang?.date_format)
                                      ),
                                      convertDateToSubmit(
                                          value?.[1].format(userInfoAruze?.format_lang?.date_format)
                                      ),
                                  ] || false
                                : [],
                    },
                },
                [key]: value ? [`${value[0]}`, `${value[1]}`] : '',
            });
        } else {
            return setFilterWork({
                ...filterWork,
                page: 1,
                [key]: value?.value || false,
            });
        }
    };

    const onClickSearch = () => {
        getListNewsList(filterWork);
    };

    const handleSearchData = (data) => {
        if (data?.key === 'filter_user_created') {
            getListNewsUser(data?.key_word);
        }
    };

    useEffect(() => {
        getListNewsList(filterWork);
    }, [filterWork?.params?.page]);

    const getListNewsList = (payload) => {
        if (payload) {
            const { filter_conditions } = payload.params;

            const key = Object.keys(filter_conditions);

            if (Array.isArray(key) && key.length > 0) {
                const filterEmpty = key.filter((item) => {
                    return filter_conditions[item] === '';
                });

                if (filterEmpty.length > 0) {
                    filterEmpty.forEach((element) => {
                        delete filter_conditions[element];
                    });
                    const filter = {
                        params: {
                            filter_conditions: filter_conditions,
                            limit: 20,
                            page: payload.params.page,
                        },
                        login: userInfoAruze?.info,
                    };
                    handleGetList({
                        data: filter,
                        key: 'insider.news',
                        method: 'get_insider_news_list',
                    });
                } else {
                    handleGetList({
                        data: payload,
                        key: 'insider.news',
                        method: 'get_insider_news_list',
                    });
                }
            } else {
                handleGetList({
                    data: payload,
                    key: 'insider.news',
                    method: 'get_insider_news_list',
                });
            }
        }
    };

    const tableRow = (item, isItemSelected, labelId, handleClick, filterWork) => {
        return (
            <TableRow
                className={classes.TableRowData}
                hover
                onClick={(event) => handleClick(event, item?.id)}
                role='checkbox'
                aria-checked={isItemSelected}
                tabIndex={-1}
                selected={isItemSelected}
            >
                <TableCell padding='checkbox' classes={classes.TableCell}>
                    <div style={{ display: 'flex' }}>
                        <Checkbox
                            checked={isItemSelected}
                            inputProps={{
                                'aria-label': 'select all desserts',
                            }}
                            labelStyle={{color: 'white'}}
                            iconStyle={{fill: 'red'}}
                            sx={{
                              height: 24,
                              width: 24,
                              '& .MuiSvgIcon-root': { 
                                  fontSize: 20,
                                  borderRadius: '6px',
                                  border: '2px solid',
                                  borderColor: '#1976d2',
                                  backgroundColor: '#ffffff',
                                  width: '20px',
                                  height: '20px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                              },
                              color: 'transparent',
                              '&.Mui-checked': {
                                  color: '#1976d2',
                                  '& .MuiSvgIcon-root': {
                                      borderColor: '#1976d2',
                                      backgroundColor: '#ffffff',
                                  },
                              },
                              '& .MuiCheckbox-indeterminate': {
                                  color: '#1976d2',
                                  '& .MuiSvgIcon-root': {
                                      borderColor: '#1976d2',
                                      backgroundColor: '#ffffff',
                                  },
                              },
                              '&:hover': {
                                  backgroundColor: 'transparent',
                                  '& .MuiSvgIcon-root': {
                                      borderColor: '#1976d2',
                                  },
                              },
                              padding: '4px',
                          }}
                        />
                    </div>
                </TableCell>
                {listSelect.map((column) => {
                    return column.render(
                        {
                            item,
                            handleClick,
                            ChangePageDetail,
                            userInfoAruze,
                            handleCloneWork,
                            isItemSelected,
                        },
                        handleChangePage
                    );
                })}
            </TableRow>
        );
    };

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                getListNewsList(filterWork);
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [filterWork]);

    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');

    const openDialog = (key) => {
        setVisibleDialog(true);
        setTypeDialog(key);
    };

    const closeDialog = (action) => {
        setVisibleDialog(false);
        setTypeDialog('');
        setSelected([]);
        action && handleGetList(payload);
    };
    const handleActionsWork = (key) => {
        const ListPopup = ['delete_news', 'public_news', 'undisclosed_news'];
        if (_.includes(ListPopup, key)) {
            return openDialog(key);
        }
    };

    const ExportExcelAction = async () => {
        const API_END_POINT = process.env.URL_API;
        const FILE_DOWNLOAD_EXCEL = `${API_END_POINT}/v2/common/download/insider.news/report_list`;
        setLoading(true);
        let paramsForm = new FormData();
        paramsForm.append('login', userInfoAruze?.login);
        paramsForm.append(
            'params',
            JSON.stringify({ filter_conditions: filterWork?.params?.filter_conditions })
        );
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };

        const result = await axios({
            url: FILE_DOWNLOAD_EXCEL,
            method: 'POST',
            data: paramsForm,
            headers: headers,
        });
        if (result?.data?.RESULT === 'ERROR') {
            toastFail(result?.data?.MESSAGE || t('xuat_excel_that_bai'));
            setLoading(false);
        } else
            axios({
                url: FILE_DOWNLOAD_EXCEL,
                method: 'POST',
                data: paramsForm,
                responseType: 'blob', // important
                headers: headers,
            }).then((response) => {
                setLoading(false);
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                let nameDownload =
                    t('danh_sach_bai_dang') + moment(Date.now()).format('DD/MM/YYYY') + '.xlsx';
                link.setAttribute('download', nameDownload); //or any other extension
                document.body.appendChild(link);
                link.click();
            });
    };

    const renderKeyPopUp = (data) => {
        switch (data) {
            case 'public':
                return 'public_news';
            case 'delete':
                return 'delete_news';
            case 'undisclosed':
                return 'undisclosed_news';
            default:
                return '';
        }
    };

    const handlePopUpAction = (data) => {
        if (selected.length > 0) {
            setParam({
                ids: selected,
            });
            handleActionsWork(renderKeyPopUp(data));
        } else {
            toastFail(t('vui_long_tich_chon_bai_dang'));
        }
    };

    const handleAction = (item) => {
        if (item?.code === 'create') {
            history.push({
                pathname: PATH_ROUTE.createNews,
            });
            return;
        }
        if (item?.code === 'export_excel') {
            ExportExcelAction();
            return;
        }
        handlePopUpAction(item?.code);
    };

    const onCloseDialog = () => {
        setLoading(false);
    };

    const resetFilterWork = () => {
        const initialFilterWork = {
            login: userInfoAruze.login,
            params: {
                limit: 20,
                page: 1,
                filter_conditions: {},
            },
        };
        setFilterWork(initialFilterWork);
    };

    console.log('dataNews', dataNews)

    return (
        <PageComponent showAll onClickSave={onClickSave}>
            <LoadingHelper openDialog={loading} onCloseDialog={onCloseDialog} />
            <HeaderSearchComponent
                filterWork={filterWork}
                handleChangeFilterWork={handleChangeFilterWork}
                handleSearchData={handleSearchData}
                onClickSearch={onClickSearch}
                handleAction={handleAction}
                dataButtons={dataButtons}
                dataNewsState={dataNewsState}
                dataNewsStatus={dataNewsStatus}
                dataKindNews={dataKindNews}
                dataNewUser={dataNewUser}
                setCheckSaveFilter={setCheckSaveFilter}
                initFilter={location?.state}
                resetFilterWork={resetFilterWork}
            />
            <TableConfiguration
                hasCheckBox={true}
                dataTable={dataNews}
                columns={listSelect}
                listHideColumns={listSelect}
                nameColumns={nameColumns}
                tableRow={tableRow}
                selected={selected}
                setSelected={setSelected}
                filterList={filterWork}
                setFilterList={setFilterWork}
                handleChangePageList={handleChangeFilterWork}
                pagination={{
                    defaultValue: 1,
                    selected: true,
                    totalRecord: total_record ? total_record : 0,
                }}
                handleChooseOptions={handleChooseOptions}
                isShow={false}
                hasAction={true}
                listColumn={columsProject}
                checkListItem={listSelect}
                hiddenFilter
                hiddenActionSearch={true}
                hiddenCollapse={true}
            />
            {visibleDialog && (
                <DialogNews
                    openDialog={visibleDialog}
                    typeDialog={typeDialog}
                    closeDialog={closeDialog}
                    param={param}
                />
            )}
        </PageComponent>
    );
};

export default ListNewsComponent;

const styles = {
    iconStyles: {
        width: 10,
        height: 20,
    },
};
