import { renderModelByKey } from '@commons/utils';
import SearchButton from '@helpers/GroupButton/SearchButton';
import {
  RangeDateSelect,
  SelectOptionsFilter
} from '@helpers/index';
import { Box, Grid, Typography } from '@material-ui/core';
import Select from '@newCommon/Select';
import TextField from '@newCommon/TextField';
import CustomPopover from '@newCommon/CustomPopover';
import * as _ from 'lodash';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import GroupButton from './GroupButton';
import useStyles from './styles';
import { icons } from '@assets/index';
import Button from '@newCommon/Button';
import { colors } from '@constants/colors';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import { RangeDatePicker } from '@commons/ReangeDatePicker';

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
    selected,
    setFilterWork
  } = props;
  const classes = useStyles();
  const { t } = useTranslation();
  // eslint-disable-next-line no-undef
  const { innerWidth, innerHeight } = window;
  const responseSelectMax1800 = window.innerWidth < 1800;
  // State cho popup filter
  const filterButtonRef = React.useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [groupWidth, setGroupWidth] = useState(undefined);
  const [optionsSelectFieldListNews, setOptionsSelectFieldListNews] = useState([]);
  const [optionsSelectFieldListNewsAdvanced, setOptionsSelectFieldListNewsAdvanced] = useState([]);
  const open = Boolean(anchorEl);
  const id = open ? 'filter-news-advanced' : undefined;
  
  // Callback để nhận groupWidth từ CustomPopover
  const handleGroupWidthChange = (width) => {
    setGroupWidth(width);
  };
  const [flags, setFlags] = useState({
    isExportExcel: false,
    isDelete: false,
    isCreate: false
  });
  const { isTablet } = useGetWindowSize();
  const isSmTablet = window.innerWidth < 900;

  function getFlags(data) {
    const codes = data.map(item => item.code);

    return {
      isExportExcel: codes.includes('export_excel'),
      isDelete: codes.includes('delete'),
      isCreate: codes.includes('create')
    };
  }

  useEffect(() => {
    setFlags(getFlags(dataButtons));
  }, [dataButtons]);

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

  useEffect(() => {
    setOptionsSelectFieldListNews(isTablet ? []
      :
      [
        {
          id: 1,
          data: 'listkindNews',
          label: t('nhom_tin'),
          placeholder: t('tat_ca'),
          key: 'filter_kind_of_news',
          isSearch: true,
          widthElement: 200,
        },
        {
          id: 2,
          data: 'listStateNews',
          label: t('trang_thai'),
          placeholder: t('tat_ca'),
          key: 'filter_state',
          isSearch: true,
          widthElement: 200,
        },
        {
          id: 3,
          data: 'listStatusNews',
          label: t('tinh_trang'),
          placeholder: t('tat_ca'),
          key: 'filter_status',
          isSearch: true,
          widthElement: 200,
        },
      ]);
    setOptionsSelectFieldListNewsAdvanced(
      isTablet ? [
        {
          id: 1,
          data: 'listkindNews',
          label: t('nhom_tin'),
          placeholder: t('tat_ca'),
          key: 'filter_kind_of_news',
          isSearch: true,
          widthElement: 200,
        },
        {
          id: 2,
          data: 'listStateNews',
          label: t('trang_thai'),
          placeholder: t('tat_ca'),
          key: 'filter_state',
          isSearch: true,
          widthElement: 200,
        },
        {
          id: 3,
          data: 'listStatusNews',
          label: t('tinh_trang'),
          placeholder: t('tat_ca'),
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
      ]
        :
        [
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
        ]);
  }, [isTablet]);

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

  // Hàm tính toán số lượng filter đã được áp dụng
  const getActiveFilterCount = () => {
    let count = 0;

    // Kiểm tra filter_hot_news
    if (filterWork?.filter_hot_news && filterWork.filter_hot_news !== '' && filterWork.filter_hot_news !== 'all') {
      count++;
    }

    // Kiểm tra date_created
    if (
      Array.isArray(filterWork?.date_created) &&
      filterWork.date_created.length > 0 &&
      filterWork.date_created.some(d => d && d !== '' && d !== 'undefined' && d !== null)
    ) {
      count++;
    }
    // Kiểm tra date_submit
    if (
      Array.isArray(filterWork?.date_submit) &&
      filterWork.date_submit.length > 0 &&
      filterWork.date_submit.some(d => d && d !== '' && d !== 'undefined' && d !== null)
    ) {
      count++;
    }

    return count;
  };

  //selector
  const listNewsState = dataNewsState;
  const listNewsStatus = dataNewsStatus;
  const listKindNews = dataKindNews;
  const listUser = dataNewUser;
  const isLoadingSearch = useSelector((state) => state?.project?.status?.isLoadingSearch);
  // const [isLoadingExport, setIsLoadingExport] = useState(false);

  useEffect(() => {
    handleDefaultOption();
  }, [optionsSelectFieldListNews]);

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

  /**
   * Initializes default filter options by separating basic and advanced options
   */
  const handleDefaultOption = () => {
    const optionTmp = optionsSelectFieldListNews.filter((item) => item?.id < 4);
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

  /**
   * Processes and formats news kind data for select options
   */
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

  /**
   * Processes and formats user data for select options
   */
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

  /**
   * Handles search input changes and updates search data
   * @param {string} key - The search field key
   * @param {string} value - The search input value
   */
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

  /**
   * Renders default values for form fields based on their type and current value
   * @param {string} key - The field key
   * @param {any} value - The current field value
   * @returns {any} The formatted default value
   */
  const renderDefaultValue = (key, value) => {
    // Only applies to Select components, not TextField or RangeDateSelect
    if (key === 'key_word' || key === 'date_submit' || key === 'date_created') {
      return value || '';
    }

    // If value is null/undefined or empty, return "All" option
    if (!value || value === '') {
      return { label: '', value: '' };
    }
    // If value is already an object with {label, value} format, return as is
    if (typeof value === 'object' && value.label && value.value) {
      return value;
    }
    // If value is string/number, find in options to return correct format object
    const fieldConfig =
      [...optionsSelectFieldListNews, ...optionsSelectFieldListNewsAdvanced].find(item => item.key === key);
    if (fieldConfig) {
      let options = [];
      // Handle case where data is direct array (like filter_hot_news)
      if (Array.isArray(fieldConfig.data)) {
        options = [{ label: t('tat_ca'), value: 'all' }, ...fieldConfig.data];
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
    return { label: '', value: '' };
  };

  /**
   * Handles option selection from dropdown components
   * @param {string} key - The field key
   * @param {Object|null} selectedOption - The selected option object or null for clear
   * @returns {any} Result from handleChangeFilterWork
   */
  const handleChooseOptions = (key, selectedOption) => {
    // selectedOption can be null when clearing selection or selecting "All" option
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
    // Pass complete selectedOption object to handleChangeFilterWork
    // If selectedOption is null (clear selection) or "All" option, pass as is
    return handleChangeFilterWork(key, selectedOption);
  };

  /**
   * Processes and returns data options for select components based on search state
   * @param {string} key - The data key to process
   * @param {string} keyField - The field key (unused but kept for compatibility)
   * @returns {Array} Array of options with "All" option prepended
   */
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

    // Add "All" option at the beginning
    const allOption = {
      label: t('tat_ca'),
      value: 'all'
    };

    return [allOption, ...options];
  };

  useEffect(() => {
    if (initFilter) {
      setListSelect(initFilter?.checkSaveView);
      setCheckSaveFilter(initFilter?.checkSaveView);
    }
  }, [initFilter]);

  /**
   * Resets all filter states to their initial values
   */
  const onClickReset = () => {
    // Reset local states
    setDataSearch({
      key: '',
      model: '',
      key_word: '',
    });

    // Reset to initial state of listSelect
    const optionTmp = optionsSelectFieldListNews.filter((item) => item?.id < 8);
    setCheckSaveFilter(optionTmp);
    setListSelect(optionTmp);

    // Hide advanced search
    setIsShowAdvancedSearch(false);

    handleChangeFilterWork('date_created', '');
    handleChangeFilterWork('date_submit', '');
    // Call reset function from parent component to reset filterWork and call API
    if (resetFilterWork) {
      resetFilterWork();
    }
  };

  /**
   * Handles opening the filter popup
   */
  const handleFilterClick = () => {
    const el = filterButtonRef.current;
    if (el) {
      if (open) {
        setAnchorEl(null);
      } else {
        setAnchorEl(el);
      }
    }
  };

  /**
   * Handles closing the filter popup
   */
  const handleFilterClose = () => {
    setAnchorEl(null);
  };

  /**
   * Handles applying filter and search
   */
  const handleApplyFilter = () => {
    setAnchorEl(null);
    if (typeof onClickSearch === 'function') {
      onClickSearch(filterWork);
    }
  };

  /**
   * Toggles the advanced search visibility and closes the popup
   */
  const handleToggleAdvancedSearch = () => {
    setIsShowAdvancedSearch(!isShowAdvancedSearch);
    handleFilterClose();
  };

  return (
    <div className={classes.headerContainer}>
      {!isTablet && <Typography className={classes.headerSearchTitle}>Tìm kiếm</Typography>}
      <Grid container className={classes.headerSelect}>
        <div className={`${classes.headerSelectContent} group-input`}
         style={{ gap: 16, flexWrap: 'wrap', flex: '1'}}>
          <div className='1-input'>
            <Box className={classes.BoxSearchInput}>
              <TextField
                label={isTablet ? '' : 'Tên bài viết'}
                showSearchIcon={true}
                placeholder={'Tên bài viết/ Tác giả '}
                onChange={(event) => handleChangeFilterWork('key_word', event)}
                value={filterWork['key_word'] || ''}
                // customWidth={responseSelectMax1800 ? 'auto' : '100%'}
                height={40}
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
                        <RangeDatePicker
                          value={filterWork[item?.key] || []}
                          onChange={(value) => handleChangeFilterWork(item?.key, value)}
                          placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
                        />
                      </>
                      : null
                  }

                </div>
              ) : item?.isSearch ? (
                <div className={`${classes.BoxSelectInput} group-select`}>
                  <Typography className={classes.headerLabel}>{item?.label}</Typography>
                  <Select
                    name={item?.key}
                    placeholder={item?.placeholder}
                    options={handleThreadData(item?.data, item?.key)}
                    onChange={(selected) => {
                      handleChooseOptions(item?.key, selected);
                      if (typeof onClickSearch === 'function') {
                        const overrides = {
                          ...filterWork,
                          params: {
                            ...filterWork.params,
                            page: 1,
                            filter_conditions: {
                              ...filterWork.params.filter_conditions,
                              ...(item?.key === 'filter_state' ? { state: selected?.value || '' } : {}),
                              ...(item?.key === 'filter_status' ? { status: selected?.value || '' } : {}),
                              ...(item?.key === 'filter_kind_of_news' ? { kind_of_news_id: selected?.value || '' } : {}),
                            },
                          },
                          ...(item?.key === 'filter_state' ? { filter_state: selected?.value || '' } : {}),
                          ...(item?.key === 'filter_status' ? { filter_status: selected?.value || '' } : {}),
                          ...(item?.key === 'filter_kind_of_news' ? { filter_kind_of_news: selected?.value || '' } : {}),
                        };
                        onClickSearch(overrides);
                      }
                    }}
                    value={renderDefaultValue(
                      item?.key,
                      filterWork[item?.key]
                    )}
                    onInputChange={(inputValue) => handleSearch(item?.key, inputValue)}
                    isLoading={isLoadingSearch}
                    isSearchable={true}
                    // width={responseSelectMax1800 ? 'unset' : 311.75}
                    height={40}
                  />
                </div>
              ) : (
                <div className={`${classes.BoxSelectInput}`}>
                  <Typography className={classes.headerLabel}>{item?.label}</Typography>
                  <Select
                    key={`${item?.key}-${JSON.stringify(item?.data)}`}
                    name={item?.key}
                    placeholder={item?.placeholder}
                    options={Array.isArray(item?.data) ? [
                      { label: t('tat_ca'), value: 'all' },
                      ...item?.data
                    ] : [{ label: t('tat_ca'), value: 'all' }]}
                    onChange={(selected) => handleChangeFilterWork(item?.key, selected)}
                    value={renderDefaultValue(
                      item?.key,
                      filterWork[item?.key]
                    )}
                    isSearchable={false}
                    // width={responseSelectMax1800 ? 'unset' : 311.75}
                    height={40}
                  />
                </div>
              )
            )}
        </div>

        <div className={classes.boxFilterSearch}>
          <div className={classes.boxFilterSearchNumber}>{getActiveFilterCount()}</div>
          <div ref={filterButtonRef}>
            <img
              height={40}
              width={40}
              src={icons.filterList}
              alt='filterList'
              onClick={handleFilterClick}
              style={{ cursor: 'pointer' }}
            />
          </div>
          <Button onClick={() => {
            onClickSearch();
          }} size='large' width={109}>
            <p className={classes.textSearchButton}>Tìm kiếm</p>
          </Button>
        </div>

        {/* CustomPopover Filter */}
        <CustomPopover
          id={id}
          open={open}
          anchorEl={anchorEl}
          onClose={handleFilterClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          minWidth={groupWidth || 500}
          marginTop={6}
          paperPadding="28px 24px"
          onGroupWidthChange={handleGroupWidthChange}
        >
          <div className={classes.popoverContainer} style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {optionsSelectFieldListNewsAdvanced.map((item, index) =>
                (item?.key === 'date_submit' || item?.key === 'date_created') ? (
                  <div key={item?.key} style={{ flex: 1, minWidth: '200px' }} className='date-picker'>
                    <Typography className={classes.headerLabel}>
                      {item?.label}
                    </Typography>
                    <RangeDatePicker
                      value={filterWork[item?.key] || []}
                      onChange={(value) => handleChangeFilterWork(item?.key, value)}
                      placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
                    />
                  </div>
                ) : item?.isSearch ? (
                  <div key={item?.key} className={classes.BoxSelectInput} style={{ flex: 1, minWidth: '200px' }}>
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
                      // width={isTablet ? 302 : 311.75}
                      height={40}
                    />
                  </div>
                ) : (
                  <div key={item?.key} className={classes.BoxSelectInput} style={{ flex: 1, minWidth: '200px' }}>
                    <Typography className={classes.headerLabel}>{item?.label}</Typography>
                    <Select
                      key={`${item?.key}-${JSON.stringify(item?.data)}`}
                      name={item?.key}
                      placeholder={item?.placeholder}
                      options={Array.isArray(item?.data) ? [
                        { label: t('tat_ca'), value: 'all' },
                        ...item?.data
                      ] : [{ label: t('tat_ca'), value: 'all' }]}
                      onChange={(selected) => handleChangeFilterWork(item?.key, selected)}
                      value={renderDefaultValue(
                        item?.key,
                        filterWork[item?.key]
                      )}
                      isSearchable={false}
                      // width={isTablet ? 302 : 311.75}
                      height={40}
                    />
                  </div>
                )
              )}
            </div>
            
            <div className={classes.boxButtonFilter} style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '16px',
              marginTop: '16px'
            }}>
              <Button size='small' variant='outline' width={105} onClick={onClickReset}
                      disabled={getActiveFilterCount() === 0}
              >
                <p className={classes.textSearchButton}>Làm mới</p>
              </Button>
              <Button size='small' width={105} onClick={handleApplyFilter}
                      disabled={getActiveFilterCount() === 0}
              >
                <p className={classes.textSearchButton}>Áp dụng</p>
              </Button>
            </div>
          </div>
        </CustomPopover>

      </Grid>
      <div style={{ margin: '28px 0', height: '1px', backgroundColor: colors.otherBorderC1, opacity: 1 }} />
      {/* <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: 32,
                    borderBottom: `1px solid ${colors?.otherBorderC1}`,
                    marginTop: isShowAdvancedSearch ? 20 : 0
                  }}>
                  <div className={classes.boxSearchButton}>
                      <Button onClick={onClickReset} size='small' variant='outline' width={105}>
                          <p className={classes.textSearchButton}>Làm mới</p>
                      </Button>
                  </div>
                </Box> */}
      <Box
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 16,
        }}
        className={classes.actionContainer}
      >
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <p
            className={classes.textTitle}>Danh sách tin</p>
          {
            selected.length > 0 && <>
              {flags.isDelete && (
                <Button
                  size={'xlarge'}
                  variant='outline'
                  backgroundColor={colors.brandMainC800}
                  textColor={colors.white}
                  onClick={() => handleAction(dataButtons.find(item => item.code === 'delete'))}
                  width={isTablet ? 68 : 114}>
                  <div className={classes.containerButton}>
                    <img width={24} height={24} src={icons.trashBinTrash} alt='trashBinTrash' />
                    {!isTablet && <p className={classes.textButton}>Xóa</p>}
                  </div>
                </Button>
              )}

              <Button
                onClick={() => handleAction(dataButtons.find(item => item.code === 'approve'))}
                size={'xlarge'}
                textColor={colors.white}
                backgroundColor={colors.brandSecondC800}
                width={isTablet ? 68 : 210}>
                <div className={classes.containerButton}>
                  <img width={24} height={24} src={icons.checkRead} alt='checkRead' />
                  {!isTablet && <p className={classes.textButton}>Phê duyệt tất cả</p>}
                </div>
              </Button>
            </>
          }

        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {flags.isExportExcel && <Button size={'xlarge'} variant='outline' width={isTablet ? 68 : 148}
            onClick={() => handleAction(dataButtons.find(item => item.code === 'export_excel'))}>
            <div className={classes.containerButton}>
              <img width={24} height={24} src={icons.fileXcel} alt='fileXcel' />
              {!isTablet && <p className={classes.textButton}>Xuất tệp</p>}
            </div>
          </Button>}
          {flags.isCreate && <Button size={'xlarge'} width={isTablet ? 68 : 161}
            onClick={() => handleAction(dataButtons.find(item => item.code === 'create'))}>
            <div className={classes.containerButton}>
              <img width={24} height={24} src={icons.plus} alt='plus' />
              {!isTablet && <p className={classes.textButton}>Thêm mới</p>}
            </div>
          </Button>}
        </div>
        {/* <LoadingHelper openDialog={isLoadingExport} /> */}
      </Box >
    </div >
  );
};
export default HeaderSearchComponent;
