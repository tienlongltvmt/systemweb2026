import React, { useEffect, useState } from "react";
import IconButton from "@material-ui/core/IconButton";
import RemoveIcon from "@material-ui/icons/Remove";
import AddIcon from "@material-ui/icons/Add";
import Icon from "@material-ui/core/Icon";
import PropTypes from "prop-types";
import { makeStyles } from "@material-ui/core/styles";
import AppBar from "@material-ui/core/AppBar";
import useStyles from "./styles";
import {
  Box,
  Grid,
  Button,
  Tabs,
  Tab,
  Typography,
  TextField,
} from "@material-ui/core";
import {
  TextFieldDefault,
  PageComponent,
  SelectFieldDefault,
  ButtonSubmit,
  LoadingHelper,
  ListTaskComponent,
  DatePickerHelper,
} from "@helpers/index";
import { useForm, useFieldArray } from "react-hook-form";
import folderBoldIcon from "@assets/icon/folderBoldIcon.svg";

import { getModelName } from "@constants/shared";
import * as _ from "lodash";
import { yupResolver } from "@hookform/resolvers/yup";
import validate from "./validate";
import ButtonActions from "@helpers/ButtonAction";
import { useSelector, useDispatch } from "react-redux";
import { getUserInfoAruze } from "@commons/storage";
import * as searchActions from "@actions/search";
import { getTemplate } from "@commons/storage";
import {
  convertDataList,
  convertDataListDescription,
  convertDataListDetail,
} from "../../../constants/shared";
const CreateWorkFlowComponent = (props) => {
  const classes = useStyles();
  const {
    dataListUnitCode,
    onClickSave,
    listService,
    onChangeService,
    listTheme,
    dataItem,
    handleGetSubTask,
    dataSubTask,
    dataClone,
    isLoading,
    listCategory,
    onChangeTheme,
    listAttribute,
    dataDefault,
    onChangeCategory,
    handleUnitCode,
    disabled,
  } = props;
  const statusWork = useSelector((state) => state.work.status);
  const dataSearch = useSelector((state) => state.search.dataSearch);
  const statusSearch = useSelector((state) => state.search.status);
  const [minDeadline, setMinDeadline] = React.useState(new Date());
  const [isSearching, setIsSearching] = React.useState(false);

  const loadingWork = statusWork.isLoading;
  const [tab, setTab] = React.useState(0);

  const handleChangeTab = (event, newValue) => {
    setTab(newValue);
  };
  const [open, setOpen] = React.useState(false);
  const handleClickOpen = () => {
    handleGetSubTask(getValues());
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };
  useEffect(() => {
    setValue("isBudget", false);
    setValue("isLevelPass", false);
    setValue("isAssigned", false);
    setValue("isSaveTemplate", false);
  }, []);

  const listConvertConfig = !_.isEmpty(listService)
    ? listService.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.name}`,
      }))
    : [];
  const listConvertTheme = !_.isEmpty(listTheme)
    ? listTheme.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.name}`,
      }))
    : [];
  const listConvertCategory = !_.isEmpty(listCategory)
    ? listCategory.map((item) => ({
        id: item.id,
        value: item.id,
        label: `[${item.code}] - ${item.name}`,
      }))
    : [];
  const listConvertDataSearchService =
    !_.isEmpty(dataSearch) && statusSearch.iSearchService
      ? dataSearch.map((item) => ({
          id: item.id,
          value: item.id,
          label: `${item.name}`,
        }))
      : listConvertConfig;

  const listConvertDataSearchTheme =
    !_.isEmpty(dataSearch) && statusSearch.iSearchTheme
      ? dataSearch.map((item) => ({
          id: item.id,
          value: item.id,
          label: `${item.name}`,
        }))
      : listConvertTheme;

  const listConvertDataSearchCategory =
    !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
      ? dataSearch.map((item) => ({
          id: item.id,
          value: item.id,
          label: `[${item.code}] - ${item.name}`,
        }))
      : listConvertCategory;

  const listTemplate = getTemplate("cms") || [];

  const dataOptions = _.isEmpty(listTemplate)
    ? []
    : listTemplate.map((temp) => {
        const newTemp = {
          id: temp.value,
          text: temp.label,
          icon: folderBoldIcon,
        };
        return newTemp;
      });

  const {
    formState: { errors },
    handleSubmit,
    control,
    register,
    reset,
    getValues,
    setValue,
  } = useForm({
    resolver: yupResolver(validate),
  });

  useEffect(() => {
    reset(dataItem);
  }, []);

  const { isCreateWork } = statusWork;
  useEffect(() => {
    if (!isLoading && isCreateWork) {
      reset(dataDefault);
    }
  }, [statusWork]);

  useEffect(() => {
    setValue("attributes", listAttribute);
  }, [listAttribute]);

  useEffect(() => {
    if (!_.isEmpty(dataClone?.name_request)) {
      reset(dataClone);
      setValue(
        "isBudget",
        !_.isEmpty(dataClone?.budget_lines[0].fund_center_id)
      );
      setValue("isLevelPass", dataClone.allow_level_pass);
      setValue("isAssigned", !_.isEmpty(dataClone?.s_user_id?.label));
    }
  }, [dataClone]);

  const handleChangeService = (data) => {
    setValue("type_id", "");
    setValue("category_id", "");
    onChangeService(data);
  };
  const handleChangeTheme = (data) => {
    setValue("category_id", "");
    onChangeTheme(data);
  };

  const listConvertUnitCode = dataListUnitCode
    ? convertDataList(dataListUnitCode, true)
    : [];

  const userInfoAruze = getUserInfoAruze();
  const dispatch = useDispatch();
  let paramsSearchDefault = {
    login: userInfoAruze?.login,
    modelName: false,
    key_word: "",
    limit: 100,
    type_menu: "cms",
  };
  const [searchKey, setSearchKey] = React.useState("");
  const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

  React.useEffect(() => {
    if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
      const timeOutId = setTimeout(() => {
        dispatch(searchActions.search({ ...paramsSearch }));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [searchKey]);
  const onChangeSearch = (params) => {
    const selected = getValues(params.fieldName);
    if (
      !_.isEmpty(String(params.inputValue)) &&
      !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
    ) {
      setIsSearching(true);
      let filterSearch = {
        ...paramsSearch,
        modelName: getModelName(params.fieldName),
        key_word: _.trim(params?.inputValue),
      };
      setParamsSearch({ ...filterSearch });
      if (params.fieldName === "type_id") {
        setParamsSearch({
          ...filterSearch,
          filter_domain_service: Number(getValues("service_id").value),
        });
      }
      if (params.fieldName === "category_id") {
        setParamsSearch({
          ...filterSearch,
          filter_domain_type: Number(getValues("type_id").value),
        });
      }
      setSearchKey(_.trim(String(params.inputValue)));
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearching(false);
      dispatch(searchActions.resetSearch());
    }
  };
  useEffect(() => {
    const isSearch = statusSearch?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusSearch]);

  useEffect(() => {
    if (
      !_.isEmpty(listConvertDataSearchCategory) &&
      listConvertDataSearchCategory.length === 1
    ) {
      if (
        String(listConvertDataSearchCategory[0].value) !==
        String(getValues("category_id")?.value)
      ) {
        setValue("category_id", listConvertDataSearchCategory[0]);
      }
    }
  }, [listConvertDataSearchCategory]);
  const [selectFields, setselectFields] = useState([
    { firstName: "", lastName: "" },
  ]);

  const searchOnApi = (params) => {
    if (!_.isEmpty(String(params.inputValue))) {
      setIsSearching(true);
      handleFindUnitCode(_.trim(params?.inputValue));
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearching(false);
    }
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   console.log("selectFields", selectFields);
  // };

  const handleChangeInput = (id, event) => {
    const newselectFields = selectFields.map((i) => {
      if (id === i.id) {
        i[event.target.name] = event.target.value;
      }
      return i;
    });

    setselectFields(newselectFields);
  };

  const handleAddFields = () => {
    setselectFields([...selectFields, { firstName: "", lastName: "" }]);
  };

  const handleRemoveFields = (id) => {
    const values = [...selectFields];
    values.splice(
      values.findIndex((value) => value.id === id),
      1
    );
    setselectFields(values);
  };
  return (
    <PageComponent
      showAll
      onClickSave={onClickSave}
      handleSubmit={handleSubmit}
    >
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tab}
          onChange={handleChangeTab}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
          aria-label="scrollable auto tabs example"
        >
          <Tab label="Thông tin chung" keyTab={0} />
          <Tab label="Thuộc tính" keyTab={1} />
          <Tab label="Loại công việc" keyTab={2} />
        </Tabs>
      </Box>

      <TabPanel value={0} index={0}>
        <LoadingHelper
          onCloseDialog={handleClose}
          openDialog={loadingWork || isLoading}
        />
        <Box className={classes.containerBox}>
          <ListTaskComponent // danh sach tac vu
            onCloseDialog={handleClose}
            openDialog={open}
            listTask={dataSubTask}
          />
          <Grid item container className={classes.listBoxFirst}>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <Typography>Mã chủ đề</Typography>
                {/* <TextFieldDefault disabled={disabled} control={control} /> */}
                <TextField
                  style={styles?.textFieldAction}
                  id="outlined-basic"
                  variant="outlined"
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <Typography>Tên chủ đề</Typography>
                <TextField
                  style={styles?.textFieldAction}
                  id="outlined-basic"
                  variant="outlined"
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <SelectFieldDefault
                  require
                  isNoLabel={false}
                  control={control}
                  handleChange={onChangeCategory}
                  onChangeSearch={_.debounce(onChangeSearch, 200)}
                  dataOption={isSearching ? [] : listConvertDataSearchCategory}
                  label="Nhóm chức năng"
                  name="category_id"
                  error={_.get(errors, "category_id", "")}
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <SelectFieldDefault
                  require
                  isNoLabel={false}
                  control={control}
                  handleChange={handleUnitCode}
                  isSearching={isSearching}
                  onChangeSearch={_.debounce(searchOnApi, 100)}
                  dataOption={isSearching ? [] : listConvertUnitCode}
                  label="Chủ đề cha"
                  name="unit_code_id"
                  error={_.get(errors, "unit_code_id", "")}
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <Typography>Hiệu lực từ</Typography>
                <DatePickerHelper
                  control={control}
                  placeholder=""
                  handleChangeDate={(e) => handleChangeDeadline(e)}
                  name="date_assigned"
                  // error={_.get(errors, "date_assigned", "")}
                  selectTimeStamp
                  customPosition="bottom"
                  minDate={minDeadline}
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <Typography>Hiệu lực đến</Typography>
                <DatePickerHelper
                  control={control}
                  placeholder=""
                  handleChangeDate={(e) => handleChangeDeadline(e)}
                  name="date_assigned"
                  // error={_.get(errors, "date_assigned", "")}
                  selectTimeStamp
                  customPosition="bottom"
                  minDate={minDeadline}
                />
              </Box>
            </Grid>
          </Grid>
          <Box
            style={{
              width: "83%",
              marginTop: 32,
              textAlign: "center",
              height: 40,
              display: "flex",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <ButtonSubmit titleButton="Lưu" />
            <Button
              className={classes.buttonDelete}
              style={{
                fontFamily: "Roboto",
                padding: "6px 33px",
                borderRadius: "unset",
                height: 40,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "16px",
                lineHeight: "20px",
                background: "#C4C4C4",
                color: "#292D32",
                fontWeight: "normal",
                borderRadius: "5px",
              }}
            >
              Hủy
            </Button>
          </Box>
        </Box>
      </TabPanel>
    </PageComponent>
  );
};

export default CreateWorkFlowComponent;

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`wrapped-tabpanel-${index}`}
      aria-labelledby={`wrapped-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};
const styles = {
  textFieldAction: {
    width: "100%",
  },
};
