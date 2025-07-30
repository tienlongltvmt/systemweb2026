import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableBody,
} from "@material-ui/core";
import React, { useMemo } from "react";
import useStyles from "./styles";
import { useParams } from "react-router";
import SelectFieldDefault from "@helpers/SelectFieldDefault";
import { TextFieldDefault } from "@helpers/index";
import DatePickerHelper from "@helpers/CommonDialog/TextFieldDatePicker";
import IconButton from "@material-ui/core/IconButton";
import AddIcon from "@material-ui/icons/Add";
import { useFieldArray } from "react-hook-form";
import icons from "@assets/icon";
import * as _ from 'lodash';
import { convertDateStringToLocal } from "@constants/shared";
import { Typography } from "@mui/material";

const TableForm = (props) => {
  const classes = useStyles();
  const { id } = useParams();
  const {
    control,
    dataFields,
    isShowAction = true,
    dataAppend,
    filedName,
    errors,
    dataView,
    appendName
  } = props;
  const handleCheckField = (data, key, control) => {
    const { type } = data;
    const option = {
      ...data,
      control: control,
      id: data.name,
      name: `${filedName}.${key}.${data.name}`,
      error:_.get(errors, `${filedName}.${key}.${data.name}`, '')
    };
   
    switch (type) {
      case "select":
        return <SelectFieldDefault {...option} handleChange={(e)=> option?.handleChange ? option.handleChange(e,filedName,key,data.name) : e}/>;
      case "input":
        return <TextFieldDefault {...option} />;
      case "date":
        return <DatePickerHelper {...option} />;
      case "delete":
        return (
          <>
          {
            isShowAction && 
            <img
            src={icons.iconCarbonDelete}
            alt=""
            onClick={() => handleRemove(key)}
          />
          }
          </>
        );
      default:
        return;
    }
  };
  const { fields, append, remove } = useFieldArray({
    control,
    name: filedName,
  });
  const handleRemove = async (index) => {
    await remove(index);
    if (fields.length === 1) {
      append(dataAppend);
    }
  };
  // check view
    const handleCheckView = (data,key) => {
      let view 
      if(_.isEmpty(data[key])) return null
      const typeData = typeof data[key]
      const splitKey = key.split('_')
      if(typeData === 'string' || typeData === 'number'){
         view = data[key]
      }
      if(typeData === 'object'){
         view = data[key]?.name
      }
      if(!_.isEmpty(splitKey) && splitKey?.length > 0 && splitKey[splitKey?.length - 1] === 'date') {
         view = convertDateStringToLocal(data[key])
      }
      return (
        <Typography>
          {view}
        </Typography>
      )
    }
  // 
  return (
    <div>
      <TableContainer>
        <Table className={classes.table} aria-label="simple table">
          <TableHead>
            <TableRow>
              {dataFields.map((column, index) => {
                const styleRequire = {
                  
                }
                return (
                  <TableCell
                    key={`${column}-${index}`}
                    style={{
                      minWidth: column.minWidth ? column.minWidth : "",
                    }}
                    align={`${column.align}` || 'center'}
                  >
                    <div style={
                      {
                        display: column?.require ? 'flex' : '',
                        justifyContent: column?.require ? 'center' : '',
                        alignItems:column?.require ? 'center' : '',
                      }
                    }>
                    {column.title}
                    {column?.require && <Typography className={classes.required}> &nbsp;*</Typography>}
                    </div>
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody className={classes.bodyTableForm}>
            {Array.isArray(fields) && fields?.length > 0
              ? fields.map((item, index) => {
                  return (
                    <TableRow className={classes.bodyRow} key={item.id}>
                      {Array.isArray(dataFields) && dataFields?.length > 0
                        ? dataFields.map((field) => {
                            return (
                              <TableCell algin={field.align ? `${field.align}` : "left"}>
                                {handleCheckField(
                                  field.options,
                                  index,
                                  control
                                )}
                              </TableCell>
                            );
                          })
                        : null}
                    </TableRow>
                  );
                })
              : null}
            {
              Array.isArray(dataView) && dataView.length > 0 ? dataView.map( (item) => {
                return(
                  <TableRow className={classes.bodyRow} key={item.id}>
                      {Array.isArray(dataFields) && dataFields?.length > 0
                      ? dataFields.map((field) => {
                          return (
                            <TableCell algin={field?.align ? `${field?.align}`  : 'left'} className = { classes.tableView }>
                              {handleCheckView(item,field.name)}
                            </TableCell>
                          );
                        })
                      : null}
                  </TableRow>
                )
              }) : null
            }
            {isShowAction && (
              <TableRow
                style={{
                  color: "#2772FF",
                  fontSize: 14,
                  lineHeight: "21px",
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                  textTransform:'uppercase'
                }}
                onClick={() => append(dataAppend)}
              >
                <IconButton>
                  <AddIcon />
                </IconButton>
                THÊM MỚI {appendName}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default TableForm;

const styleDiv = {
  display: "flex",
  gap: 4,
  justifyContent: "flex-end",
};

const styleParse = {
  textAlign: "right",
};

const styleParseBold = {
  ...styleParse,
  fontWeight: "bold",
};
const styleInput = {
  textAlign: "right",
  paddingRight: "16px",
};
