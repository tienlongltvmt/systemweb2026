import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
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
import { SELECT_PAGE_SIZE, LOAD_MORE_THRESHOLD } from '@commons/Pagination/constants/pagination';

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
      implement: null,        // SINGLE select (user_id: implement?.id)
      createUser: null,       // SINGLE select (create_uid: createUser?.id)
      departmentImplement: [], // multi
    },
  });
const { t } = useTranslation();
  // Các state cho works
  const [works, setWorks] = useState([]);
  const [worksPage, setWorksPage] = useState(1);
  const [worksHasMore, setWorksHasMore] = useState(true);
  const [worksLoadingMore, setWorksLoadingMore] = useState(false);
  
  const filterButtonRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [groupWidth, setGroupWidth] = useState(undefined);
  const open = Boolean(anchorEl);
  const id = open ? 'filter-job-recurrent' : undefined;
  
  // Callback để nhận groupWidth từ CustomPopover
  const handleGroupWidthChange = (width) => {
    setGroupWidth(width);
  };

  // Load initial data for works only
  useEffect(() => {
    const payload = { login: userInfo.login, limit: SELECT_PAGE_SIZE, page: 1 };
    getListCategoryV2(payload).then((resCat) => {
      const w = resCat.data.result.DATA.map((val) => ({
        id: val.id,
        value: val.id,
        label: val.name,
      }));
      setWorks(w);
      setWorksHasMore(w.length >= SELECT_PAGE_SIZE);
      setWorksPage(1);
    });
  }, []);

  // Load more for works
  const handleLoadMoreWorks = async () => {
    if (worksLoadingMore || !worksHasMore) return;
    
    setWorksLoadingMore(true);
    try {
      const nextPage = worksPage + 1;
      const payload = { login: userInfo.login, limit: SELECT_PAGE_SIZE, page: nextPage };
      const res = await getListCategoryV2(payload);
      const records = res.data.result.DATA || [];
      
      const more = records.map((val) => ({
        id: val.id,
        value: val.id,
        label: val.name,
      }));
      
      setWorks((prev) => {
        const map = new Map(prev.map((w) => [w.id, w]));
        more.forEach((w) => map.set(w.id, w));
        return Array.from(map.values());
      });
      setWorksPage(nextPage);
      setWorksHasMore(records.length >= SELECT_PAGE_SIZE);
    } catch (e) {
      console.error('Load more works error:', e);
    }
    setWorksLoadingMore(false);
  };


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
    setValue('createDate', []);
    setValue('effectiveDate', []);
    setValue('implement', null);
    setValue('createUser', null);
    handleSubmit(onSubmit)();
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
                                  <SelectFieldSearch
                                      {...field}
                                      control={control}
                                      label={t('loai_cong_viec')}
                                      placeholder={t('tat_ca')}
                                      dataOption={works}
                                      labelMarginBottom={12}
                                      onChangeSearch={_.debounce(handleSearchWorkType, 500)}
                                      isLoadMore={worksLoadingMore}
                                      loadMore={handleLoadMoreWorks}
                                      hasMore={worksHasMore}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="departmentImplement"
                              control={control}
                              render={({ field }) => (
                                  <SelectWithPagination
                                      {...field}
                                      control={control}
                                      isMulti
                                      label={t('phong_ban')}
                                      placeholder={t('tat_ca')}
                                      labelMarginBottom={12}
                                      apiConfig={{
                                          customApi: getListDepartmentApi,
                                          transformData: (response) => {
                                              const records = response?.data?.result?.list_department || [];
                                              return convertDataListDescription(records);
                                          },
                                          buildParams: (page, limit, search) => ({
                                              login: userInfo.login,
                                              limit,
                                              page,
                                              ...(search ? { key_word: search, keyword: search } : {}),
                                          }),
                                          errorMessage: 'Đã có lỗi khi lấy danh sách phòng ban'
                                      }}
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
                                  <SelectWithPagination
                                      {...field}
                                      control={control}
                                      label={t('nguoi_thuc_hien')}
                                      placeholder={t('tat_ca')}
                                      labelMarginBottom={12}
                                      apiConfig={{
                                          key: 'res.users',
                                          method: 'get_users',
                                          transformData: (response) => {
                                              const records = response?.data?.result?.DATA?.records || [];
                                              return records.map(val => ({
                                                  id: val.id,
                                                  value: val.id,
                                                  label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name,
                                              }));
                                          },
                                          buildParams: (page, limit, search) => ({
                                              limit,
                                              page,
                                              ...(search ? { name: search } : {}),
                                          }),
                                          errorMessage: 'Đã có lỗi khi lấy danh sách người dùng'
                                      }}
                                  />
                              )}
                          />
                      </Grid>

                      <Grid item xs={12} sm={6} md={6} lg={3}>
                          <Controller
                              name="createUser"
                              control={control}
                              render={({ field }) => (
                                  <SelectWithPagination
                                      {...field}
                                      control={control}
                                      label={t('nguoi_tao')}
                                      placeholder={t('tat_ca')}
                                      labelMarginBottom={12}
                                      apiConfig={{
                                          key: 'res.users',
                                          method: 'get_users',
                                          transformData: (response) => {
                                              const records = response?.data?.result?.DATA?.records || [];
                                              return records.map(val => ({
                                                  id: val.id,
                                                  value: val.id,
                                                  label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name,
                                              }));
                                          },
                                          buildParams: (page, limit, search) => ({
                                              limit,
                                              page,
                                              ...(search ? { name: search } : {}),
                                          }),
                                          errorMessage: 'Đã có lỗi khi lấy danh sách người dùng'
                                      }}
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
