import React, { createRef, memo, useEffect, useMemo, useRef, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import IconButton from '@material-ui/core/IconButton';
import RemoveIcon from '@material-ui/icons/Remove';
import AddIcon from '@material-ui/icons/Add';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import icons from '@assets/icon';
import Menu from '@mui/material/Menu';
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';
import Tooltip from '@mui/material/Tooltip';
import * as _ from 'lodash';
import {
  Box,
  Button,
  FormHelperText,
  Grid,
  TableFooter,
  TextField,
  Typography,
} from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { SelectMultiSelect } from '@helpers/';

import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import AutoSelect from './autoSelect';
import { buttonCheckAll } from './selectDynamic';
import { colors } from '@constants/colors';
import clsx from 'clsx';
import { TableCellComponent } from '@helpers';
import CustomizedChecked from '@commons/Checked/CustomizedChecked';
import { PATH_ROUTE } from '@constants/pathRoute';
import "./style.scss";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

const useStyles = makeStyles({
  root: {
    minWidth: 65,
    '& .MuiTableCell-body': {
      verticalAlign: 'top',
    },
    '& .MuiTableCell-root': {},
    '& .MuiInputBase-root': {
      height: 36,
      '& .MuiInputBase-input': {
        
      },
    },
  },
  filedNumber: {
    width: 'calc(100% - 24px)',
  },
  btn: {
    background: '#c4c4c4',
    borderRadius: '50%',
    minWidth: 0,
    padding: 0,
    '& .MuiSvgIcon-root': {
      width: 16,
      height: 16
    }
},
  listBoxFirst: {
    '& .MuiFormControl-root': {
      marin: 0,
      height: '40px',
    },
  },
  '& .MuiInput-input': {
    textAlign: 'center !important',
  },
  TableBody: {
    '&:nth-of-type(1)': {
      '& .MuiInput-input': {
        textAlign: 'center !important',
      },
    },
  },
  TableCellAttribute: {
    '& .MuiGrid-root': {
      height: '40px',
    },
  },
  selectMulti: {
    '& .MuiSelect-select': {
      fontSize: 14,
      fontFamily: 'Noto Sans,sans-serif',
      fontWeight: 400,
      lineHeight: 1.43,
    },
  },
  textErrorForm: {
    fontStyle: 'italic',
    color: colors.pink,
    fontSize: 14,
  },
  errorField:{
    "& .MuiOutlinedInput-notchedOutline":{
      border:'1px solid #F64E60',
    }
  },
  cellCopy:{
    "& .MuiBox-root":{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }
  },
  multilpleSelect:{
    "& .MuiAutocomplete-hasPopupIcon":{
      paddingRight:'0px !important'
    }
  }
});

const colunms = [
  {
    title:'Mã Bước',
    minWidth: "50px"
  },
  {
    title:'Bước',
    require:true, minWidth: "70px"
  },
  {
    title:'Loại công việc',
    require:true,
    minWidth: "20%"
  },
  {
    title:'Thuộc tính | Giá trị thuộc tính',
    require:false,
    minWidth: "45%"
  },
  {
    title:'Đơn vị/ Bộ phận xử lý',
    require:true,
    minWidth: "20%"
  },
  {
    minWidth: "10%",
    title:'Thao tác'
  }
  
];

const DEFAULT_MIN_WIDTH_CELL = 70;
const DEFAULT_MAX_WIDTH_CELL = 1000;

const bas_request_type = [
  {
    id: 1,
    value: 1,
    label: 'cms',
  },
  {
    id: 2,
    value: 2,
    label: 'service_desk',
  },
  {
    id: 3,
    value: 3,
    label: 'task',
  },
];

const listItemCheckMappingWF = [
  {
      url: icons.viewMapping,
      name: 'Xem quy tắc giao việc',
      action: 'view-mapping',
  },
  {
      url: icons.viewWorkFlowRelate,
      name: 'Xem Luồng quy trình liên quan',
      action: 'view-workflow',
  },
  {
      url: icons.createWorkFlowRelate,
      name: 'Tạo Luồng quy trình liên quan',
      action: 'create-workflow',
  },
];

function TableStep(props) {
  const {
    dataRows,
    onChangeSearch,
    register,
    control,
    setValue,
    getValues,
    listConvertDataSearchCategory,
    isSearching,
    listConvertDataSearchDepartment,
    listConvertDepartmentByServiceId,
    listConvertSearchDepartmentInStage,
    listNewAttribute,
    stageFileds,
    setStageFileds,
    data,
    position,
    selectFields,
    transferId,
    type,
    setTab,
    setType,
    setSelectFields,
    errors
  } = props;
  const classes = useStyles();
  const itemRef = useRef();
  const [anchorEl, setAnchorEl] = useState(null);
  const [valueStage, setValueStage] = useState(null);
  const columnRefs = useMemo(() => {
    return colunms.map(() => createRef());
}, [colunms]);
  const isResizing = useRef(-1);
  const refTable = useRef();

  //Resize table
  useEffect(() => {
    if (refTable && refTable.current) {
      // loadColumnInfoLocalStorage();
      refTable.current.addEventListener('mousemove', e => handleOnMouseMove(e, columnRefs));
      refTable.current.addEventListener('mouseup', handleOnMouseUp);
      return () => {
        refTable.current.removeEventListener('mousemove', e => handleOnMouseMove(e, columnRefs));
        refTable.current.removeEventListener('mouseup', handleOnMouseUp);
      };
    }
  }, []);

  // const loadColumnInfoLocalStorage = () => {
  //   let columnsInfo = localStorage.getItem("columnsInfo");
  //   if (columnsInfo) {
  //     columnsInfo = JSON.parse(columnsInfo);
  //     Object.keys(columnsInfo).forEach((colField, index) => {
  //       columnRefs[index].current.parentElement.style.width =
  //         columnsInfo[colField];
  //     });
  //   }
  // }

  // const saveColumnInfoLocalStorage = () => {
  //   let columnsInfo = {};
  //   columns.forEach((col, index) => {
  //     columnsInfo[col.field] = {};
  //     columnsInfo[col.field] =
  //       columnRefs[index].current.parentElement.style.width;
  //   });
  //   localStorage.setItem("columnsInfo", JSON.stringify(columnsInfo));
  // };

  const adjustWidthColumn = (index, refs, width) => {
    const minWidth = colunms[index]?.minWidth ?? DEFAULT_MIN_WIDTH_CELL;
    const maxWidth = refs[index]?.maxWidth ?? DEFAULT_MAX_WIDTH_CELL;
    const newWidth =
      width > maxWidth ? maxWidth : width < minWidth ? minWidth : width;
    if(refs[index].current)
    refs[index].current.parentElement.style.width = newWidth + "px";
  };

  const setCursorDocument = (isResizing) => {
    document.body.style.cursor = isResizing ? "col-resize" : "auto";
  };

  const handleOnMouseMove = (e, refs) => {
    if (isResizing.current >= 0) {
      const newWidth =
        e.clientX -
        refs[
          isResizing.current
        ].current?.parentElement?.getBoundingClientRect().left;
      adjustWidthColumn(isResizing.current, refs, newWidth);
    }
  };

  const handleOnMouseUp = () => {
    isResizing.current = -1;
    //saveColumnInfoLocalStorage();
    setCursorDocument(false);
  };

  const onClickResizeColumn = (index) => {
    isResizing.current = index;
    setCursorDocument(true);
  };
  //

  const handleClick = (item,event) => {
    setAnchorEl(event.currentTarget);
    setValueStage(item);
  };
  const handleClose = () => {
      setAnchorEl(null);
  };
  const handleClickItem = (data) => {
    const { action = {} } = data;
    try {
      if (action === 'view-mapping') {
        const url = `${process.env.REDIRECT_URL}${PATH_ROUTE.mapping.slice(1)}?categoryID=${valueStage?.category_id?.id}&departmentID=${valueStage?.department_id?.id}&requestTypeID=${getValues('type_id')?.id}&redirectEditWF=true`;
        window.open(url, '_blank');
      }
      if (action === 'view-workflow') {
        const url = `${process.env.REDIRECT_URL}${PATH_ROUTE.workFlowDeclaration.slice(1)}?serviceID=${getValues('service_id')?.id}&categoryID=${valueStage?.category_id?.id}&departmentID=${valueStage?.department_id?.id}&requestTypeID=${getValues('type_id')?.id}&redirectEditWF=true`;
        window.open(url, '_blank');
      }
      if (action === 'create-workflow') {
        setTab(0);
        setType('null');
        setValue('category_id',valueStage?.category_id);
        setValue('assign_department_id',valueStage?.department_id);
        // Đảm bảo selectFields luôn là một array
        setSelectFields(Array.isArray(valueStage?.atrributes) && valueStage?.atrributes?.length > 0 
          ? valueStage?.atrributes 
          : [{ attribute_id: "", value_ids: [] }]);
        setStageFileds([{
          stage: {
            id: "",
            label: "",
            value: "",
          },
          steps: [
            {
              step: 1,
              group: null,
              category_id: null,
              department_id: null,
              atrributes: [
                {
                  attribute_id: "",
                  value_ids: [],
                },
              ],
            },
          ],
        }]);
      }
      handleClose(); // Đóng menu sau khi click
    } catch (error) {
      console.error('Error in handleClickItem:', error);
      handleClose(); // Đóng menu ngay cả khi có lỗi
    }
  };

  const open = Boolean(anchorEl);
  // thêm cột thuộc tính
  const handleAddAttributeFields = (row, index) => {
    const stages = [...stageFileds];
    if (Array.isArray(stages)) {
      stages[position].steps[index].atrributes = [
        ...stages[position].steps[index].atrributes,
        {
          attribute_id: '',
          value_ids: [],
        },
      ];
      return setStageFileds(stages);
    }
  };
  // thêm bước

  const handleAddNewSteps = () => {
    const stages = [...stageFileds];
    if (Array.isArray(stages)) {
      const lengthStage = stages[position].steps.length;
      stages[position].steps = [
        ...stages[position].steps,
        {
          step:
            stages[position].steps[stages[position].steps.length - 1].step + 1,
          group: '',
          category_id: '',
          department_id: '',
          atrributes: [
            {
              attribute_id: '',
              value_ids: [],
            },
          ],
        },
      ];
      return setStageFileds(stages);
    }
  };

  // lấy giá trị đơn vị

  const handleClickDepartment = (index, event) => {
    const stages = [...stageFileds];

    if (Array.isArray(stages)) {
      stages[position].steps[index].department_id = event ? event : null;

      return setStageFileds(stages);
    }
  };
  //  lấy giá trị thuộc tính theo hàng
  const handleGetValueAttributeId = (
    positionAttribute,
    event,
    positionStep
  ) => {
    const stages = [...stageFileds];
    if (Array.isArray(stages)) {
      stages[position].steps[positionStep].atrributes[
        positionAttribute
      ].attribute_id = event ? event : '';
      stages[position].steps[positionStep].atrributes[
        positionAttribute
      ].value_ids = [];
      return setStageFileds(stages);
    }
  };

  // lấy giá trị loại công việc
  const handleGetValueCategory = (index, event) => {
    const stages = [...stageFileds];
    if (Array.isArray(stages)) {
      stages[position].steps[index].category_id = event ? event : null;

      return setStageFileds(stages);
    }
  };

  // delete in stagePosition step
  const handleDeleteSteps = (positionStep) => {
    const stages = [...stageFileds];

    stages[position].steps.splice(positionStep, 1);

    setStageFileds(() => stages);
  };
  // delete attribute in steps
  const handleRemoveAttributeFields = (
    row,
    positionAttribute,
    stepPosition
  ) => {
    const stages = [...stageFileds];

    stages[position].steps[stepPosition].atrributes.splice(
      positionAttribute,
      1
    );
    return setStageFileds(stages);
  };

  useEffect(() => {
    if (stageFileds.length > 1) {
      handleSetFiledsValue(stageFileds[position].steps);
    }
  }, [stageFileds]);
  const handleSetFiledsValue = (data) => {
    Array.isArray(data) &&
      data.length > 0 &&
      data.map((item, index) => {
        setValue(
          `category-${position}-${index}-${stageFileds[position].stage.id}`,
          item.category_id
        );
        setValue(
          `department-${index}-${stageFileds[position].stage.id}`,
          item.department_id
        );
        item.atrributes.length > 0 &&
          item.atrributes.map((att, id) => {
            setValue(
              `optimize-${index}-${id}-${stageFileds[position].stage.id}`,
              att.attribute_id
            );

            setValue(
              `value-attribute-${index}-${id}-${stageFileds[position].stage.id}`,
              att.value_ids
            );
          });
      });
  };

  const handleChangeStep = (index, event) => {
    const isFailedNumber = ['e', 'E', '+', '-'].includes(event.target.value);

    if (isFailedNumber) return null;

    const stages = [...stageFileds];
    if (Array.isArray(stages)) {
      stages[position].steps[index].step =
        event.target.value !== '' ? parseInt(event.target.value) : null;
      return setStageFileds(stages);
    }
  };

  const handleCloneStep = (data,key) => {
    const stages = [...stageFileds];
    if (Array.isArray(stages)) {
      stages[position].steps.splice(key, 0,{
        ...data,
        id:null,
        step:data?.step,
        atrributes:data.atrributes.map(i=>{
          return {
              attribute_id: i?.attribute_id,
              value_ids: i?.value_ids,
          }
        }),
      }) 
      return setStageFileds(stages);
    }
  }

  var selectedAttributesStage = [];

  selectedAttributesStage = stageFileds[position].steps;
  return (
    <div style={{ paddingBottom: 20 }} ref={refTable}>
      <TableContainer component={Paper}>
        <Table className={clsx(classes.root, "table")} aria-label="simple table">
          <TableHead className={"tableHead"}>
            <TableRow>
              {colunms.map((column, index) => {
                return (
                  <TableCell
                    className={"tableCell resizable"}
                    align="center"
                    key={`step-${position}-${index}-${stageFileds[position].stage.id}-${index}`}
                    style={{ width: index === 0 ? '100px' : '' }}
                    width={column?.minWidth}
                  >
                    {column?.title}
                    {column?.require &&  
                    <span className={classes.require} style={{
                        color:"#F64E60",
                        fontSize: 14,
                        fontWeight: 400,
                        lineHeight: 1.5,
                        marginLeft:4,
                      }}>*</span>}
                    <div
                      id={`step-${position}-${index}-${stageFileds[position].stage.id}-${index}`}
                      onMouseDown={() => onClickResizeColumn(index)}
                      ref={columnRefs[index]}
                      className={"resizeLine"}
                    />
                  </TableCell>
                );
              })}
              <TableCell className="tableCell emtpyCell" />
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.isArray(dataRows) &&
              dataRows.length > 0 &&
              dataRows.map((row, index) => {
                const isDisableAddFieldsAtrr =
                  row?.atrributes?.length === selectFields?.length;
                return (
                  <TableRow key={index}>
                     <TableCell className={"tableCell"}>
                     <div style={{
                          display: 'flex',
                          padding:10,
                          gap:4,
                          cursor:'pointer'
                        }}>
                        <Button classes={{root: classes.btn}}
                          onClick={() => handleDeleteSteps(index)}
                          disabled={dataRows.length === 1}>
                          <RemoveIcon />
                        </Button>
                          {row?.id ?? ''}
                      </div>
                    </TableCell>
                    <TableCell className={"tableCell"}>
                      <div>
                      <div style={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          cursor:'pointer'
                        }}>
                   
                        <TextField
                          style={{marginLeft: 5}}
                          className={classes.filedNumber}
                          variant="outlined"
                          value={row?.step ? row?.step : ''}
                          onChange={(event) => handleChangeStep(index, event)}
                          inputProps={{
                            inputMode: 'numeric',
                            pattern: '[0-9]*',
                            align: 'center',
                          }}
                        />
                        </div>
                        <FormHelperText className={classes.textErrorForm}>
                          {_.get(errors,  `step-${position}-${index}-${stageFileds[position].stage.id}`, '')?.message}
                        </FormHelperText>
                      </div>
                    </TableCell>
                    <TableCell className={"tableCell"}>
                      <SelectFieldDefault
                        isNoLabel
                        control={control}
                        register={register}
                        handleChange={(event) =>
                          handleGetValueCategory(index, event)
                        }
                        isSearching={isSearching}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        dataOption={
                          isSearching ? [] : listConvertDataSearchCategory
                        }
                        menuPosition="fixed"
                        defaultValue={row.category_id}
                        placeholder="Chọn loại công việc"
                        name={`category-${position}-${index}-${stageFileds[position].stage.id}`}
                        error={_.get(errors,  `category-${position}-${index}-${stageFileds[position].stage.id}`, '')}
                      />
                    </TableCell>
                    <TableCell
                      align="center"
                      className={clsx(classes.TableCellAttribute, 'tableCell') }
                    >
                      {row.atrributes.map((item, positionAttribute) => {
                        const stepPosition = index;

                        const filterOptionByAttrId = item?.attribute_id
                          ? !_.isEmpty(listNewAttribute) &&
                            _.uniqBy(
                              listNewAttribute
                                .filter((attr) => {
                                  return (
                                    attr?.attribute_id ===
                                    item?.attribute_id?.id
                                  );
                                })
                                ?.map((ele) => {
                                  return ele?.attribute_value;
                                })[0]
                                ?.map((item) => {
                                  return {
                                    label: item?.attribute_value,
                                    title: item?.attribute_code && item?.attribute_value ? `[${item?.attribute_code}] - ${item?.attribute_value}` : item?.attribute_value,
                                    id: item?.attribute_value_id,
                                  };
                                }),
                              'id'
                            )
                          : [];

                        //  get list value theo att_id
                        const arrayValueIds = item?.attribute_id
                          ? !_.isEmpty(selectFields) &&
                            selectFields.filter(
                              (filed) =>
                                filed?.attribute_id?.id ===
                                item?.attribute_id?.id
                            )[0]?.value_ids
                          : [];
                        // lọc ra list theo các trường đx chọn ở tt chung
                        const dynamicAttributeOption =
                          !_.isEmpty(filterOptionByAttrId) &&
                          !_.isEmpty(arrayValueIds)
                            ? filterOptionByAttrId.filter(
                                (item) => arrayValueIds.indexOf(item.id) > -1
                              )
                            : [];
                        var listConvertAttr = [];
                        // for return array options select -- selected
                        for (var i = 0; i < selectFields.length; i++) {
                          if (
                            selectedAttributesStage[stepPosition].atrributes
                              .map((e) => e?.attribute_id?.id)
                              .indexOf(selectFields[i]?.attribute_id?.id) === -1
                          ) {
                            listConvertAttr.push(selectFields[i]?.attribute_id);
                          }
                        }
                        var defaultValueOption = [];
                        const valueAttribute = stageFileds[position].steps[stepPosition].atrributes[
                          positionAttribute
                        ].value_ids;
                          if (Array.isArray(dynamicAttributeOption) && dynamicAttributeOption.length > 0) {
                            //sort before add button check all
                            dynamicAttributeOption.sort((a, b) => a.title.localeCompare(b.title)).unshift(buttonCheckAll)
                            if(valueAttribute.length > 0){
                              let initOption = transferId(stageFileds[position].steps[stepPosition].atrributes[
                                positionAttribute
                            ].value_ids, dynamicAttributeOption);
                            defaultValueOption =initOption.map(item => {
                                  return {...item, value: item.id}
                              });
                            }
                
                        }
                        const errorValuesIds = _.get(errors,`optimize-${stepPosition}-${positionAttribute}-${stageFileds[position].stage.id}`,false)
                        return (
                          <>
                            <Grid
                              key={`id-${positionAttribute}-${data.stage.id}`}
                              item
                              container
                              className={classes.listBoxFirst}
                              style={{  marginBottom: errorValuesIds ? 30 : 16 }}
                            >
                              <Grid md={5} xs={12}>
                                <SelectFieldDefault
                                  isNoLabel
                                  control={control}
                                  dataOption={
                                    listConvertAttr?.length > 0
                                      ? listConvertAttr
                                      : []
                                  }
                                  handleChange={(event) =>
                                    handleGetValueAttributeId(
                                      positionAttribute,
                                      event,
                                      stepPosition
                                    )
                                  }
                                  isSearching={isSearching}
                                  defaultValue={
                                    Object.keys(item?.attribute_id) > 0 &&
                                    item?.attribute_id
                                  }
                                  placeholder="Tên thuộc tính"
                                  name={`optimize-${stepPosition}-${positionAttribute}-${stageFileds[position].stage.id}`}
                                />
                              </Grid>
                              <Grid
                                md={6}
                                xs={12}
                                className={clsx(classes.multilpleSelect,{[classes.errorField]:Boolean(errorValuesIds)})}
                                style={{paddingLeft:10}}
                              >
                                <FormControl
                                  sx={{
                                    width: '100%',
                                    height: 40,
                                  }}
                                >
                                  { Array.isArray(dynamicAttributeOption) && 
                                  <AutoSelect 
                                    options={dynamicAttributeOption}
                                    defaultValue={defaultValueOption}
                                    index={index}
                                    selectFields={selectFields}
                                    stageFileds={stageFileds}
                                    setStageFileds={setStageFileds}
                                    type="stage"
                                    positionAttribute={positionAttribute}
                                    positionStep={stepPosition}
                                    position={position}
                                    />}
                                <FormHelperText className={classes.textErrorForm}>
                                  {errorValuesIds && errorValuesIds?.message}
                                </FormHelperText>
                                </FormControl>
                              </Grid>
                              <Grid
                                md={1}
                                xs={1}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}
                              >
                                <Button classes={{root: classes.btn}}
                                  onClick={() =>
                                    handleRemoveAttributeFields(
                                      item,
                                      positionAttribute,
                                      stepPosition
                                    )
                                  }
                                  disabled={row.atrributes.length === 1}>
                                  <RemoveIcon />
                              </Button>
                              </Grid>
                            </Grid>
                          </>
                        );
                      })}
                      {!isDisableAddFieldsAtrr ? (
                        <div className={classes.divIcon}>
                          <Box className={classes.boxIcon}>
                            <Button classes={{root: classes.btn}}
                              onClick={() =>
                                handleAddAttributeFields(row, index)
                              }>
                              <AddIcon />
                          </Button>
                          <Typography style={{marginLeft: 5, display: 'inline'}}>Thêm Mới Thuộc tính</Typography>
                          </Box>
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className={"tableCell"}>
                      <div>
                        <SelectFieldDefault
                        menuPosition="fixed"
                          isNoLabel
                          register={register}
                          handleChange={(event) =>
                            handleClickDepartment(index, event)
                          }
                          open={true}
                          control={control}
                          dataOption={
                            isSearching
                              ? []
                              : listConvertSearchDepartmentInStage
                          }
                          isSearching={isSearching}
                          onChangeSearch={_.debounce(onChangeSearch, 100)}
                          defaultValue={row.department_id}
                          placeholder="Chọn đơn vị/ bộ phận xử lý"
                          name={`department-${index}-${stageFileds[position].stage.id}`}
                          error={_.get(errors,`department_id-${position}-${index}-${stageFileds[position].stage.id}`, '')}
                        />
                      </div>
                    </TableCell>
                    <TableCell align="left" className={clsx(classes.cellCopy, 'tableCell') }>
                        <Box style={{  display: 'flex' }}>
                          {type === 'edit' ? <CustomizedChecked checked={row.has_related_assignment_rule}></CustomizedChecked> : ''}
                          <TableCellComponent isShowAction txtTooltip="Sao chép" onClickDetail={()=>handleCloneStep(row,index)} width={24} height={24}/>
                          {type === 'edit' ?<img
                                src={icons.iconMappingWF}
                                style={{ marginRight: '8px', cursor: 'pointer' }}
                                onClick={(event) => handleClick(row,event)}
                          /> : ''}
                          <Menu
                                anchorEl={anchorEl}
                                id="account-menu"
                                open={open}
                                onClose={handleClose}
                                onClick={handleClose}
                                PaperProps={{
                                    elevation: 0,
                                    sx: {
                                        overflow: 'visible',
                                        filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                                        mt: 1.5,
                                        '& .MuiAvatar-root': {
                                            width: 32,
                                            height: 32,
                                            ml: -0.5,
                                            mr: 1,
                                        },
                                        '&:before': {
                                            content: '""',
                                            display: 'block',
                                            position: 'absolute',
                                            top: 0,
                                            right: 14,
                                            width: 10,
                                            height: 10,
                                            bgcolor: 'background.paper',
                                            transform: 'translateY(-50%) rotate(45deg)',
                                            zIndex: 0,
                                        },
                                    },
                                }}
                                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                classes={{ paper: classes?.containerPopover }}
                                >
                                {listItemCheckMappingWF.map((item) => {
                                    return (
                                        <ActionMappingWF {...item} onClick={() => handleClickItem(item)}/>
                                    );
                                })}
                          </Menu>
                        </Box>
                  </TableCell>
                  <TableCell className="tableCell emtpyCell" />
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
        <div style={{ padding: 20 }}>
        <Button classes={{root: classes.btn}}
            onClick={handleAddNewSteps}>
            <AddIcon />
        </Button>
        <Typography style={{marginLeft: 5, display: 'inline'}}>Thêm Bước</Typography>
          
        </div>
      </TableContainer>
    </div>
  );
}
export default memo(TableStep);

const ActionMappingWF = (props) => {
  const { name = '', url = '', onClick, action } = props;
  const classes = useStyles();
  return (
      <>
          <MenuItem className={classes.itemFollower} onClick={() => onClick(action)}>
              <img src={url} alt="" style={{ paddingRight: '4px' }} className={classes.icon} width={20} height={20}/>
              <Typography>{name}</Typography>
          </MenuItem>
      </>
  );
};