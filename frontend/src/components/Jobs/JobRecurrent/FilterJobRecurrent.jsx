import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import CustomPopover from '@newCommon/CustomPopover';
import { getListDepartmentApi } from '@services/apis/department';
import { getListCategoryV2 } from '@services/apis/workflow';
import { commonApi } from '@services/apis/common';
import { convertDataListDescription } from '@constants/shared';
import _ from 'lodash';
import { Box, Grid, Typography } from '@material-ui/core';
import { getUserInfoAruze } from '@commons/storage';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';
import {
    importantOptions
} from '@constants/options';
import { useMemo } from 'react';
import SelectSearch from './SelectSearch';

const FilterJobRecurrent = (props) => {
  const { setCheckedOptionFilter, checkedOptionFilter, handSearch } = props;
  const classes = useStyles();
  const userInfo = getUserInfoAruze();

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      contentSearch: '',
      workType: null,
      criticalLevel: null,
      createDate: [],         // dùng array để giữ range
      effectiveDate: [],
      implement: [],           // multi select
      createUser: [],          // multi select
      departmentImplement: [], // multi
    },
  });
const { t } = useTranslation();
  // Các state để chứa các options data từ server
  const [works, setWorks] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [createUsersData, setCreateUsersData] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [usersPage, setUsersPage] = useState(1);
  const [createUsersPage, setCreateUsersPage] = useState(1);
  const [usersHasMore, setUsersHasMore] = useState(true);
  const [createUsersHasMore, setCreateUsersHasMore] = useState(true);
  const [usersLoadingMore, setUsersLoadingMore] = useState(false);
  const [createUsersLoadingMore, setCreateUsersLoadingMore] = useState(false);
  const [implementQuery, setImplementQuery] = useState('');
  const [createUserQuery, setCreateUserQuery] = useState('');

  const filterButtonRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [groupWidth, setGroupWidth] = useState(undefined);
  const [totalRecordPerformer, setTotalRecordPerformer] = useState(0);
  const [totalRecordCreateUser, setTotalRecordCreateUser] = useState(0);
  const open = Boolean(anchorEl);
  const id = open ? 'filter-job-recurrent' : undefined;

    const initialUsersDataRef = useRef([]);
    const initialCreateUsersDataRef = useRef([]);
  
  // Callback để nhận groupWidth từ CustomPopover
  const handleGroupWidthChange = (width) => {
    setGroupWidth(width);
  };

  // Load initial data for works, departments
  useEffect(() => {
    const payload = { login: userInfo.login, limit: 100, page: 1 };
    Promise.all([getListCategoryV2(payload), getListDepartmentApi(payload)]).then(
      ([resCat, resDept]) => {
        const w = resCat.data.result.DATA.map((val) => ({
          id: val.id,
          value: val.id,
          label: val.name,
        }));
        setWorks(w);
        setDepartments(convertDataListDescription(resDept.data.result.list_department));
      }
    );
  }, []);

  // Load initial user list
  useEffect(() => {
    const payloadUsers = {
      data: {
        login: userInfo.login,
        params: { limit: 20, page: 1 },
      },
      key: 'res.users',
      method: 'get_users',
    };
    commonApi(payloadUsers).then((res) => {
      const records = res?.data?.result?.DATA?.records || [];
      const lst = records.map((val) => ({
        id: val.id,
        value: val.id,
        label:
          val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
      }));
      setUsersData(lst);
      setCreateUsersData(lst);
        // store initial copies
        initialUsersDataRef.current = lst;
        initialCreateUsersDataRef.current = lst;
      setTotalRecordPerformer(res?.data?.result?.DATA?.total_records || 0);
      setTotalRecordCreateUser(res?.data?.result?.DATA?.total_records || 0);
      setUsersPage(1);
      setCreateUsersPage(1);
      setUsersHasMore(records.length >= 100);
      setCreateUsersHasMore(records.length >= 100);
    });
  }, []);

  // Handler để gọi API khi search “implement” hoặc “createUser”
  const onChangeSearchHandler = async ({ fieldName, inputValue }) => {
    if (!inputValue || inputValue.trim() === '') {
      // nếu input rỗng => bạn có thể reset options hoặc giữ nguyên
      // Ví dụ: giữ nguyên usersData, không reset thành []
      if (fieldName === 'implement') {
        setImplementQuery('');
        setUsersPage(1);
        setUsersHasMore(true);
          // reset to initial data
          setUsersData(initialUsersDataRef.current || []);
      } else if (fieldName === 'createUser') {
        setCreateUserQuery('');
        setCreateUsersPage(1);
        setCreateUsersHasMore(true);
          // reset to initial data
          setCreateUsersData(initialCreateUsersDataRef.current || []);
      }
      return;
    }
    setIsSearching(true);
    try {
      const payload = {
        data: {
          login: userInfo.login,
          params: {
            name: inputValue,
            limit: 20,
            page: 1,
          },
        },
        key: 'res.users',
        method: 'get_users',
      };
      const res = await commonApi(payload);
      const records = res?.data?.result?.DATA?.records || [];
      const lst = records.map((val) => ({
        id: val.id,
        value: val.id,
        label:
          val.name && val.work_email
            ? `${val.name} (${val.work_email})`
            : val.name,
      }));
      // nếu đang search implement → cập nhật usersData
      if (fieldName === 'implement') {
        setUsersData(lst);
        setTotalRecordPerformer(res?.data?.result?.DATA?.total_records || 0);
        setImplementQuery(inputValue.trim());
        setUsersPage(1);
        setUsersHasMore(records.length >= 50);
      } else if (fieldName === 'createUser') {
        setCreateUsersData(lst);
        setTotalRecordCreateUser(res?.data?.result?.DATA?.total_records || 0);
        setCreateUserQuery(inputValue.trim());
        setCreateUsersPage(1);
        setCreateUsersHasMore(records.length >= 50);
      }
    } catch (err) {
      console.error('Search user error:', err);
    }
    setIsSearching(false);
  };

  // load more khi cuộn tới đáy dropdown
  const handleLoadMoreUsers = async (fieldName) => {
    if (fieldName === 'implement') {
      if (usersLoadingMore || !usersHasMore) return;
      setUsersLoadingMore(true);
      try {
        const nextPage = usersPage + 1;
        const hasQuery = implementQuery && implementQuery.trim() !== '';
        const limit = hasQuery ? 50 : 100;
        const payload = {
          data: {
            login: userInfo.login,
            params: {
              ...(hasQuery ? { name: implementQuery } : {}),
              limit,
              page: nextPage,
            },
          },
          key: 'res.users',
          method: 'get_users',
        };
        const res = await commonApi(payload);
        const records = res?.data?.result?.DATA?.records || [];
        setTotalRecordPerformer(res?.data?.result?.DATA?.total_records || 0);
        const more = records.map((val) => ({
          id: val.id,
          value: val.id,
          label: val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
        }));
        // nối và khử trùng lặp theo id
        setUsersData((prev) => {
          const map = new Map(prev.map((u) => [u.id, u]));
          more.forEach((u) => map.set(u.id, u));
          return Array.from(map.values());
        });
        setUsersPage(nextPage);
        setUsersHasMore(records.length >= limit);
      } catch (e) {
        console.error('Load more implement error:', e);
      }
      setUsersLoadingMore(false);
    } else if (fieldName === 'createUser') {
      if (createUsersLoadingMore || !createUsersHasMore) return;
      setCreateUsersLoadingMore(true);
      try {
        const nextPage = createUsersPage + 1;
        const hasQuery = createUserQuery && createUserQuery.trim() !== '';
        const limit = hasQuery ? 50 : 100;
        const payload = {
          data: {
            login: userInfo.login,
            params: {
              ...(hasQuery ? { name: createUserQuery } : {}),
              limit,
              page: nextPage,
            },
          },
          key: 'res.users',
          method: 'get_users',
        };
        const res = await commonApi(payload);
        const records = res?.data?.result?.DATA?.records || [];
        setTotalRecordCreateUser(res?.data?.result?.DATA?.total_records || 0);
        const more = records.map((val) => ({
          id: val.id,
          value: val.id,
          label: val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
        }));
        setCreateUsersData((prev) => {
          const map = new Map(prev.map((u) => [u.id, u]));
          more.forEach((u) => map.set(u.id, u));
          return Array.from(map.values());
        });
        setCreateUsersPage(nextPage);
        setCreateUsersHasMore(records.length >= limit);
      } catch (e) {
        console.error('Load more createUser error:', e);
      }
      setCreateUsersLoadingMore(false);
    }
  };

  // handler cuộn: khi chạm đáy (threshold 12px) thì gọi loadMore
  const onScrollLoadMore = _.throttle((fieldName, distance) => {
    if (distance <= 12) {
      handleLoadMoreUsers(fieldName);
    }
  }, 400);

  const handleClick = () => {
    const el = filterButtonRef.current;
    if (el) {
      if (open) {
        setAnchorEl(null);
      } else {
        setAnchorEl(el);
      }
    }
  };
  const handleClose = () => setAnchorEl(null);

  const handleApplyFilter = () => {
    handleSubmit(onSubmit)();
    setAnchorEl(null);
  };

  const handleReset = () => {
    reset({
      contentSearch: '',
      workType: null,
      criticalLevel: null,
      createDate: [],
      effectiveDate: [],
      implement: [],
      createUser: [],
      departmentImplement: [],
    });
  };

  const onSubmit = useCallback((data) => {
    const params = {
      keyword: data.contentSearch,
      default_impact: data.criticalLevel?.key,
      from_date:
        data.createDate && data.createDate.length > 0
          ? data.createDate[0].format('YYYY-MM-DD')
          : undefined,
      to_date:
        data.createDate && data.createDate.length > 1
          ? data.createDate[1].format('YYYY-MM-DD')
          : undefined,
      effective_from_date:
        data.effectiveDate && data.effectiveDate.length > 0
          ? data.effectiveDate[0].format('YYYY-MM-DD')
          : undefined,
      effective_to_date:
        data.effectiveDate && data.effectiveDate.length > 1
          ? data.effectiveDate[1].format('YYYY-MM-DD')
          : undefined,
      user_id: implement?.id,
      create_uid: createUser?.id,
      assign_department_ids:
        Array.isArray(data.departmentImplement) &&
        data.departmentImplement.length > 0
          ? data.departmentImplement.map((d) => d.id)
          : undefined,
      value: {
        type_menu: data.workType?.id,
        filter_domain_important_id: data.criticalLevel?.key,
      },
      category_id: data.workType?.id,
    };
    handSearch(params);
    // handleClose();
  }, [handSearch, implement, createUser, handleClose]);

  useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';
                
                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    handleSubmit(onSubmit)();
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleSubmit, onSubmit]);

    const contentSearch = watch('contentSearch');
    const workType = watch('workType');
    const criticalLevel = watch('criticalLevel');
    const createDate = watch('createDate');
    const effectiveDate = watch('effectiveDate');
    const departmentImplement = watch('departmentImplement');
    const implement = watch('implement');
    const createUser = watch('createUser');

    // Tự động gọi search khi thay đổi loại công việc, phòng ban, phân loại thông tin
    const isFirstRender = useRef(true);
    useEffect(() => {
        // Bỏ qua lần render đầu tiên
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        // Tự động gọi search khi có thay đổi
        handleSubmit(onSubmit)();
    }, [workType, criticalLevel, departmentImplement]);

const activeFiltersTotal = useMemo(() => {
    let total = 0;
    // if (String(contentSearch).trim()) total += 1;
    // if (workType) total += 1;
    // if (criticalLevel) total += 1;
    if (Array.isArray(createDate) && createDate.length === 2 && createDate[0] && createDate[1]) total += 1;
    if (Array.isArray(effectiveDate) && effectiveDate.length === 2 && effectiveDate[0] && effectiveDate[1]) total += 1;
    // if (Array.isArray(departmentImplement) && departmentImplement.length > 0) total += 1;
    if (implement?.id) total += 1;
    if (createUser?.id) total += 1;
    return total;
}, [contentSearch, workType, criticalLevel, createDate, effectiveDate, departmentImplement, implement, createUser]);

const debouncedOnChangeSearch = useMemo(() => _.debounce(onChangeSearchHandler, 500), [onChangeSearchHandler]);

const handleSearchWorkType = async ({inputValue}) => {
  const query = inputValue?.trim() || '';
  try {
    const payload = {
      login: userInfo.login,
      limit: 50,
      page: 1,
      name: inputValue,
      filter_condition: {keyword: query},
    };
    const res = await getListCategoryV2(payload);
    const workList = res.data.result.DATA.map((val) => ({
      id: val.id,
      value: val.id,
      label: val.name,
    }));
    setWorks(workList);
  } catch (err) {
    console.error('Search workType error:', err);
  }
};


  return (
      <Box>
          <Grid container spacing={2}
                style={{
                    paddingBottom: 20,
                    borderBottom:'1px solid #E3E3E3'
                }}
          >
              <Grid item xs={12} sm={12} md={12} lg={10}>
                  <Grid container spacing={2} className='group-input' style={{flexWrap: 'nowrap'}}>
                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="contentSearch"
                              control={control}
                              render={({ field }) => (
                                  <InputSearchComponent
                                      {...field}
                                      error={errors.contentSearch}
                                      title={t('ten_cong_viec')}
                                      placeholder={t('nhap_ten_cong_viec')}
                                      labelMarginBottom={12}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="workType"
                              control={control}
                              render={({ field }) => (
                                  <SelectSearch
                                      {...field}
                                      control={control}
                                      label={t('loai_cong_viec')}
                                      placeholder={t('tat_ca')}
                                      dataOption={works}
                                      labelMarginBottom={12}
                                      onChangeSearch={_.debounce(handleSearchWorkType, 500)}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="departmentImplement"
                              control={control}
                              render={({ field }) => (
                                  <SelectFieldSearch
                                      {...field}
                                      isMulti
                                      control={control}
                                      label={t('phong_ban')}
                                      placeholder={t('tat_ca')}
                                      dataOption={departments}
                                      labelMarginBottom={12}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="criticalLevel"
                              control={control}
                              render={({ field }) => (
                                  <SelectFieldSearch
                                      {...field}
                                      control={control}
                                      label={t('phan_loai_thong_tin')}
                                      placeholder={t('tat_ca')}
                                      dataOption={importantOptions}
                                      labelMarginBottom={12}

                                  />
                              )}
                          />
                      </Grid>
                  </Grid>
              </Grid>

              <Grid item xs={12} sm={12} md={12} lg={2} className={classes.actions}>
                  <Typography>&nbsp;</Typography>
                  <Box className={classes.buttonGroup}>
                      <div ref={filterButtonRef}>
                          <ButtonIcon
                              iconSvg={icons.iconFilterHl}
                              onClick={handleClick}
                              titleTooltip="Bộ lọc nâng cao"
                              buttonStyles={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #005FAF' }}
                              iconStyles={{ width: 20, height: 20 }}
                              total={activeFiltersTotal}
                              labelMarginBottom={12}
                          />
                      </div>
                      <ButtonContainer
                          onClick={handleSubmit(onSubmit)}
                          styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                          style={{ backgroundColor: '#669FCF', borderRadius: '50px', padding: '9.5px 24px', height: 'auto', width: '100%' }}
                          title={t('tim_kiem')}
                      />
                  </Box>
              </Grid>
          </Grid>

          <CustomPopover
              id={id}
              open={open}
              anchorEl={anchorEl}
              onClose={handleClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              minWidth={groupWidth || 500}
              marginTop={6}
              paperPadding="28px 24px"
              onGroupWidthChange={handleGroupWidthChange}
          >
              <Box sx={{ width: '100%' }}>
                  <Grid container spacing={2}>
                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="implement"
                              control={control}
                              render={({ field }) => (
                                  <SelectSearch
                                      {...field}
                                      // isMulti
                                      control={control}
                                      label={t('nguoi_thuc_hien')}
                                      placeholder={t('tat_ca')}
                                      dataOption={usersData}
                                      onChangeSearch={debouncedOnChangeSearch}
                                      isSearching={isSearching}
                                      // onScroll={onScrollLoadMore}
                                      // isLoadMore={usersLoadingMore}
                                      labelMarginBottom={12}
                                      totalRecord={totalRecordPerformer}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="createUser"
                              control={control}
                              render={({ field }) => (
                                  <SelectSearch
                                      {...field}
                                      control={control}
                                      // isMulti
                                      label={t('nguoi_tao')}
                                      placeholder={t('tat_ca')}
                                      dataOption={createUsersData}
                                      onChangeSearch={debouncedOnChangeSearch}
                                      isSearching={isSearching}
                                      // onScroll={onScrollLoadMore}
                                      // isLoadMore={createUsersLoadingMore}
                                      labelMarginBottom={12}
                                      totalRecord={totalRecordCreateUser}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Typography className={classes.txtLabel}>{t('ngay_tao')}</Typography>
                          <Controller
                              name="createDate"
                              control={control}
                              render={({ field }) => (
                                  <RangeDatePicker
                                      {...field}
                                      value={field.value}
                                      onChange={(v) => field.onChange(v)}
                                      placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
                                      labelMarginBottom={12}
                                      editable={false}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Typography className={classes.txtLabel}>{t('ngay_hieu_luc')}</Typography>
                          <Controller
                              name="effectiveDate"
                              control={control}
                              render={({ field }) => (
                                  <RangeDatePicker
                                      {...field}
                                      value={field.value}
                                      onChange={(v) => field.onChange(v)}
                                      placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
                                      labelMarginBottom={12}
                                      editable={false}
                                  />
                              )}
                          />
                      </Grid>
                  </Grid>

                  <Box display="flex" alignItems="start" justifyContent="center" style={{ marginTop: '28px', gap: '16px' }}>
                      <Button size="small" variant="outline" width={105} onClick={handleReset}
                              disabled={activeFiltersTotal === 0}
                      >
                          <p className={classes.textSearchButton}>Làm mới</p>
                      </Button>
                      <Button size="small" width={105} backgroundColor="#669FCF" onClick={handleApplyFilter}
                              disabled={activeFiltersTotal === 0}
                      >
                          <p className={classes.textSearchButton}>Áp dụng</p>
                      </Button>
                  </Box>
              </Box>
          </CustomPopover>
      </Box>
  );
};

export default FilterJobRecurrent;
