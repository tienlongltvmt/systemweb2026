import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import InputSearchComponent from "@commons/InputSearchComponent";
import { RangeDatePicker } from "@commons/ReangeDatePicker";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import Popover from "@newCommon/Popover";
import { getListDepartmentApi } from "@services/apis/department";
import { getListCategoryV2 } from "@services/apis/workflow";
import { commonApi } from "@services/apis/common";
import { convertDataListDescription } from "@constants/shared";
import _ from "lodash";
import { Box, Grid, Typography } from "@material-ui/core";
import { getUserInfoAruze } from "@commons/storage";
import useStyles from "./styles";
import { useTranslation } from "react-i18next";
import Button from '@newCommon/Button';
import {
    importantOptions
} from '@constants/options';
import { useMemo } from "react";
import SelectSearch from "./SelectSearch";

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
      contentSearch: "",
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

  const groupInputRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [groupWidth, setGroupWidth] = useState(undefined);
  const open = Boolean(anchorEl);
  const id = open ? "filter-job" : undefined;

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
        params: { limit: 100, page: 1 },
      },
      key: "res.users",
      method: "get_users",
    };
    commonApi(payloadUsers).then((res) => {
      const lst = res.data.result.DATA.records.map((val) => ({
        id: val.id,
        value: val.id,
        label:
          val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
      }));
      setUsersData(lst);
      setCreateUsersData(lst);
    });
  }, []);

  // Handler để gọi API khi search “implement” hoặc “createUser”
  const onChangeSearchHandler = async ({ fieldName, inputValue }) => {
    console.log('inputValue, ', inputValue);
    
    if (!inputValue || inputValue.trim() === "") {
      // nếu input rỗng => bạn có thể reset options hoặc giữ nguyên
      // Ví dụ: giữ nguyên usersData, không reset thành []
      return;
    }
    setIsSearching(true);
    try {
      const payload = {
        data: {
          login: userInfo.login,
          params: {
            name: inputValue,
            limit: 50,
            page: 1,
          },
        },
        key: "res.users",
        method: "get_users",
      };
      const res = await commonApi(payload);
      const lst = res.data.result.DATA.records.map((val) => ({
        id: val.id,
        value: val.id,
        label:
          val.name && val.work_email
            ? `${val.name} (${val.work_email})`
            : val.name,
      }));
      // nếu đang search implement → cập nhật usersData
      if (fieldName === "implement") {
        setUsersData(lst);
      } else if (fieldName === "createUser") {
        setCreateUsersData(lst);
      }
    } catch (err) {
      console.error("Search user error:", err);
    }
    setIsSearching(false);
  };

  const handleClick = () => {
    const el = groupInputRef.current;
    if (el) {
      setAnchorEl(el);
      const width = el.getBoundingClientRect().width;
      setGroupWidth(Math.max(300, Math.floor(width)));
    }
  };
  const handleClose = () => setAnchorEl(null);

  const handleReset = () => {
    reset({
      contentSearch: "",
      workType: null,
      criticalLevel: null,
      createDate: [],
      effectiveDate: [],
      implement: [],
      createUser: [],
      departmentImplement: [],
    });
    // bạn có thể reset usersData, createUsersData nếu muốn
    // setUsersData(originalList)
    // setCreateUsersData(originalList)
  };

  const onSubmit = (data) => {
    // data là object chứa các field từ form
    // Biến đổi data thành params API
    const params = {
      keyword: data.contentSearch,
      default_impact: data.criticalLevel?.key,
      from_date:
        data.createDate && data.createDate.length > 0
          ? data.createDate[0].format("YYYY-MM-DD")
          : undefined,
      to_date:
        data.createDate && data.createDate.length > 1
          ? data.createDate[1].format("YYYY-MM-DD")
          : undefined,
      effective_from_date:
        data.effectiveDate && data.effectiveDate.length > 0
          ? data.effectiveDate[0].format("YYYY-MM-DD")
          : undefined,
      effective_to_date:
        data.effectiveDate && data.effectiveDate.length > 1
          ? data.effectiveDate[1].format("YYYY-MM-DD")
          : undefined,
      user_id:
        Array.isArray(data.implement) && data.implement.length > 0
          ? data.implement.map((u) => u.id)
          : undefined,
      create_uid:
        Array.isArray(data.createUser) && data.createUser.length > 0
          ? data.createUser.map((u) => u.id)
          : undefined,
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
    handleClose();
  };

    const contentSearch = watch("contentSearch");
    const workType = watch("workType");
    const criticalLevel = watch("criticalLevel");
    const createDate = watch("createDate");
    const effectiveDate = watch("effectiveDate");
    const departmentImplement = watch("departmentImplement");
    const implement = watch("implement");
    const createUser = watch("createUser");

const activeFiltersTotal = useMemo(() => {
    let total = 0;
    // if (String(contentSearch).trim()) total += 1;
    // if (workType) total += 1;
    // if (criticalLevel) total += 1;
    if (Array.isArray(createDate) && createDate.length === 2 && createDate[0] && createDate[1]) total += 1;
    if (Array.isArray(effectiveDate) && effectiveDate.length === 2 && effectiveDate[0] && effectiveDate[1]) total += 1;
    // if (Array.isArray(departmentImplement) && departmentImplement.length > 0) total += 1;
    if (Array.isArray(implement) && implement.length > 0) total += 1;
    if (Array.isArray(createUser) ? createUser.length > 0 : !!createUser) total += 1;
    return total;
}, [contentSearch, workType, criticalLevel, createDate, effectiveDate, departmentImplement, implement, createUser]);

const debouncedOnChangeSearch = useMemo(() => _.debounce(onChangeSearchHandler, 500), [onChangeSearchHandler]);

const handleSearchWorkType = async ({inputValue}) => {
  const query = inputValue?.trim() || "";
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
    console.error("Search workType error:", err);
  }
};


  return (
    <Box>
      <Grid container className={classes.container}>
        <Box className={classes.groupInput} ref={groupInputRef}>
          <Box className={classes.flex1}>
            <Controller
              name="contentSearch"
              control={control}
              render={({ field }) => (
                <InputSearchComponent
                  {...field}
                  error={errors.contentSearch}
                  title={t("ten_cong_viec")}
                  placeholder={t("nhap_ten_cong_viec")}
                  labelMarginBottom={12}
                />
              )}
            />
          </Box>

          <Box className={classes.flex1}>
            <Controller
              name="workType"
              control={control}
              render={({ field }) => (
                <SelectSearch
                  {...field}
                    control={control}
                  label={t("loai_cong_viec")}
                  placeholder={t("tat_ca")}
                  dataOption={works}
                  labelMarginBottom={12}
                  onChangeSearch={_.debounce(handleSearchWorkType, 500)}
                />
              )}
            />
          </Box>

          <Box className={classes.flex1}>
            <Controller
              name="departmentImplement"
              control={control}
              render={({ field }) => (
                <SelectFieldSearch
                  {...field}
                  isMulti
                  control={control}
                  label={t("phong_ban")}
                  placeholder={t("tat_ca")}
                  dataOption={departments}
                  labelMarginBottom={12}
                />
              )}
            />
          </Box>

          <Box className={classes.flex1}>
            <Controller
              name="criticalLevel"
              control={control}
              render={({ field }) => (
                <SelectFieldSearch
                  {...field}
              control={control}
                  label={t("phan_loai_thong_tin")}
                  placeholder={t("tat_ca")}
                  dataOption={importantOptions}
                  labelMarginBottom={12}

                />
              )}
            />
          </Box>
        </Box>

        <Box width={165} className={classes.actions}>
          <Box display="flex">
            <ButtonIcon
              iconSvg={icons.iconFilterHl}
              onClick={handleClick}
              titleTooltip="Bộ lọc nâng cao"
              buttonStyles={{ width: 40, height: 40, borderRadius: "50%", border: "1px solid #005FAF" }}
              iconStyles={{ width: 20, height: 20 }}
              total={activeFiltersTotal}
              labelMarginBottom={12}
            />
          </Box>

          <Box flex={1}>
            <ButtonContainer
              onClick={handleSubmit(onSubmit)}
              styleTitle={{ fontWeight: 500, fontSize: "14px", color: "#fff" }}
              style={{ backgroundColor: "#669FCF", borderRadius: "50px", padding: "9.5px 24px", height: "auto", width: "100%" }}
              title={t("tim_kiem")}
            />
          </Box>
        </Box>
      </Grid>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        minWidth={groupWidth ? groupWidth + 68 : 500}
        marginTop={6}
        paperPadding="28px 24px"
        appendStyle={groupWidth ? { width: `${groupWidth + 68}px` } : undefined}
      >
        <Box sx={{ width: "100%" }}>
          <Box display="flex" alignItems="start" style={{ gap: "16px" }}>
            <Box flex={1}>
              <Controller
                name="implement"
                control={control}
                render={({ field }) => (
                  <SelectSearch
                    {...field}
                    isMulti
                    control={control}
                    label={t("nguoi_thuc_hien")}
                    placeholder={t("tat_ca")}
                    dataOption={usersData}
                    onChangeSearch={debouncedOnChangeSearch}
                    isSearching={isSearching}
                    labelMarginBottom={12}
                  />
                )}
              />
            </Box>

            <Box flex={1}>
              <Controller
                name="createUser"
                control={control}
                render={({ field }) => (
                  <SelectSearch
                    {...field}
                    control={control}
                    isMulti
                    label={t("nguoi_tao")}
                    placeholder={t("tat_ca")}
                    dataOption={createUsersData}
                    onChangeSearch={debouncedOnChangeSearch}
                    isSearching={isSearching}
                  labelMarginBottom={12}
                  />
                )}
              />
            </Box>

            <Box flex={1}>
              <Typography className={classes.txtLabel}>{t("ngay_tao")}</Typography>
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
                  />
                )}
              />
            </Box>

            <Box flex={1}>
              <Typography className={classes.txtLabel}>{t("ngay_hieu_luc")}</Typography>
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
                  />
                )}
              />
            </Box>
          </Box>

          <Box display="flex" alignItems="start" justifyContent="center" style={{ marginTop: "28px", gap: "16px" }}>
            <Button size="small" variant="outline" width={105} onClick={handleReset}
                    disabled={activeFiltersTotal === 0}
            >
              <p className={classes.textSearchButton}>Làm mới</p>
            </Button>
            <Button size="small" width={105} backgroundColor="#669FCF" onClick={handleClose}
                    disabled={activeFiltersTotal === 0}
            >
              <p className={classes.textSearchButton}>Áp dụng</p>
            </Button>
          </Box>
        </Box>
      </Popover>
    </Box>
  );
};

export default FilterJobRecurrent;
