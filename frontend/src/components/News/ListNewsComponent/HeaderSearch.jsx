import { renderModelByKey } from '@commons/utils';
import SearchButton from '@helpers/GroupButton/SearchButton';
import {
  RangeDateSelect,
  SelectOptionsFilter
} from '@helpers/index';
import { Box, Grid, Typography } from '@material-ui/core';
import Select from '@newCommon/Select';
import TextField from '@newCommon/TextField';
import * as _ from 'lodash';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import GroupButton from './GroupButton';
import useStyles from './styles';
import {icons} from '@assets/index';
import Button from '@newCommon/Button';
import { colors } from '@constants/colors';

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
        resetFilterWork,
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
            id: 6,
            data: [],
            label: t('ngay_tao'),
            placeholder: 'dd/mm/yyyy - dd/mm/yyyy',
            isSearch: false,
            key: 'date_created',
        },
        {
            id: 7,
            data: [],
            label: t('ngay_dang'),
            placeholder: 'dd/mm/yyyy - dd/mm/yyyy',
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
    const [isShowAdvancedSearch, setIsShowAdvancedSearch] = useState(false);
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
        const optionTmp = optionsSelectFieldListNews.filter((item) => item?.id < 8);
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
        console.log('value', value);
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
        // Chỉ áp dụng cho các Select component, không phải TextField hoặc RangeDateSelect
        if (key === 'key_word' || key === 'date_submit' || key === 'date_created') {
            return value || '';
        }
        
        // Nếu value là null/undefined hoặc rỗng, trả về option "Tất cả"
        if (!value || value === '') {
            return { label: t('tat_ca'), value: '' };
        }
        // Nếu value đã là object có format {label, value} thì trả về nguyên
        if (typeof value === 'object' && value.label && value.value) {
            return value;
        }
        // Nếu value là string/number, tìm trong options để trả về object đúng format
        const fieldConfig = optionsSelectFieldListNews.find(item => item.key === key);
        if (fieldConfig) {
            let options = [];
            // Xử lý trường hợp data là array trực tiếp (như filter_hot_news)
            if (Array.isArray(fieldConfig.data)) {
                options = [{ label: t('tat_ca'), value: '' }, ...fieldConfig.data];
            } else {
                options = handleThreadData(fieldConfig.data, key);
            }
            if (Array.isArray(options)) {
                const foundOption = options.find(opt => opt.value === value);
                if (foundOption) {
                    return foundOption;
                }
            }
        }
        return { label: t('tat_ca'), value: '' };
    };

    //choose
    const handleChooseOptions = (key, selectedOption) => {
        // selectedOption có thể là null khi clear selection hoặc là option "Tất cả"
        if (selectedOption?.value && selectedOption?.value !== '') {
            if (key == 'filter_state') {
                const checkUnique = listNewsStateNoSearch.findIndex(
                    (item) => item?.value == selectedOption?.value
                );
                if (checkUnique == -1) {
                    const dataTmp = [...listNewsStateNoSearch];
                    dataTmp.push(selectedOption);
                    setListNewsStateNoSearch(dataTmp);
                }
            }
            if (key == 'filter_user_created') {
                const checkUnique = listUserNewsNoSearch.findIndex(
                    (item) => item?.value == selectedOption?.value
                );
                if (checkUnique == -1) {
                    const dataTmp = [...listUserNewsNoSearch];
                    dataTmp.push(selectedOption);
                    setListUserNewsNoSearch(dataTmp);
                }
            }
        }
        // Truyền selectedOption object đầy đủ cho handleChangeFilterWork
        // Nếu selectedOption là null (clear selection) hoặc option "Tất cả", truyền nguyên
        return handleChangeFilterWork(key, selectedOption);
    };

    const handleThreadData = (key, keyField) => {
        let options = [];
        
        if (dataSearch?.key == 'filter_kind_of_news' && dataSearch?.key_word) {
            options = dataKindOfNews;
        } else if (dataSearch?.key == 'filter_user_created' && dataSearch?.key_word) {
            options = dataUser;
        } else {
            switch (key) {
                case 'listStateNews':
                    options = listNewsStateNoSearch;
                    break;
                case 'listStatusNews':
                    options = listNewsStatusNoSearch;
                    break;
                case 'listkindNews':
                    options = listKindNewsNoSearch;
                    break;
                case 'listUserNews':
                    options = listUserNewsNoSearch;
                    break;
                default:
                    options = [];
            }
        }
        
        // Thêm option "Tất cả" ở đầu tiên
        const allOption = {
            label: t('tat_ca'),
            value: ''
        };
        
        return [allOption, ...options];
    };

    useEffect(() => {
        if (initFilter) {
            setListSelect(initFilter?.checkSaveView);
            setCheckSaveFilter(initFilter?.checkSaveView);
        }
    }, [initFilter]);

    const onClickReset = () => {
        // Reset các state local
        setDataSearch({
            key: '',
            model: '',
            key_word: '',
        });

        // Reset về trạng thái ban đầu của listSelect
        const optionTmp = optionsSelectFieldListNews.filter((item) => item?.id < 8);
        setCheckSaveFilter(optionTmp);
        setListSelect(optionTmp);

        // Ẩn advanced search
        setIsShowAdvancedSearch(false);

        // Gọi hàm reset từ component cha để reset filterWork và gọi API
        if (resetFilterWork) {
            resetFilterWork();
        }
    }

    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>Tìm kiếm</Typography>
            <Grid container className={classes.headerSelect}>
              <div>
                <Box className={classes.BoxSearchInput}>
                  <TextField
                    label={'tên bài viết'}
                    isShowIconSearch={false}
                    placeholder={t('nhap_noi_dung_tim_kiem')}
                    onChange={(event) => handleChangeFilterWork('key_word', event)}
                    value={filterWork['key_word'] || ''}
                  />
                </Box>
              </div>
                {listSelect &&
                    Array.isArray(listSelect) &&
                    listSelect.map((item, index) =>
                        (item?.key === 'date_submit' || item?.key === 'date_created') ? (
                            <div>
                              {
                                isShowAdvancedSearch ?
                                  <>
                                    <Typography className={classes.headerLabel}>
                                      {item?.label}
                                    </Typography>
                                    <RangeDateSelect
                                      sx={{ paddingTop: '5px' }}
                                      keyField={item?.key}
                                      getValueRangeDate={handleChangeFilterWork}
                                      txtPlaceHolder={item?.placeholder}
                                      valueDate={filterWork[item?.key] || null}
                                    />
                                  </>
                                : <></>
                              }

                            </div>
                        ) : item?.isSearch ? (
                            <div className={classes.BoxSelectInput}>
                                <Typography className={classes.headerLabel}>{item?.label}</Typography>
                                <Select
                                    name={item?.key}
                                    placeholder={item?.placeholder}
                                    options={handleThreadData(item?.data, item?.key)}
                                    onChange={(selected) => handleChooseOptions(item?.key, selected)}
                                    value={renderDefaultValue(
                                        item?.key,
                                        filterWork[item?.key]
                                    )}
                                    onInputChange={(inputValue) => handleSearch(item?.key, inputValue)}
                                    isLoading={isLoadingSearch}
                                    isSearchable={true}
                                />
                            </div>
                        ) : (
                            <div className={classes.BoxSelectInput}>
                                <Typography className={classes.headerLabel}>{item?.label}</Typography>
                                <Select
                                    key={`${item?.key}-${JSON.stringify(item?.data)}`}
                                    name={item?.key}
                                    placeholder={item?.placeholder}
                                    options={Array.isArray(item?.data) ? [
                                        { label: t('tat_ca'), value: '' },
                                        ...item?.data
                                    ] : [{ label: t('tat_ca'), value: '' }]}
                                    onChange={(selected) => handleChangeFilterWork(item?.key, selected)}
                                    value={renderDefaultValue(
                                        item?.key,
                                        filterWork[item?.key]
                                    )}
                                    isSearchable={false}
                                />
                            </div>
                        )
                    )}
            </Grid>
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: 32,
                    borderBottom: `1px solid ${colors?.otherBorderC1}`,
                    marginTop: isShowAdvancedSearch ? 20 : 0
                  }}>
                  <div className={classes.boxFilter} onClick={() => setIsShowAdvancedSearch(!isShowAdvancedSearch)}>
                      <p className={classes.textFilter}>{isShowAdvancedSearch ? 'Thu gọn' : 'Tìm kiếm nâng cao'}</p>
                      <img
                        src={isShowAdvancedSearch ? icons?.altArrowUp : icons?.altArrowDown} width={20} height={20} />
                  </div>
                  <div className={classes.boxSearchButton}>
                      <Button onClick={onClickReset} size='small' variant='outline' width={105}>
                          <p className={classes.textSearchButton}>Làm mới</p>
                      </Button>
                      <Button onClick={onClickSearch} size='small' width={109}>
                          <p className={classes.textSearchButton}>Tìm kiếm</p>
                      </Button>
                  </div>
                </Box>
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
