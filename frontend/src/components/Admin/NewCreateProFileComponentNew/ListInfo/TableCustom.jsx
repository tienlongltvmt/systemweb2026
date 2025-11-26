import { Table, TableCell, TableContainer, TableHead, TableRow, TableBody, Checkbox, Typography } from '@material-ui/core';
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
    title: 'Tổng ngân sách cần chi (VNĐ)',
    minWidth: 150,
  },
  {
    title: 'Giá trị tạm ứng lũy kế (VNĐ)',
    minWidth: 137,
  },
  {
    title: 'Giá trị ngân sách đã duyệt (VNĐ)',
    minWidth: 150,
  },
  {
    title: 'Giá trị tạm ứng đã duyệt (VNĐ)',
    minWidth: 150,
  },
  {
    id: 'isChecked',
    title: 'Nguồn ngân sách',
    minWidth: 137,
  },
  {
    title: '',
    minWidth: 69,
  },
];

const TableCustomDynamic = (props) => {
  const classes = useStyles();

  const { id } = useParams();

  const {
    onChangeSearch,
    disabled,
    control,
    isSearching,
    setChangeDataCustom,
    setValue,
    isBudgetAdvance,
    isDisabled,
    getValues,
    errors,
    data,
    dataBakupRef,
    dataForEdit,
    setDataForEdit,
  } = props;

  // important fund_lines taken from dataForEdit not data is for both edit case
  const {fund_lines = []} = dataForEdit || {};

  const dataSearch = useSelector((state) => state.search.dataSearch);
  const statusSearch = useSelector((state) => state.search.status);

  const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
  const listFundConvert = listFundCenter && convertDataList(listFundCenter);
  const listConvertDataSearchFund = !_.isEmpty(dataSearch) && statusSearch.iSearchFund ? convertDataList(dataSearch) : listFundConvert;

  const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
  const listCommitmentConvert = listCommitment && convertDataList(listCommitment);
  const listConvertDataSearchCommitment = !_.isEmpty(dataSearch) && statusSearch.iSearchFund ? convertDataList(dataSearch) : listCommitmentConvert;

  const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
  const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
  const listConvertDataSearchDepartment =
    !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment ? convertDataListDescription(dataSearch) : listConvertDepartment;

  const total = useMemo(() => {
    const result =
      dataForEdit?.fund_lines?.length > 0 ? dataForEdit?.fund_lines.map((item) => {
        return item?.amount_fund ? item?.amount_fund : 0
      }).reduce((p, c) => p + c) : 0;
    return result;
  }, [dataForEdit]);

  const totalBudget = useMemo(() => {
    const result =
      dataForEdit?.fund_lines?.length > 0 &&
      dataForEdit?.fund_lines.filter((item) => item?.excluded === true).map((item) => item?.amount_fund)?.length > 0
        ? dataForEdit?.fund_lines
            .filter((item) => item?.excluded === true)
            .map((item) => {
              return item?.amount_fund ? item?.amount_fund : 0
            })
            .reduce((p, c) => p + c)
        : 0;
    return result;
  }, [dataForEdit]);
  const totalBudgetOut = useMemo(() => {
    return total - totalBudget;
  }, [total, totalBudget]);

  const totalAdvance = useMemo(() => {
    const result =
      dataForEdit && dataForEdit?.fund_lines?.length > 0
        ? dataForEdit?.fund_lines.map((item) => {
          return item?.amount_advance ? item?.amount_advance : 0
        }).reduce((p, c) => p + c)
        : 0;
    return result;
  }, [dataForEdit]);

  const totalBudgetFund = useMemo(() => {
    const result =
      dataForEdit?.fund_lines?.length > 0 && dataForEdit?.fund_lines.map((item) => item?.amount_related_fund).length > 0
        ? dataForEdit?.fund_lines.map((item) => {
          return item?.amount_related_fund ? item?.amount_related_fund : 0
        }).reduce((p, c) => p + c)
        : 0;
    return result;
  }, [dataForEdit]);

  const totalBudgetFundOut = useMemo(() => {
    return total - totalBudgetFund;
  }, [total, totalBudgetFund]);

  const isShowAction = id && !isDisabled;
//   const isShowAction = !id || (id && isDisabled);
  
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
                    {column.id === 'isChecked' && (
                      <div className={classes.rootExclude}>
                        <div className={classes.divExclude}>
                          <img src={icons.iconExculed} />
                          <Typography className={classes.textExclue}>Trong ngân sách</Typography>
                        </div>
                        <div className={classes.divExclude}>
                          <img src={icons.iconUnCheck} />
                          <Typography className={classes.textExclue}>Ngoài ngân sách</Typography>
                        </div>
                      </div>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.isArray(fund_lines) &&
              fund_lines?.length > 0 &&
              fund_lines.map((row, index) => {
                const isDisable = isDisabled ||  row?.is_fund_related === true ? true : false;
                
                return (
                  <>
                    <TableRow className={classes.bodyRow}>
                      <TableCell align="left">
                        <SelectFieldDefault
                          id="fund_center_id"
                          requireSignal
                          isNoLabel
                          // handleChange={handleChange}
                          control={control}
                          isSearching={isSearching}
                          dataOption={isSearching ? [] : listConvertDataSearchFund}
                          handleChange={(event) =>
                            setChangeDataCustom('fund_center_id', {
                              item: event,
                              position: index,
                            })
                          }
                          label="Đơn vị nhận ngân sách"
                          placeholder="Đơn vị nhận ngân sách"
                          name={`fund_lines.${index}.fund_center_id`}
                          onChangeSearch={_.debounce(onChangeSearch, 100)}
                          isDisable={isDisable}
                          error={_.get(errors, `fund_lines.${index}.fund_center_id`, '')}
                        />
                      </TableCell>
                      <TableCell align="left">
                        <SelectFieldDefault
                          id="commitment_group_id"
                          requireSignal
                          isSearching={isSearching}
                          isDisable={isDisable}
                          isNoLabel
                          // handleChange={handleChange}
                          control={control}
                          dataOption={isSearching ? [] : listConvertDataSearchCommitment}
                          handleChange={(event) =>
                            setChangeDataCustom('commitment_group_id', {
                              item: event,
                              position: index,
                            })
                          }
                          onChangeSearch={_.debounce(onChangeSearch, 100)}
                          label="Nhóm phí"
                          placeholder="Nhóm phí"
                          name={`fund_lines.${index}.commitment_group_id`}
                          error={_.get(errors, `fund_lines.${index}.commitment_group_id`, '')}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <NumericInputField
                          idError="amount_fund"
                          isNoLabel
                          requireSignal
                          title="Giá trị ngân sách"
                          control={control}
                          readOnly={isDisabled}
                          type="number"
                          handleOnChange={(event, newValue) =>
                            setChangeDataCustom('amount_fund', {
                              item: newValue,
                              position: index,
                            })
                          }
                          name={`fund_lines.${index}.amount_fund`}
                          isInteger
                          decimalPlaces={0}
                          styleInput={styleInput}
                          error={_.get(errors, `fund_lines.${index}.amount_fund`, '')}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <NumericInputField
                          isNoLabel
                          title="Giá trị tạm ứng"
                          requireSignal
                          control={control}
                          type="number"
                          readOnly={!isBudgetAdvance || isDisabled}
                          handleOnChange={(event, newValue) =>
                            setChangeDataCustom('amount_advance', {
                              item: newValue,
                              position: index,
                            })
                          }
                          name={`fund_lines.${index}.amount_advance`}
                          isInteger
                          decimalPlaces={0}
                          styleInput={styleInput}
                          error={_.get(errors, `fund_lines.${index}.amount_advance`, '')}
                          idError="amount_advance"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <NumericInputField
                          isNoLabel
                          control={control}
                          type="number"
                          readOnly={true}
                          name={`fund_lines.${index}.amount_related_fund`}
                          isInteger
                          decimalPlaces={0}
                          styleInput={styleInput}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <NumericInputField
                          isNoLabel
                          title="Giá trị tạm ứng của tờ trình liên quan" 
                          control={control}
                          type="number"
                          readOnly={true}
                          // name={`fund_lines.${index}.related_amount_advance`}
                          name={`fund_lines.${index}.amount_related_advance`}
                          isInteger
                          decimalPlaces={0}
                          styleInput={styleInput}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Checkbox
                          disabled={isDisable}
                          // checked={row?.excluded ? true : false}
                          checked={row?.excluded}
                          icon={<img src={borderCheckBox} alt="" />}
                          onChange={({target:{checked}}) =>
                            setChangeDataCustom('excluded', {
                              item: checked,
                              position: index,
                            })
                          }
                          checkedIcon={<img src={iconChecked} alt="" />}
                        />
                      </TableCell>
                      {fund_lines.length > 1 && isShowAction && !row?.is_fund_related && (
                        <TableCell align="center">
                          <img src={icons.iconCarbonDelete} alt="" onClick={() => setChangeDataCustom('deleteFileds', index)} />
                        </TableCell>
                      )}
                    </TableRow>
                  </>
                );
              })}
            {isShowAction && (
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
                onClick={() => setChangeDataCustom('newFileds')}
              >
                <IconButton>
                  <AddIcon />
                </IconButton>
                THÊM MỚI GIÁ TRỊ
              </TableRow>
            )}
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '12px 31px' }}>
                TỔNG GIÁ TRỊ TRONG NGÂN SÁCH
              </TableCell>
              <TableCell align="right" colSpan={1} style={{ padding: '14px 24px' }}>
                <div style={styleDiv}>
                  <div style={styleParse}>{parseMoney(totalBudget)}</div>
                  <div>VNĐ</div>
                </div>
              </TableCell>
              <TableCell colSpan={6}></TableCell>
            </TableRow>
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '12px 31px' }}>
                TỔNG GIÁ TRỊ NGOÀI NGÂN SÁCH
              </TableCell>
              <TableCell align="right" colSpan={1} style={{ padding: '14px 24px' }}>
                <div style={styleDiv}>
                  <div style={styleParse}>{parseMoney(totalBudgetOut)}</div>
                  <div>VNĐ</div>
                </div>
              </TableCell>
              <TableCell colSpan={6}></TableCell>
            </TableRow>
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '14px 31px', fontWeight: 'bold' }}>
                TỔNG NGÂN SÁCH CẦN CHI
              </TableCell>
              <TableCell align="right" colSpan={1} style={{ padding: '14px 24px' }}>
                <div style={styleDiv}>
                  <div style={styleParseBold}>{parseMoney(total)}</div>
                  <div style={{ fontWeight: 'bold' }}>VNĐ</div>
                </div>
              </TableCell>
              <TableCell colSpan={6}></TableCell>
            </TableRow>
            <TableRow style={{ background: '#F9F9FB' }}>
              <TableCell align="left" colSpan={2} style={{ padding: '14px 31px', fontWeight: 'bold' }}>
                GIÁ TRỊ TẠM ỨNG LŨY KẾ
              </TableCell>
              <TableCell align="right" colSpan={1} style={{ padding: '14px 24px' }}>
                <div style={styleDiv}>
                  <div style={styleParseBold}>{parseMoney(totalAdvance)}</div>
                  <div style={{ fontWeight: 'bold' }}> VNĐ</div>
                </div>
              </TableCell>
              <TableCell colSpan={6}></TableCell>
            </TableRow>

            {((dataForEdit && dataForEdit?.related_fund_id && dataForEdit?.related_fund_id?.id !== 0) || data?.related_fund_approved) && (
              <>
                <TableRow style={{ background: '#F9F9FB' }}>
                  <TableCell align="left" colSpan={2} style={{ padding: '14px 31px', fontWeight: 'bold' }}>
                    GIÁ TRỊ NGÂN SÁCH ĐÃ DUYỆT LŨY KẾ
                  </TableCell>
                  <TableCell align="right" colSpan={1} style={{ padding: '14px 24px' }}>
                    <div style={styleDiv}>
                      {dataForEdit && dataForEdit?.request_type && (<div style={styleParseBold}>{parseMoney(totalBudgetFund)}</div>)}
                      {/* {data?.related_fund_approved && (<div style={styleParseBold}>{parseMoney(data?.related_fund_approved)}</div>)} */}
                      <div style={{ fontWeight: 'bold' }}>VNĐ</div>
                    </div>
                  </TableCell>
                  <TableCell colSpan={6}></TableCell>
                </TableRow>
                <TableRow style={{ background: '#F9F9FB' }}>
                  <TableCell align="left" colSpan={2} style={{ padding: '14px 31px', fontWeight: 'bold' }}>
                    TỔNG NGÂN SÁCH CHÊNH LỆCH
                  </TableCell>
                  <TableCell align="right" colSpan={1} style={{ padding: '14px 24px' }}>
                    <div style={styleDiv}>
                      {dataForEdit && dataForEdit?.request_type && (<div style={styleParseBold}>{parseMoney(totalBudgetFundOut)}</div>)}
                      {/* {data?.different_fund_amt && (<div style={styleParseBold}>{parseMoney(data?.different_fund_amt)}</div>)} */}
                      <div style={{ fontWeight: 'bold' }}>VNĐ</div>
                    </div>
                  </TableCell>
                  <TableCell colSpan={6}></TableCell>
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default TableCustomDynamic;

const styleDiv = {
  display: 'flex',
  gap: 4,
  justifyContent: 'flex-end',
};

const styleParse = {
  textAlign: 'right',
};

const styleParseBold = {
  ...styleParse,
  fontWeight: 'bold',
};
const styleInput = {
  textAlign: 'right',
  paddingRight: '16px',
};
