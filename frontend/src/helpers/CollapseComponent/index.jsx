import React, { useState, useEffect } from "react";
import { Button, Box, Typography, Grid, Tooltip } from "@material-ui/core";
import { colors } from "@constants/colors";
import { icons } from "@assets/index";
import useStyles from "./styles";
import {
  InputSearchComponent,
  DatePickerCustom,
  SelectFieldNoSearch,
  ButtonIcon,
  SelectOptionsFilter,
  RangeDateSelect,
  SelectField,
} from "@helpers/index";
import { useSelector } from "react-redux";
import { typeWork, optionsSelectFieldDashboard } from "@constants/defaultValue";
import { renderModelByKey } from "@commons/utils";
import ExportExcel from "@components/Admin/WorkCompletedComponentNew/ExportExcel";
import ReAssigned from "@components/Admin/WorkCompletedComponentNew/ReAssigned"

const CollapseComponent = (props) => {
  const {
    hiddenCollapse,
    hiddenActionSearch,
    hiddenFilter,
    dataOptionFilter,
    dataOptions,
    checkListItem,
    handleChooseOptions,
    handleChangeShow,
    isShowList,
    setIsShowList,
    listOptionsFilter = [],
    handleChooseVisibleFilter,
    handleChangeFilterWork,
    dataStaff = [],
    defaultSelectCollapse,
    handleSearchData,
    isShowGroupBy,
    hasAction,
    listAction,
    filterWork,
    dataExport,
    isExportExcel,
    isReassigned = false,
    flatDisplay = false,
    selected,
    setCheckView,
    setSelected,
  } = props;
  // eslint-disable-next-line no-undef
  const { innerWidth } = window;
  const classes = useStyles();
  const [dataOptionSelect, setDataOptionSelect] = useState([]);
  const [dataSearch, setDataSearch] = useState({
    key: "",
    model: "",
    key_word: "",
  });
  const isLoadingStaff = useSelector(
    (state) => state?.search?.status?.isLoadingStaff
  );
  const dataSearchApi = useSelector((state) => state?.search?.dataStaffSearch);
  const [listDataSearch, setListDataSearch] = useState([]);

  useEffect(() => {
    handleDataSearchApi();
  }, [dataSearchApi]);

  useEffect(() => {
    const timeOutId = setTimeout(() => {
      if (dataSearch?.model && dataSearch?.key_word) {
        handleSearchData(dataSearch);
      }
    }, 1000);
    return () => clearTimeout(timeOutId);
  }, [dataSearch]);

  const handleDataSearchApi = () => {
    const dataSearchTmp = [];
    !_.isEmpty(dataSearchApi) &&
      dataSearchApi.map((item) => {
        dataSearchTmp.push({
          label: item?.name,
          value: item?.id,
        });
      });
    setListDataSearch(dataSearchTmp);
  };

  const handleSearch = (key, value) => {
    const modelSearch = renderModelByKey(key);
    setDataSearch({
      key: key,
      model: modelSearch,
      key_word: value,
    });
  };

  const onClickCollapse = (e) => {
    const { value } = e?.currentTarget;
    setSelected && setSelected([]);
    handleChangeShow(value);
  };
  const isCheckScreen =
    innerWidth > 1024 ? 4 : innerWidth < 1024 && innerWidth > 900 ? 3 : 2;
  useEffect(() => {
    handleDefaultOption();
  }, []);

  const handleDefaultOption = () => {
    const optionLeftTmp = optionsSelectFieldDashboard.filter(
      (item) => item?.id > 2
    );
    setDataOptionSelect(optionLeftTmp);
  };

  const renderDefaultValue = (key, value) => {
    switch (key) {
      case "filter_domain_urgency_id":
      case "filter_domain_important_id":
      case "type_menu":
        return value[0];

      default:
        return value;
    }
  };

  const handleThreadData = (key, keyField) => {
    if (dataSearch?.key == keyField && dataSearch?.key_word) {
      return listDataSearch;
    }
    switch (key) {
      case "listStaff":
        return dataStaff;

      default:
        return false;
    }
  };
  return (
    <div
      className={classes.container}
      style={{
        display: "flex",
        flexDirection: !hiddenFilter && hiddenActionSearch ? "column" : "row",
        justifyContent:
          hiddenActionSearch && hiddenFilter && !isExportExcel ? "flex-end" : "space-between",
      }}
    >
      <Box style={{display:'flex'}}>
        {isExportExcel ? <ExportExcel filterWork={filterWork} totalRecord={ Array.isArray(dataExport) && dataExport.length > 0 ? dataExport?.length : 0 } dataExport={dataExport}/> : null} 
        {isReassigned && <ReAssigned className={classes.reAssignedBtn} isShowList={isShowList} setIsShowList={setIsShowList} setCheckView={setCheckView} selected={selected} setSelected={setSelected}/>}
      </Box>
      {!hiddenActionSearch && (
        <Box style={{ width: "25vw", height: 35, display: "flex" }}>
          <InputSearchComponent
            placeholder="Nhập nội dung tìm kiếm"
            handleSearch={handleChangeFilterWork}
          />
        </Box>
      )}
        
      {hasAction ? <div
              style={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  width: '87%'
              }}>
              {listAction}
          </div> : null
      }
      {!hiddenFilter ? (
        <Box
          style={{
            width: "80%",
            minHeight: 35,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: -54,
          }}
        >
          <Box style={{ paddingBottom: 15 }}>
            <SelectOptionsFilter
              handleChooseOptions={handleChooseVisibleFilter}
              dataOptions={dataOptionSelect}
              checkListItem={listOptionsFilter}
              isShowIconFilter
            />
          </Box>
          <Box style={{ height: 35, display: "flex", alignItems: "centers" }}>
            <Typography
              style={{
                fontSize: 16,
                fontWeight: "500",
                color: colors.black,
              }}
            >
              Bộ lọc:&emsp;
            </Typography>
          </Box>
          {listOptionsFilter &&
            Array.isArray(listOptionsFilter) &&
            listOptionsFilter.map((item, index) =>
              item?.key === "rangeDate" ? (
                <div style={{ paddingBottom: 15, marginRight: 12 }}>
                  <RangeDateSelect getValueRangeDate={handleChangeFilterWork} />
                </div>
              ) : item?.isSearch ? (
                <SelectField
                  name={item?.key}
                  length={isCheckScreen}
                  widthElement={item?.widthElement}
                  propStyles={{ marginRight: 12, paddingBottom: 15 }}
                  placeholder={item?.label}
                  data={handleThreadData(item?.data, item?.key) || item?.data}
                  handleOnChange={handleChangeFilterWork}
                  defaultValue={renderDefaultValue(
                    item?.key,
                    defaultSelectCollapse[item?.key]
                  )}
                  handleInputChange={handleSearch}
                  isSearching={isLoadingStaff}
                />
              ) : (
                <SelectFieldNoSearch
                  name={item?.key}
                  length={isCheckScreen}
                  widthElement={item?.widthElement}
                  propStyles={{ marginRight: 12, paddingBottom: 15 }}
                  placeholder={item?.label}
                  data={item?.data}
                  handleOnChange={handleChangeFilterWork}
                  defaultValue={renderDefaultValue(
                    item?.key,
                    defaultSelectCollapse[item?.key]
                  )}
                />
              )
            )}
        </Box>
      ) : null}
      <div
        style={{
          display: "flex",
          justifyContent:
            !hiddenFilter && hiddenActionSearch ? "flex-end" : "unset",
          width: !hiddenFilter && hiddenActionSearch ? "100%" : "initial",
        }}
      >
        {!hiddenCollapse && (
          <div className={classes.collapseBtn} style={{width: flatDisplay ? 96 : 80}}>
            <ButtonIcon
              buttonStyles={styles?.buttonCollapseInActive}
              value="standard"
              titleTooltip="Hiển thị dạng dòng"
              iconStyles={styles.iconStandard}
              iconSvg={
                isShowList == "standard" ? (flatDisplay ? icons.levelShockActive :icons.iconCollapse) : (flatDisplay ? icons?.levelShock : icons?.iconMenu)
              }
              onClick={onClickCollapse}
            />
              {flatDisplay && 
                <ButtonIcon
                buttonStyles={styles?.buttonCollapseInActive}
                value="flat"
                titleTooltip="Hiển thị dạng phẳng"
                iconStyles={styles.iconFourth}
                iconSvg={
                  isShowList == "flat" ? icons.iconCollapse : icons?.iconMenu
                }
                onClick={onClickCollapse}
              />
            }
            {/* <ButtonIcon
              buttonStyles={styles?.buttonCollapseInActive}
              value="fourth"
              titleTooltip="Hiển thị dạng thẻ"
              iconStyles={styles.iconFourth}
              iconSvg={
                isShowList == "fourth" ? icons.iconSixActive : icons?.iconSix
              }
              onClick={onClickCollapse}
            /> */}
          </div>
        )}
        {isShowGroupBy && (
          <SelectOptionsFilter
            dataOptions={dataOptions}
            checkListItem={checkListItem}
            handleChooseOptions={handleChooseOptions}
            isShowGroupBy
            isDisable={true}
          />
        )}
        <SelectOptionsFilter
          dataOptions={dataOptions}
          checkListItem={checkListItem}
          handleChooseOptions={handleChooseOptions}
          isShowColumn
          isDisable={isShowList == "fourth"}
        />
      </div>
    </div>
  );
};

const styles = {
  buttonAction: {
    backgroundColor: colors?.white,
    width: 131,
    height: 40,
    marginLeft: 65,
    borderRadius: "5px",
    borderWidth: "1px",
    borderColor: colors?.borderGray,
    borderStyle: "solid",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  buttonCollapseInActive: {
    width: 40,
    height: 32,
    display: "flex",
    justifyContent: "center",
    borderRadius: "5px",
    backgroundColor: colors?.white,
  },
  buttonIconRightActive: {
    borderTopLeftRadius: "5px",
    borderBottomLeftRadius: "5px",
    backgroundColor: colors?.lightYellow,
  },
  iconFourth: {
    width: 20,
    height: 20,
  },
  iconStandard: {
    width: 20,
    height: 20,
  },
  buttonAdd: {
    width: 188,
    height: 40,
    backgroundColor: colors?.lightYellow,
    padding: 0,
    paddingLeft: 4,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  titleStyles: {
    fontSize: 14,
    fontWeight: "500",
    color: colors?.white,
    padding: 0,
  },
  titleShowStyles: {
    fontSize: 14,
    fontWeight: "500",
    color: colors?.black,
    padding: 0,
  },
  iconAdd: {
    width: 24,
    height: 24,
  },
};
export default React.memo(CollapseComponent);
