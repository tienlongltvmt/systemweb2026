import React, { useState, useEffect } from 'react';
import { Grid, Box, Typography } from '@material-ui/core';
import {
    SelectOptionsFilter,
    SelectFieldNoSearch,
    SelectField,
    RangeDateSelect,
} from '@helpers/index';
import useStyles from './styles';
import { colors } from '@constants/colors';
import { useSelector } from 'react-redux';
import { renderModelByKey } from '@commons/utils';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import GroupButton from './GroupButton';
import { LoadingHelper } from '@helpers/index';
import Button from '@material-ui/core/Button';
import { useForm } from 'react-hook-form';
import { getUserInfoAruze } from '@commons/storage';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as _ from 'lodash';
import { useTranslation } from 'react-i18next';

const HeaderSearchComponent = (props) => {
    const {
        handleChangeFilterWork,
        filterWork,
        handleSearchData,
        onClickSearch,
        initFilter,
        handleAction,
        dataButtons,
        dataNewsState,
        dataNewsStatus,
        dataKindNews,
        dataNewUser,
        setCheckSaveFilter,
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    // eslint-disable-next-line no-undef
    const { innerWidth, innerHeight } = window;
    const listHotNews = [
        {
            id: 1,
            value: '1',
            label: t('noi_bat'),
        },
        {
            id: 2,
            value: '0',
            label: t('khong_noi_bat'),
        },
    ];
    const optionsSelectFieldListNews = [
        {
            id: 1,
            data: 'listkindNews',
            label: t('nhom_tin'),
            placeholder: t('chon_nhom_tin'),
            key: 'filter_kind_of_news',
            isSearch: true,
            widthElement: 200,
        },
        {
            id: 2,
            data: 'listStateNews',
            label: t('trang_thai'),
            placeholder: t('chon_trang_thai'),
            key: 'filter_state',
            isSearch: true,
            widthElement: 200,
        },
        {
            id: 3,
            data: 'listStatusNews',
            label: t('tinh_trang'),
            placeholder: t('chon_tinh_trang'),
            key: 'filter_status',
            isSearch: true,
            widthElement: 200,
        },
        {
            id: 4,
            data: listHotNews,
            label: t('trang_thai_noi_bat'),
            placeholder: t('chon_trang_thai_noi_bat'),
            key: 'filter_hot_news',
            isSearch: false,
            widthElement: 200,
        },
        {
            id: 5,
            data: 'listUserNews',
            label: t('nguoi_tao'),
            placeholder: t('chon_nguoi_tao'),
            key: 'filter_user_created',
            isSearch: true,
            widthElement: 200,
        },
        {
            id: 6,
            data: [],
            label: t('ngay_tao'),
            placeholder: t('chon_ngay_tao'),
            isSearch: false,
            key: 'date_created',
        },
        {
            id: 7,
            data: [],
            label: t('ngay_dang'),
            placeholder: t('chon_ngay_dang'),
            isSearch: false,
            key: 'date_submit',
        },
    ];

    //state
    const [listSelect, setListSelect] = useState([]);
    const [dataOptions, setDataOptions] = useState([]);
    const [dataKindOfNews, setDataKindOfNews] = useState([]);
    const [dataUser, setDataUser] = useState([]);
    const [dataSearch, setDataSearch] = useState({
        key: '',
        model: '',
        key_word: '',
    });
    // const [listDataSearch,setListDataSearch] =useState([]);
    const { setValue } = useForm();
    const [listNewsStateNoSearch, setListNewsStateNoSearch] = useState([]);
    const [listNewsStatusNoSearch, setListNewsStatusNoSearch] = useState([]);
    const [listKindNewsNoSearch, setListKindNewsNoSearch] = useState([]);
    const [listUserNewsNoSearch, setListUserNewsNoSearch] = useState([]);
    //selector
    const listNewsState = dataNewsState;
    const listNewsStatus = dataNewsStatus;
    const listKindNews = dataKindNews;
    const listUser = dataNewUser;
    const isLoadingSearch = useSelector((state) => state?.project?.status?.isLoadingSearch);
    // const [isLoadingExport, setIsLoadingExport] = useState(false);
    const history = useHistory();

    const isCheckScreen = innerWidth > 1024 ? 5 : innerWidth < 1024 && innerWidth > 900 ? 4 : 3;

    useEffect(() => {
        handleDefaultOption();
    }, []);

    // useEffect(()=>{
    //     handleDataSearchApi();
    // },[dataSearchApi]);

    useEffect(() => {
        setValue('isDisable', false);
    }, []);

    useEffect(() => {
        if (listNewsState && listNewsState.length > 0) {
            if (_.isEmpty(String(dataSearch.key_word))) {
                handleDataNewsStateNoSearch();
            }
        }
    }, [listNewsState]);

    useEffect(() => {
        if (listNewsStatus && listNewsStatus.length > 0) {
            if (_.isEmpty(String(dataSearch.key_word))) {
                handleDataNewsStatusNoSearch();
            }
        }
    }, [listNewsStatus]);

    useEffect(() => {
        if (listKindNews && listKindNews.length > 0) {
            handleDataKindNews();
            if (_.isEmpty(String(dataSearch.key_word))) {
                handleDataKindNewsNoSearch();
            }
        }
    }, [listKindNews]);

    useEffect(() => {
        if (listUser && listUser.length > 0) {
            handleDataUser();
            if (_.isEmpty(String(dataSearch.key_word))) {
                handleDataUserNoSearch();
            }
        }
    }, [listUser]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (dataSearch?.key_word) {
                handleSearchData(dataSearch);
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [dataSearch]);

    const handleDefaultOption = () => {
        const optionTmp = optionsSelectFieldListNews.filter((item) => item?.id < 5);
        const optionLeftTmp = optionsSelectFieldListNews.filter((item) => item?.id > 4);
        setCheckSaveFilter(optionTmp);
        setListSelect(optionTmp);
        setDataOptions(optionLeftTmp);
    };

    // const handleDataSearchApi=()=>{
    //     const dataSearchTmp = [];
    //     !_.isEmpty(dataSearchApi) && dataSearchApi.map(item=>{
    //         dataSearchTmp.push({
    //             label:item?.name,
    //             value:item?.id
    //         });
    //     });
    //     setListDataSearch(dataSearchTmp);
    // };

    const handleDataKindNews = () => {
        const dataTmp = [];
        listKindNews.map((item) => {
            dataTmp.push({
                label: item?.name,
                value: item?.id,
            });
        });
        setDataKindOfNews(dataTmp);
    };

    const handleDataUser = () => {
        const dataTmp = [];
        listUser.map((item) => {
            dataTmp.push({
                label: item?.name,
                value: item?.id,
            });
        });
        setDataUser(dataTmp);
    };

    const handleDataKindNewsNoSearch = () => {
        const dataTmp = [];
        listKindNews.map((item) => {
            dataTmp.push({
                label: item?.name,
                value: item?.id,
            });
        });
        setListKindNewsNoSearch(dataTmp);
    };

    const handleDataUserNoSearch = () => {
        const dataTmp = [];
        listUser.map((item) => {
            dataTmp.push({
                label: item?.name,
                value: item?.id,
            });
        });
        setListUserNewsNoSearch(dataTmp);
    };

    const handleDataNewsStatusNoSearch = () => {
        const dataTmp = [];
        listNewsStatus.map((item) => {
            dataTmp.push({
                label: item?.string,
                value: item?.value,
            });
        });
        setListNewsStatusNoSearch(dataTmp);
    };

    const handleDataNewsStateNoSearch = () => {
        const dataTmp = [];
        listNewsState.map((item) => {
            dataTmp.push({
                label: item?.string,
                value: item?.value,
            });
        });
        setListNewsStateNoSearch(dataTmp);
    };

    const handleSearch = (key, value) => {
        const modelSearch = renderModelByKey(key);
        setDataSearch({
            key: key,
            model: modelSearch,
            key_word: value,
        });
    };

    const handleChooseVisible = (value) => () => {
        const currentIndex = listSelect.findIndex((item) => item?.key == value?.key);
        let newChecked = [...listSelect];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        newChecked.sort(function (a, b) {
            return a?.id - b?.id;
        });
        setListSelect(newChecked);
        setCheckSaveFilter(newChecked);
    };

    const renderDefaultValue = (key, value) => {
        switch (key) {
            default:
                return value;
        }
    };

    //choose
    const handleChooseOptions = (key, value) => {
        if (value?.value) {
            if (key == 'filter_state') {
                const checkUnique = listNewsStateNoSearch.findIndex(
                    (item) => item?.value == value?.value
                );
                if (checkUnique == -1) {
                    const dataTmp = listNewsStateNoSearch;
                    dataTmp.push(value);
                    setListNewsStateNoSearch(dataTmp);
                }
            }
            if (key == 'filter_user_created') {
                const checkUnique = listUserNewsNoSearch.findIndex(
                    (item) => item?.value == value?.value
                );
                if (checkUnique == -1) {
                    const dataTmp = listUserNewsNoSearch;
                    dataTmp.push(value);
                    setListUserNewsNoSearch(dataTmp);
                }
            }
        }
        return handleChangeFilterWork(key, value);
    };

    const handleThreadData = (key, keyField) => {
        if (dataSearch?.key == 'filter_kind_of_news' && dataSearch?.key_word) {
            return dataKindOfNews;
        }
        if (dataSearch?.key == 'filter_user_created' && dataSearch?.key_word) {
            return dataUser;
        }
        switch (key) {
            case 'listStateNews':
                return listNewsStateNoSearch;
            case 'listStatusNews':
                return listNewsStatusNoSearch;
            case 'listkindNews':
                return listKindNewsNoSearch;
            case 'listUserNews':
                return listUserNewsNoSearch;

            default:
                return key;
        }
    };

    useEffect(() => {
        if (initFilter) {
            setListSelect(initFilter?.checkSaveView);
            setCheckSaveFilter(initFilter?.checkSaveView);
        }
    }, [initFilter]);
    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>{t('danh_sach_bai_dang')}</Typography>
            <Grid container className={classes.headerSelect}>
                <Box style={{ paddingBottom: 15 }}>
                    <SelectOptionsFilter
                        handleChooseOptions={handleChooseVisible}
                        dataOptions={dataOptions}
                        checkListItem={listSelect}
                        isShowIconFilter
                    />
                </Box>
                <Box style={{ height: 35, display: 'flex', alignItems: 'centers' }}>
                    <Typography style={{ fontSize: 16, fontWeight: '500', color: colors?.black }}>
                        {t('bo_loc')}:&emsp;
                    </Typography>
                </Box>
                {listSelect &&
                    Array.isArray(listSelect) &&
                    listSelect.map((item, index) =>
                        item?.key === 'date_submit' || item?.key === 'date_created' ? (
                            <div style={{ paddingBottom: 27, marginRight: 12 }}>
                                <Typography style={{ paddingBottom: 7, paddingTop: 3 }}>
                                    {item?.label}
                                </Typography>
                                <RangeDateSelect
                                    sx={{ paddingTop: '5px' }}
                                    keyField={item?.key}
                                    getValueRangeDate={handleChangeFilterWork}
                                    txtPlaceHolder={item?.placeholder}
                                    valueDate={renderDefaultValue(item?.key, filterWork[item?.key])}
                                />
                            </div>
                        ) : item?.isSearch ? (
                            <div style={{ marginRight: 12, paddingBottom: 10 }}>
                                <Typography>{item?.label}</Typography>
                                <SelectField
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    propStyles={{ marginRight: 12, paddingBottom: 10 }}
                                    placeholder={item?.placeholder}
                                    data={handleThreadData(item?.data, item?.key)}
                                    handleOnChange={handleChooseOptions}
                                    defaultValue={renderDefaultValue(
                                        item?.key,
                                        filterWork[item?.key]
                                    )}
                                    handleInputChange={handleSearch}
                                    isSearching={isLoadingSearch}
                                    stylePlaceHoler={classes.stylePlaceHoler}
                                />
                            </div>
                        ) : (
                            <div style={{ marginRight: 12, paddingBottom: 10 }}>
                                <Typography>{item?.label}</Typography>
                                <SelectFieldNoSearch
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    propStyles={{ marginRight: 12, paddingBottom: 10 }}
                                    placeholder={item?.placeholder}
                                    data={item?.data}
                                    handleOnChange={handleChangeFilterWork}
                                    defaultValue={renderDefaultValue(
                                        item?.key,
                                        filterWork[item?.key]
                                    )}
                                    stylePlaceHoler={classes.stylePlaceHoler}
                                />
                            </div>
                        )
                    )}
                <div style={{ width: 220, marginRight: 12, paddingBottom: 10 }}>
                    <Box className={classes.BoxSearchInput} style={{ paddingTop: 14 }}>
                        <InputSearchComponent
                            isShowIconSearch={false}
                            placeholder={t('nhap_noi_dung_tim_kiem')}
                            onChangeSearch={(event) => handleChangeFilterWork('key_word', event)}
                            value={renderDefaultValue('key_word', filterWork['key_word'])}
                        />
                    </Box>
                </div>
                <div style={{ paddingTop: 14 }} className={classes.boxSearchButton}>
                    <SearchButton onClick={onClickSearch} style={{ padding: '0px !important' }} />
                </div>
            </Grid>
            <Box
                style={{
                    display: 'flex',
                    gap: 16,
                    marginTop: 16,
                    paddingBottom: 16,
                }}
            >
                {dataButtons?.length > 0 &&
                    dataButtons.map((item, index) => {
                        return (
                            <GroupButton
                                title={item.name}
                                styleButton={item.code}
                                onClick={() => handleAction(item)}
                            />
                        );
                    })}

                {/* <LoadingHelper openDialog={isLoadingExport} /> */}
            </Box>
        </div>
    );
};
export default HeaderSearchComponent;
