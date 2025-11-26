import { Table, TableCell, TableContainer, TableHead, TableRow, TableBody, Checkbox } from '@material-ui/core';
import React, { memo, useEffect, useMemo, useState } from 'react';
import useStyles from './styles';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import IconButton from '@material-ui/core/IconButton';
import AddIcon from '@material-ui/icons/Add';
import icons from '@assets/icon';
import { useSelector } from 'react-redux';
import { convertDataList, convertDataListDescription } from '@constants/shared';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import { parseMoney } from '@commons/utils';
import { useParams } from 'react-router';
const colunms = [
  {
    title: 'Đơn vị nhận ngân sách',
    minWidth: 250,
  },
  {
    title: 'Nhóm phí',
    minWidth: 200,
  },
  // {
  //   title: 'Đơn vị chịu chi phí',
  //   minWidth: 220,
  // },
  {
    title: 'Giá trị ngân sách (VNĐ)',
    minWidth: 150,
  },
  {
    title: 'Giá trị tạm ứng (VNĐ)',
    minWidth: 137,
  },
  {
    title: 'Giá trị ngân sách của tờ trình liên quan (VNĐ)', 
    minWidth: 150,
  },
  {
    title: 'Giá trị tạm ứng của tờ trình liên quan (VNĐ)', 
    minWidth: 150,
  },
  {
    title: 'Trong ngân sách',
    minWidth: 137,
  },
  {
    title: '',
    minWidth: 69,
  },
];

const TableCustomDynamic = (props) => {
  const classes = useStyles();


  var dataList = [];

  const { id } = useParams()

  const {disabled, control, isSearching, handleChangeFilterProfile, setValue,isBudgetAdvance ,isDisabled} = props;
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const dataSearch = useSelector((state) => state.search.dataSearch);
  const statusSearch = useSelector((state) => state.search.status);

  const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
  const listFundConvert = listFundCenter && convertDataList(listFundCenter);
  const listConvertDataSearchFund = !_.isEmpty(dataSearch) && statusSearch.iSearchFund ? convertDataList(dataSearch) : listFundConvert;

  const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
  const listCommitmentConvert = listCommitment && convertDataList(listCommitment);
  const listConvertDataSearchCommitment =
    !_.isEmpty(dataSearch) && statusSearch.iSearchFund ? convertDataList(dataSearch) : listCommitmentConvert;

  const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
  const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
  const listConvertDataSearchDepartment =
    !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment ? convertDataListDescription(dataSearch) : listConvertDepartment;
  const onChangeSearch = () => {};

  const [dataTable,setDataTable] = React.useState([])

  const total = useMemo(() => {
   const result = dataTable?.length > 0 ?dataTable.map((item) => item?.budget_amount).reduce((p, c) => p + c) : 0;
    return result
  }, [dataTable])
 

  const totalBudget =useMemo(() => {
    const result = dataTable.length > 0 &&
   dataTable.filter((item) => item?.isChecked === true).map((item) => item?.budget_amount).length > 0
      ?dataTable
          .filter((item) => item?.isChecked === true)
          .map((item) => item?.budget_amount)
          .reduce((p, c) => p + c)
      : 0;
    return result
  } , [dataTable] )
  const totalBudgetOut = useMemo(()=> { return total - totalBudget },[total,totalBudget])
 


  const totalAdvance =  useMemo(()=> { 
    const result =  dataTable &&dataTable?.length > 0 ?dataTable.map((item) => item?.advance_amount).reduce((p, c) => p + c) : 0;
    return result 
  },[dataTable])

  const isShowAction = !id || ( id  && isDisabled )

  React.useEffect(() => {
    if (processWork) {
      if (processWork.fund_lines) {
        handleSetData(processWork.fund_lines);
      }
    }
  }, [processWork]);

  const handleSetData = (fund_list) => {
    const data =
      Array.isArray(fund_list) &&
      fund_list?.length > 0 &&
      fund_list.map((bud) => {
        return {
          fund_center_id:
            bud.fund_center_id && bud.fund_center_id?.id
              ? bud?.fund_center_id?.id
              : null,
          commitment_group_id:
            bud.commitment_group_id && bud.commitment_group_id?.id
              ? bud?.commitment_group_id?.id
              : null,
          budget_amount: bud.amount_fund ? bud.amount_fund : '',
          advance_amount: bud.amount_advance ? bud.amount_advance : '',
          residual_amount: bud.residual_amount ? bud.residual_amount : '',
          cost_department_id:
            bud.commitment_department_id && bud.commitment_department_id?.id
              ? bud?.commitment_department_id?.id
              : null,
          short_name: bud.short_name ? bud.short_name : '',
          related_amount_advance: bud?.amount_related_advance || 0,
          related_amount_fund: bud?.amount_related_fund || 0,
          isChecked: bud?.excluded,
        };
      });
    if (Array.isArray(data) && data?.length > 0) {
      setDataTable(data)
      data.map((item, index) => {
        if (item?.fund_center_id) {
          const fundCenterDataSet = listFundConvert.find(
            (ele) => ele.id == item.fund_center_id
          );
          setValue(`budget_lines.${index}.fund_center_id`, fundCenterDataSet);
        }
        if (item?.commitment_group_id) {
          const fundCenterCommitment = listCommitmentConvert.find(
            (ele) => ele.id === item.commitment_group_id
          );
          setValue(
            `budget_lines.${index}.commitment_group_id`,
            fundCenterCommitment
          );
        }
        if (item?.cost_department_id) {
          const fundCenterDepartMent = listConvertDepartment.find(
            (ele) => ele.id === item.cost_department_id
          );
          setValue(
            `budget_lines.${index}.cost_department_id`,
            fundCenterDepartMent
          );
        }
        setValue(`budget_lines.${index}.budget_amount`, item.budget_amount);
        setValue(`budget_lines.${index}.advance_amount`, item.advance_amount);
        setValue(
          `budget_lines.${index}.related_amount_advance`,
          item?.related_amount_advance
        );
        setValue(
          `budget_lines.${index}.related_amount_fund`,
          item?.related_amount_fund
        );
      });
    }
  };

  return (
    <div>
      <TableContainer>
        <Table className={classes.table} aria-label="simple table">
          <TableHead>
            <TableRow>
              {colunms.map((column, index) => {
                return (
                  <TableCell
                    align="center"
                    key={`${column}-${index}`}
                    style={{
                      minWidth: column.minWidth ? column.minWidth : '',
                    }}
                  >
                    {column.title}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.isArray(dataTable) &&
              dataTable?.length > 0 &&
              dataTable.map((row, index) => {
                const isDisable = !row.fund_center_id || !row.commitment_group_id ? true : false;
                return (
                  <>
                    <TableRow>
                      <TableCell align="left">
                        <SelectFieldDefault
                          isNoLabel
                          // handleChange={handleChange}
                          control={control}
                          isSearching={isSearching}
                          dataOption={isSearching ? [] : listConvertDataSearchFund}
                          handleChange={(event) =>
                            handleChangeFilterProfile('fund_center_id', {
                              item: event,
                              position: index,
                            })
                          }
                          label="Đơn vị nhận ngân sách"
                          placeholder="Đơn vị nhận ngân sách"
                          name={`budget_lines.${index}.fund_center_id`}
                          onChangeSearch={_.debounce(onChangeSearch, 100)}
                          readOnly={!isDisabled && id}
                        />
                      </TableCell>
                      <TableCell align="left">
                        <SelectFieldDefault
                              readOnly={!isDisabled && id}
                          isNoLabel
                          // handleChange={handleChange}
                          control={control}
                          isSearching={isSearching}
                          dataOption={isSearching ? [] : listConvertDataSearchCommitment}
                          handleChange={(event) =>
                            handleChangeFilterProfile('commitment_group_id', {
                              item: event,
                              position: index,
                            })
                          }
                          onChangeSearch={_.debounce(onChangeSearch, 100)}
                          label="Nhóm phí"
                          placeholder="Nhóm phí"
                          name={`budget_lines.${index}.commitment_group_id`}
                        />
                      </TableCell>
                      {/* <TableCell align="left">
                        <SelectFieldDefault
                          isNoLabel
                          placeholder="Chọn đơn vị chịu chi phí"
                          // handleChange={handleChange}
                          onChangeSearch={_.debounce(onChangeSearch, 100)}
                          handleChange={(event) =>
                            handleChangeFilterProfile('cost_department_id', {
                              item: event,
                              position: index,
                            })
                          }
                          isSearching={isSearching}
                          control={control}
                          dataOption={isSearching ? [] : listConvertDataSearchDepartment}
                          label="Đơn vị chịu chi phí"
                          name={`budget_lines.${index}.cost_department_id`}
                        />
                      </TableCell> */}
                      <TableCell align="left">
                        <NumericInputField
                          isNoLabel
                          title="Giá trị ngân sách"
                          control={control}
                          readOnly={!isDisabled && id}
                          type="number"
                          placeholder="Giá trị ngân sách"
                          handleOnChange={(event, newValue) =>
                            handleChangeFilterProfile('budget_amount', {
                              item: newValue,
                              position: index,
                            })
                          }
                          name={`budget_lines.${index}.budget_amount`}
                          isInteger
                          decimalPlaces={0}
                        />
                      </TableCell>
                      <TableCell align="left">
                        <NumericInputField
                          isNoLabel
                          title="Giá trị tạm ứng"
                          control={control}
                          type="number"
                          placeholder="Giá trị tạm ứng"
                          readOnly={!isBudgetAdvance || (!isDisabled && id)}
                          handleOnChange={(event, newValue) =>
                            handleChangeFilterProfile('advance_amount', {
                              item: newValue,
                              position: index,
                            })
                          }
                          name={`budget_lines.${index}.advance_amount`}
                          isInteger
                          decimalPlaces={0}
                        />
                      </TableCell>
                      <TableCell align="left">
                        <NumericInputField
                          isNoLabel
                          control={control}
                          type="number"
                          readOnly={true}
                          name={`budget_lines.${index}.related_amount_fund`}
                          isInteger
                          decimalPlaces={0}
                        />
                      </TableCell>
                      <TableCell align="left">
                        <NumericInputField
                          isNoLabel
                          title="Giá trị tạm ứng của tờ trình liên quan" 
                          control={control}
                          type="number"
                          readOnly={true}
                          name={`budget_lines.${index}.related_amount_advance`}
                          isInteger
                          decimalPlaces={0}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Checkbox
                          disabled={!isDisabled && id}
                          icon={<img src={borderCheckBox} alt="" />}
                          onChange={(event) =>
                            handleChangeFilterProfile('checked', {
                              item: event,
                              position: index,
                            })
                          }
                          checkedIcon={<img src={iconChecked} alt="" />}
                        />
                      </TableCell>
                      {
                               isShowAction  &&         
                      <TableCell align="center">
                        <img src={icons.iconCarbonDelete} alt="" onClick={() => handleChangeFilterProfile('deleteFileds', index)} />
                      </TableCell>
                      }
             
                    </TableRow>
                  </>
                );
              })}
              {
              isShowAction  &&
            <TableRow
              style={{
                color: '#2772FF',
                fontSize: 14,
                lineHeight: '21px',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
              }}
              onClick={() => handleChangeFilterProfile('newFileds')}
            >
              <IconButton>
                <AddIcon />
              </IconButton>
              Thêm mới giá trị
            </TableRow>
            }
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '12px 31px' }}>
                TỔNG GIÁ TRỊ TRONG NGÂN SÁCH
              </TableCell>
              <TableCell align="left" colSpan={7} style={{ padding: '14px 24px' }}>
                {parseMoney(totalBudget)} 
              </TableCell>
            </TableRow>
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '12px 31px' }}>
                TỔNG GIÁ TRỊ NGOÀI NGÂN SÁCH
              </TableCell>
              <TableCell align="left" colSpan={7} style={{ padding: '14px 24px' }}>
                {parseMoney(totalBudgetOut)} 
              </TableCell>
            </TableRow>
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '14px 31px', fontWeight: 'bold' }}>
                TỔNG CỘNG GIÁ TRỊ NGÂN SÁCH
              </TableCell>
              <TableCell align="left" colSpan={7} style={{ padding: '14px 24px' }}>
                {parseMoney(total)} 
              </TableCell>
            </TableRow>
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '14px 31px', fontWeight: 'bold' }}>
                TỔNG CỘNG GIÁ TRỊ TẠM ỨNG
              </TableCell>
              <TableCell align="left" colSpan={7} style={{ padding: '14px 24px' }}>
                {parseMoney(totalAdvance)} 
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default TableCustomDynamic;
