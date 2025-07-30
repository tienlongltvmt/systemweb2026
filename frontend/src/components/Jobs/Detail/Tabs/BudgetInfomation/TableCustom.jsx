import {
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableBody,
    Checkbox,
    Typography,
    Tooltip,
} from '@material-ui/core';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import React, { memo, useEffect, useMemo, useState } from 'react';
import useStyles from './styles';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import IconButton from '@material-ui/core/IconButton';
import AddIcon from '@material-ui/icons/Add';
import icons from '@assets/icon';
import { useSelector } from 'react-redux';
import { convertDataList, convertDataListDescription, convertObjectValue } from '@constants/shared';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import { parseMoney, toastFail } from '@commons/utils';
import { useParams } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import { getListFundCenterApi } from '@services/apis/fundCenter';
import { getListCommitmentApi } from '@services/apis/commitment';
import { searchApi } from '@services/apis/search';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useTranslation } from 'react-i18next';

const colunms = [
    {
        title: 'don_vi_nhan_ngan_sach',
        minWidth: 250,
    },
    {
        title: 'nhom_phi',
        minWidth: 200,
    },
    {
        title: 'tong_ngan_sach_can_chi',
        minWidth: 150,
    },
    {
        title: 'gia_tri_tam_ung_luy_ke',
        minWidth: 137,
    },
    {
        title: 'gia_tri_ngan_sach_da_duyet',
        minWidth: 150,
    },
    {
        title: 'gia_tri_tam_ung_da_duyet',
        minWidth: 150,
    },
    {
        id: 'isChecked',
        title: 'trong_ngan_sach',
        minWidth: 137,
    },
    {
        title: '',
        minWidth: 69,
    },
];

Number.prototype.format = function (n, x) {
    var re = '(\\d)(?=(\\d{' + (x || 3) + '})+' + (n > 0 ? '\\.' : '$') + ')';
    return this.toFixed(Math.max(0, ~~n)).replace(new RegExp(re, 'g'), '$1,');
};

const defaultNewRow = {
    fund_center_id: null,
    commitment_group_id: null,
    amount_advance: '',
    amount_fund: '',
    amount_related_advance: '',
    amount_related_fund: '',
};

const TableCustomDynamic = (props) => {
    const classes = useStyles();

    const { id } = useParams();
    const { t } = useTranslation();
    const { control, handleSetDataForEdit, isBudgetAdvance, isDisabled, errors, dataForEdit } =
        props;
    // important fund_lines taken from dataForEdit not data is for both edit case
    console.log(dataForEdit);
    const login = getUserInfoAruze()?.login;
    const { fund_lines = [] } = dataForEdit || {};
    const [listFundCenter, setDataListFundCenter] = useState([]);
    const [listCommitment, setListCommitment] = useState([]);
    const [dataSearch, setDataSearch] = useState([]);
    const [isGetSearch, setIsGetSearch] = useState(false);
    const [newRow, setNewRow] = useState({});
    useEffect(() => {
        const payload = { login, limit: 20, page: 1 };
        getDataListFundCenter(payload);
        getDataListCommitment(payload);
    }, []);

    const getDataListFundCenter = async (data) => {
        getListFundCenterApi(data)
            .then((response) => {
                const { data = {} } = response;
                const { result } = data;
                const { RESULT = '', list_fund_center = [], MESSAGE } = result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(list_fund_center);
                    setDataListFundCenter(newData);
                } else {
                    toastFail(
                        MESSAGE
                            ? MESSAGE
                            : t('da_co_loi_xay_ra_khi_lay_danh_sach_don_vi_nhan_ngan_sach')
                    );
                }
            })
            .catch((err) => {
                console.error(
                    err?.data?.MESSAGE
                        ? err?.data?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_lay_danh_sach_don_vi_nhan_ngan_sach')
                );
            });
    };

    const getDataListCommitment = async (data) => {
        getListCommitmentApi(data)
            .then((response) => {
                const { data = {} } = response;
                const { result } = data;
                const { RESULT = '', list_commitment_group = [], MESSAGE } = result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(list_commitment_group);
                    setListCommitment(newData);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_danh_sach_nhom_phi'));
                }
            })
            .catch((err) => {
                toastFail(
                    err?.data?.MESSAGE
                        ? err?.data?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_lay_danh_sach_nhom_phi')
                );
                console.error(err);
            });
    };

    const getDataSearch = async (data) => {
        searchApi(data)
            .then((response) => {
                const { data = {} } = response;
                const { result } = data;
                const { RESULT = '', list_result = [], MESSAGE } = result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(list_result);
                    setDataSearch(newData);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_tim_kiem_du_lieu'));
                }
            })
            .catch((err) => {
                toastFail(
                    err?.data?.MESSAGE
                        ? err?.data?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_tim_kiem_du_lieu')
                );
            })
            .finally(() => {
                setIsGetSearch(true);
            });
    };

    const listConvertDataSearchFund =
        !_.isEmpty(listFundCenter) && isGetSearch ? dataSearch : listFundCenter;
    const listConvertDataSearchCommitment =
        !_.isEmpty(listCommitment) && isGetSearch ? dataSearch : listCommitment;

    const total = useMemo(() => {
        const result =
            dataForEdit?.fund_lines?.length > 0
                ? dataForEdit?.fund_lines
                      .map((item) => {
                          return item?.amount_fund ? item?.amount_fund : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataForEdit]);

    const totalBudget = useMemo(() => {
        const result =
            dataForEdit?.fund_lines?.length > 0 &&
            dataForEdit?.fund_lines
                .filter((item) => item?.excluded === true)
                .map((item) => item?.amount_fund)?.length > 0
                ? dataForEdit?.fund_lines
                      .filter((item) => item?.excluded === true)
                      .map((item) => {
                          return item?.amount_fund ? item?.amount_fund : 0;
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
                ? dataForEdit?.fund_lines
                      .map((item) => {
                          return item?.amount_advance ? item?.amount_advance : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataForEdit]);

    const totalBudgetFund = useMemo(() => {
        const result =
            dataForEdit?.fund_lines?.length > 0 &&
            dataForEdit?.fund_lines.map((item) => item?.amount_related_fund).length > 0
                ? dataForEdit?.fund_lines
                      .map((item) => {
                          return item?.amount_related_fund ? item?.amount_related_fund : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataForEdit]);

    const totalBudgetFundOut = useMemo(() => {
        return total - totalBudgetFund;
    }, [total, totalBudgetFund]);

    const isShowAction = id && !isDisabled;

    const onChangeSearch = (data) => {
        const splitField = data?.fieldName?.split('.');
        const name = splitField[splitField?.length - 1];
        if (!_.isEmpty(data?.inputValue)) {
            handleSearch(data?.inputValue, name);
        }
        if (_.isEmpty(data?.inputValue)) {
            setIsGetSearch(false);
            setDataSearch([]);
        }
    };

    const handleSearch = (keyword, name) => {
        let payload = {
            key_word: keyword,
            limit: 100,
            login,
            type_menu: 'cms',
        };
        if (name === 'commitment_group_id') {
            payload.modelName = 'commitment';
            payload.model = 'commitment.group';
        }
        if (name === 'fund_center_id') {
            payload.modelName = 'fund';
            payload.model = 'fund.center';
        }
        getDataSearch(payload);
    };
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Paper sx={{ width: '100%' }}>
                <TableContainer>
                    <Table aria-label="customized table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {colunms.map((column, index) => {
                                    return (
                                        <TableCell
                                            align="left"
                                            key={`${column}-${index}`}
                                            style={{
                                                minWidth: column.minWidth ? column.minWidth : '',
                                            }}
                                        >
                                            {column.id !== 'isChecked' && (
                                                <Typography style={{ fontSize: 14 }}>
                                                    {t(column.title)}
                                                </Typography>
                                            )}
                                            {column.id === 'isChecked' && (
                                                <Box display="flex">
                                                    <Typography
                                                        style={{ fontSize: 14, marginRight: 5 }}
                                                    >
                                                        {t(column.title)}
                                                    </Typography>
                                                    <Tooltip
                                                        arrow
                                                        title={
                                                            <Box p={1}>
                                                                <Box display="flex" mb={1}>
                                                                    <img src={icons.iconExculed} />
                                                                    <Typography
                                                                        style={{
                                                                            fontSize: 14,
                                                                            fontWeight: 400,
                                                                            marginLeft: 8,
                                                                        }}
                                                                    >
                                                                        {t('trong_ngan_sach')}
                                                                    </Typography>
                                                                </Box>
                                                                <Box display="flex">
                                                                    <img src={icons.iconUnCheck} />
                                                                    <Typography
                                                                        style={{
                                                                            fontSize: 14,
                                                                            fontWeight: 400,
                                                                            marginLeft: 8,
                                                                        }}
                                                                    >
                                                                        {t('ngoai_ngan_sach')}
                                                                    </Typography>
                                                                </Box>
                                                            </Box>
                                                        }
                                                    >
                                                        <img src={icons.buggetTooltip} alt="" />
                                                    </Tooltip>
                                                </Box>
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
                                    const isDisable =
                                        isDisabled || row?.is_fund_related === true ? true : false;
                                    const { commitment_group_id, fund_center_id } = row;
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    {!isDisabled && (
                                                        <SelectFieldSearch
                                                            isNoLabel={true}
                                                            name={`fund_lines.${index}.fund_center_id`}
                                                            error={_.get(
                                                                errors,
                                                                `fund_lines.${index}.fund_center_id`,
                                                                ''
                                                            )}
                                                            control={control}
                                                            label={t('don_vi_nhan_ngan_sach')}
                                                            placeholder={t('don_vi_nhan_ngan_sach')}
                                                            value={fund_center_id}
                                                            dataOption={listConvertDataSearchFund}
                                                            handleChange={(event) =>
                                                                handleSetDataForEdit(
                                                                    'fund_center_id',
                                                                    {
                                                                        item: event,
                                                                        position: index,
                                                                    }
                                                                )
                                                            }
                                                            onChangeSearch={_.debounce(
                                                                onChangeSearch,
                                                                700
                                                            )}
                                                            isDisable={isDisabled}
                                                        />
                                                    )}
                                                    {isDisabled && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {fund_center_id?.label}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="left">
                                                    {!isDisabled && (
                                                        <SelectFieldSearch
                                                            isNoLabel={true}
                                                            name={`fund_lines.${index}.commitment_group_id`}
                                                            error={_.get(
                                                                errors,
                                                                `fund_lines.${index}.commitment_group_id`,
                                                                ''
                                                            )}
                                                            control={control}
                                                            label={t('nhom_phi')}
                                                            placeholder={t('nhom_phi')}
                                                            dataOption={
                                                                listConvertDataSearchCommitment
                                                            }
                                                            handleChange={(event) =>
                                                                handleSetDataForEdit(
                                                                    'commitment_group_id',
                                                                    {
                                                                        item: event,
                                                                        position: index,
                                                                    }
                                                                )
                                                            }
                                                            onChangeSearch={_.debounce(
                                                                onChangeSearch,
                                                                700
                                                            )}
                                                            value={commitment_group_id}
                                                            isDisable={isDisabled}
                                                        />
                                                    )}
                                                    {isDisabled && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {commitment_group_id?.label}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="left">
                                                    {!isDisabled && (
                                                        <NumericInputField
                                                            idError="amount_fund"
                                                            isNoLabel
                                                            requireSignal
                                                            title={t('gia_tri_ngan_sach')}
                                                            control={control}
                                                            readOnly={isDisabled}
                                                            type="number"
                                                            handleOnChange={(event, newValue) =>
                                                                handleSetDataForEdit(
                                                                    'amount_fund',
                                                                    {
                                                                        item: newValue,
                                                                        position: index,
                                                                    }
                                                                )
                                                            }
                                                            name={`fund_lines.${index}.amount_fund`}
                                                            isInteger
                                                            decimalPlaces={0}
                                                            styleInput={styleInput}
                                                            error={_.get(
                                                                errors,
                                                                `fund_lines.${index}.amount_fund`,
                                                                ''
                                                            )}
                                                            defaultValue={row.amount_fund}
                                                        />
                                                    )}
                                                    {isDisabled && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {row?.amount_fund?.format()}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="center">
                                                    {!isDisabled && (
                                                        <NumericInputField
                                                            isNoLabel
                                                            title={t('gia_tri_tam_ung')}
                                                            requireSignal
                                                            control={control}
                                                            type="number"
                                                            readOnly={
                                                                !isBudgetAdvance || isDisabled
                                                            }
                                                            handleOnChange={(event, newValue) =>
                                                                handleSetDataForEdit(
                                                                    'amount_advance',
                                                                    {
                                                                        item: newValue,
                                                                        position: index,
                                                                    }
                                                                )
                                                            }
                                                            name={`fund_lines.${index}.amount_advance`}
                                                            isInteger
                                                            decimalPlaces={0}
                                                            styleInput={styleInput}
                                                            error={_.get(
                                                                errors,
                                                                `fund_lines.${index}.amount_advance`,
                                                                ''
                                                            )}
                                                            idError="amount_advance"
                                                            defaultValue={row.amount_advance}
                                                        />
                                                    )}
                                                    {isDisabled && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {row?.amount_advance?.format()}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="center">
                                                    {!isDisabled && (
                                                        <NumericInputField
                                                            isNoLabel
                                                            control={control}
                                                            type="number"
                                                            readOnly={true}
                                                            name={`fund_lines.${index}.amount_related_fund`}
                                                            isInteger
                                                            decimalPlaces={0}
                                                            styleInput={styleInput}
                                                            defaultValue={row.amount_related_fund}
                                                        />
                                                    )}
                                                    {isDisabled && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {row?.amount_related_fund?.format()}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="center">
                                                    {!isDisabled && (
                                                        <NumericInputField
                                                            isNoLabel
                                                            title={t(
                                                                'gia_tri_tam_ung_cua_ho_so_lien_quan'
                                                            )}
                                                            control={control}
                                                            type="number"
                                                            readOnly={true}
                                                            // name={`fund_lines.${index}.related_amount_advance`}
                                                            name={`fund_lines.${index}.amount_related_advance`}
                                                            isInteger
                                                            decimalPlaces={0}
                                                            styleInput={styleInput}
                                                            defaultValue={
                                                                row.amount_related_advance
                                                            }
                                                        />
                                                    )}
                                                    {isDisabled && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {row?.amount_related_advance?.format()}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="center">
                                                    {!isDisabled && (
                                                        <Checkbox
                                                            disabled={isDisable}
                                                            // checked={row?.excluded ? true : false}
                                                            checked={row?.excluded}
                                                            icon={
                                                                <img src={borderCheckBox} alt="" />
                                                            }
                                                            onChange={({ target: { checked } }) =>
                                                                handleSetDataForEdit('excluded', {
                                                                    item: checked,
                                                                    position: index,
                                                                })
                                                            }
                                                            checkedIcon={
                                                                <img src={iconChecked} alt="" />
                                                            }
                                                        />
                                                    )}
                                                    {isDisabled && row?.excluded && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {t('trong_ngan_sach')}
                                                        </Typography>
                                                    )}
                                                    {isDisabled && !row?.excluded && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {t('ngoai_ngan_sach')}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                {fund_lines.length > 0 &&
                                                isShowAction &&
                                                !row?.is_fund_related ? (
                                                    <TableCell align="center">
                                                        <img
                                                            src={icons.iconCarbonDelete}
                                                            alt=""
                                                            onClick={() =>
                                                                handleSetDataForEdit(
                                                                    'deleteFileds',
                                                                    index
                                                                )
                                                            }
                                                        />
                                                    </TableCell>
                                                ) : (
                                                    <TableCell></TableCell>
                                                )}
                                            </TableRow>
                                        </>
                                    );
                                })}
                            {isShowAction && (
                                <TableRow className={classes.tableRow}>
                                    <TableCell align="left">
                                        <SelectFieldSearch
                                            isNoLabel={true}
                                            name={`fund_center_id`}
                                            control={control}
                                            label={t('don_vi_nhan_ngan_sach')}
                                            placeholder={t('don_vi_nhan_ngan_sach')}
                                            dataOption={listConvertDataSearchFund}
                                            handleChange={(event) => {
                                                const item = { ...newRow, fund_center_id: event };
                                                setNewRow(item);
                                            }}
                                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                                            value={newRow?.fund_center_id}
                                            isDisable={isDisabled}
                                        />
                                    </TableCell>
                                    <TableCell align="left">
                                        <SelectFieldSearch
                                            isNoLabel={true}
                                            name={`commitment_group_id`}
                                            control={control}
                                            label={t('nhom_phi')}
                                            placeholder={t('nhom_phi')}
                                            dataOption={listConvertDataSearchCommitment}
                                            handleChange={(event) => {
                                                const item = {
                                                    ...newRow,
                                                    commitment_group_id: event,
                                                };
                                                setNewRow(item);
                                            }}
                                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                                            value={newRow?.commitment_group_id}
                                            isDisable={isDisabled}
                                        />
                                    </TableCell>
                                    <TableCell align="left">
                                        <NumericInputField
                                            idError="amount_fund"
                                            isNoLabel
                                            requireSignal
                                            title={t('gia_tri_ngan_sach')}
                                            control={control}
                                            readOnly={isDisabled}
                                            type="number"
                                            handleOnChange={(event, newValue) => {
                                                const item = { ...newRow, amount_fund: newValue };
                                                setNewRow(item);
                                            }}
                                            name={`amount_fund`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            defaultValue={newRow?.amount_fund}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <NumericInputField
                                            isNoLabel
                                            title={t('gia_tri_tam_ung')}
                                            requireSignal
                                            control={control}
                                            type="number"
                                            readOnly={!isBudgetAdvance || isDisabled}
                                            handleOnChange={(event, newValue) => {
                                                const item = {
                                                    ...newRow,
                                                    amount_advance: newValue,
                                                };
                                                setNewRow(item);
                                            }}
                                            name={`amount_advance`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            idError="amount_advance"
                                            defaultValue={newRow?.amount_advance}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <NumericInputField
                                            isNoLabel
                                            control={control}
                                            type="number"
                                            readOnly={true}
                                            name={`amount_related_fund`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            defaultValue={newRow?.amount_related_fund}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <NumericInputField
                                            isNoLabel
                                            title={t('gia_tri_tam_ung_cua_ho_so_lien_quan')}
                                            control={control}
                                            type="number"
                                            readOnly={true}
                                            name={`amount_related_advance`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            defaultValue={newRow?.amount_related_advance}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Checkbox
                                            disabled={isDisabled}
                                            checked={newRow?.excluded ? true : false}
                                            icon={<img src={borderCheckBox} alt="" />}
                                            onChange={({ target: { checked } }) => {
                                                const item = { ...newRow, excluded: checked };
                                                setNewRow(item);
                                            }}
                                            checkedIcon={<img src={iconChecked} alt="" />}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {newRow.commitment_group_id &&
                                        newRow.fund_center_id &&
                                        newRow.amount_fund ? (
                                            <ButtonContainer
                                                style={{
                                                    backgroundColor: '#D8D8D8',
                                                    borderRadius: 10,
                                                    width: 61,
                                                }}
                                                title="Thêm"
                                                onClick={() => {
                                                    handleSetDataForEdit('newFileds', newRow);
                                                    setNewRow(defaultNewRow);
                                                }}
                                            />
                                        ) : null}
                                    </TableCell>
                                </TableRow>
                            )}
                            <TableRow
                                style={{
                                    background: '#FCEBD9',
                                    borderTop: '1px solid #FCEBD9',
                                    borderRadius: 10,
                                }}
                            >
                                <TableCell
                                    align="left"
                                    colSpan={2}
                                    style={{ fontWeight: 600, fontSize: 14, color: '#794F20' }}
                                >
                                    {t('tong_gia_tri_trong_ngan_sach')}
                                </TableCell>
                                <TableCell align="left" colSpan={1}>
                                    <div style={styleDiv}>
                                        <div style={styleParse}>{parseMoney(totalBudget)}</div>
                                        <div
                                            style={{
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#794F20',
                                            }}
                                        >
                                            VNĐ
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell colSpan={6}></TableCell>
                            </TableRow>
                            <TableRow style={{ background: '#FFFFFF' }}>
                                <TableCell
                                    align="left"
                                    colSpan={2}
                                    style={{ fontWeight: 600, fontSize: 14, color: '#794F20' }}
                                >
                                    {t('tong_gia_tri_ngoai_ngan_sach')}
                                </TableCell>
                                <TableCell align="left" colSpan={1}>
                                    <div style={styleDiv}>
                                        <div style={styleParse}>{parseMoney(totalBudgetOut)}</div>
                                        <div
                                            style={{
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#794F20',
                                            }}
                                        >
                                            VNĐ
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell colSpan={6}></TableCell>
                            </TableRow>
                            <TableRow style={{ background: '#FCEBD9' }}>
                                <TableCell
                                    align="left"
                                    colSpan={2}
                                    style={{ fontWeight: 600, fontSize: 14, color: '#794F20' }}
                                >
                                    {t('tong_ngan_sach_can_chi')}
                                </TableCell>
                                <TableCell align="left" colSpan={1}>
                                    <div style={styleDiv}>
                                        <div style={styleParseBold}>{parseMoney(total)}</div>
                                        <div
                                            style={{
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#794F20',
                                            }}
                                        >
                                            VNĐ
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell colSpan={6}></TableCell>
                            </TableRow>
                            <TableRow style={{ background: '#FFFFFF' }}>
                                <TableCell
                                    align="left"
                                    colSpan={2}
                                    style={{ fontWeight: 600, fontSize: 14, color: '#794F20' }}
                                >
                                    {t('gia_tri_tam_ung_luy_ke')}
                                </TableCell>
                                <TableCell align="left" colSpan={1}>
                                    <div style={styleDiv}>
                                        <div style={styleParseBold}>{parseMoney(totalAdvance)}</div>
                                        <div
                                            style={{
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#794F20',
                                            }}
                                        >
                                            {' '}
                                            VNĐ
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell colSpan={6}></TableCell>
                            </TableRow>

                            {((dataForEdit &&
                                dataForEdit?.related_fund_id &&
                                dataForEdit?.related_fund_id?.id !== 0) ||
                                dataForEdit?.related_fund_approved) && (
                                <>
                                    <TableRow style={{ background: '#FCEBD9' }}>
                                        <TableCell
                                            align="left"
                                            colSpan={2}
                                            style={{
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#794F20',
                                            }}
                                        >
                                            {t('gia_tri_ngan_sach_da_duyet_luy_ke')}
                                        </TableCell>
                                        <TableCell align="left" colSpan={1}>
                                            <div style={styleDiv}>
                                                {dataForEdit && dataForEdit?.request_type && (
                                                    <div style={styleParseBold}>
                                                        {parseMoney(totalBudgetFund)}
                                                    </div>
                                                )}
                                                <div
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: 14,
                                                        color: '#794F20',
                                                    }}
                                                >
                                                    VNĐ
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell colSpan={6}></TableCell>
                                    </TableRow>
                                    <TableRow style={{ background: '#FFFFFF' }}>
                                        <TableCell
                                            align="left"
                                            colSpan={2}
                                            style={{
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#794F20',
                                            }}
                                        >
                                            {t('tong_ngan_sach_chenh_lech')}
                                        </TableCell>
                                        <TableCell align="left" colSpan={1}>
                                            <div style={styleDiv}>
                                                {dataForEdit && dataForEdit?.request_type && (
                                                    <div style={styleParseBold}>
                                                        {parseMoney(totalBudgetFundOut)}
                                                    </div>
                                                )}
                                                <div
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: 14,
                                                        color: '#794F20',
                                                    }}
                                                >
                                                    VNĐ
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell colSpan={6}></TableCell>
                                    </TableRow>
                                </>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default TableCustomDynamic;

const styleDiv = {
    display: 'flex',
    gap: 4,
    justifyContent: 'flex-start',
};

const styleParse = {
    textAlign: 'right',
    fontWeight: 600,
    fontSize: 14,
    color: '#794F20',
};

const styleParseBold = {
    ...styleParse,
    fontWeight: 600,
    fontSize: 14,
};
const styleInput = {
    textAlign: 'right',
    paddingRight: '16px',
};
