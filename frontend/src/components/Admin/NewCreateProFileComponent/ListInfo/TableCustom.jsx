import {
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableBody,
    Checkbox,
    Typography,
    Box,
    Paper,
    Tooltip,
} from '@material-ui/core';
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
    // {
    //   title: 'Đơn vị chịu chi phí',
    //   minWidth: 220,
    // },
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
        title: 'nguon_ngan_sach',
        minWidth: 137,
    },
    {
        title: '',
        minWidth: 69,
    },
];

const defaultNewRow = {
    fund_center_id: null,
    commitment_group_id: null,
    advance_amount: '',
    budget_amount: '',
    related_amount_advance: '',
    related_amount_fund: '',
};

const TableCustomDynamic = (props) => {
    const classes = useStyles();
    const { t } = useTranslation();

    var dataList = [];

    const { id } = useParams();

    const {
        onChangeSearch,
        disabled,
        control,
        isSearching,
        handleChangeFilterProfile,
        dataCreateProfile,
        setValue,
        isBudgetAdvance,
        isDisabled,
        getValues,
        errors,
    } = props;

    const [newRow, setNewRow] = useState({});
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);

    const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
    const listFundConvert = listFundCenter && convertDataList(listFundCenter);
    const listConvertDataSearchFund =
        !_.isEmpty(dataSearch) && statusSearch.iSearchFund
            ? convertDataList(dataSearch)
            : listFundConvert;

    const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
    const listCommitmentConvert = listCommitment && convertDataList(listCommitment);
    const listConvertDataSearchCommitment =
        !_.isEmpty(dataSearch) && statusSearch.isSearchCommitment
            ? convertDataList(dataSearch)
            : listCommitmentConvert;

    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;

    const total = useMemo(() => {
        const result =
            dataCreateProfile?.budget_lines?.length > 0
                ? dataCreateProfile?.budget_lines
                      .map((item) => {
                          return item?.budget_amount ? item?.budget_amount : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataCreateProfile]);

    const totalBudget = useMemo(() => {
        const result =
            dataCreateProfile?.budget_lines.length > 0 &&
            dataCreateProfile?.budget_lines
                .filter((item) => item?.isChecked === true)
                .map((item) => item?.budget_amount).length > 0
                ? dataCreateProfile?.budget_lines
                      .filter((item) => item?.isChecked === true)
                      .map((item) => {
                          return item?.budget_amount ? item?.budget_amount : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataCreateProfile]);
    const totalBudgetOut = useMemo(() => {
        return total - totalBudget;
    }, [total, totalBudget]);

    const totalAdvance = useMemo(() => {
        const result =
            dataCreateProfile && dataCreateProfile?.budget_lines?.length > 0
                ? dataCreateProfile?.budget_lines
                      .map((item) => {
                          return item?.advance_amount ? item?.advance_amount : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataCreateProfile]);

    const totalBudgetFund = useMemo(() => {
        const result =
            dataCreateProfile?.budget_lines.length > 0 &&
            dataCreateProfile?.budget_lines.map((item) => item?.related_amount_fund).length > 0
                ? dataCreateProfile?.budget_lines
                      .map((item) => {
                          return item?.related_amount_fund ? item?.related_amount_fund : 0;
                      })
                      .reduce((p, c) => p + c)
                : 0;
        return result;
    }, [dataCreateProfile]);

    const totalBudgetFundOut = useMemo(() => {
        return total - totalBudgetFund;
    }, [total, totalBudgetFund]);

    const isShowAction = !id || (id && isDisabled);

    useEffect(() => {
        if (!isBudgetAdvance) {
            setNewRow((old) => {
                return {
                    ...old,
                    advance_amount: '',
                };
            });
        }
    }, [isBudgetAdvance]);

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
                            {Array.isArray(dataCreateProfile.budget_lines) &&
                                dataCreateProfile.budget_lines?.length > 0 &&
                                dataCreateProfile.budget_lines.map((row, index) => {
                                    const isDisable =
                                        (!isDisabled && id) ||
                                        (!id && row?.is_fund_related === true)
                                            ? true
                                            : false;
                                    const { commitment_group_id, fund_center_id } = row;
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    <SelectFieldSearch
                                                        isNoLabel={true}
                                                        name={`budget_lines.${index}.fund_center_id`}
                                                        error={_.get(
                                                            errors,
                                                            `budget_lines.${index}.fund_center_id`,
                                                            ''
                                                        )}
                                                        control={control}
                                                        label={t('don_vi_nhan_ngan_sach')}
                                                        placeholder={t('don_vi_nhan_ngan_sach')}
                                                        value={fund_center_id}
                                                        dataOption={listConvertDataSearchFund}
                                                        handleChange={(event) =>
                                                            handleChangeFilterProfile(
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
                                                </TableCell>
                                                <TableCell align="left">
                                                    <SelectFieldSearch
                                                        isNoLabel={true}
                                                        name={`budget_lines.${index}.commitment_group_id`}
                                                        error={_.get(
                                                            errors,
                                                            `budget_lines.${index}.commitment_group_id`,
                                                            ''
                                                        )}
                                                        control={control}
                                                        label={t('nhom_phi')}
                                                        placeholder={t('nhom_phi')}
                                                        dataOption={listConvertDataSearchCommitment}
                                                        handleChange={(event) =>
                                                            handleChangeFilterProfile(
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
                                                </TableCell>
                                                <TableCell align="right">
                                                    <NumericInputField
                                                        idError="budget_amount"
                                                        isNoLabel
                                                        requireSignal
                                                        title={t('gia_tri_ngan_sach')}
                                                        control={control}
                                                        readOnly={!isDisabled && id}
                                                        type="number"
                                                        handleOnChange={(event, newValue) =>
                                                            handleChangeFilterProfile(
                                                                'budget_amount',
                                                                {
                                                                    item: newValue,
                                                                    position: index,
                                                                }
                                                            )
                                                        }
                                                        name={`budget_lines.${index}.budget_amount`}
                                                        isInteger
                                                        decimalPlaces={0}
                                                        styleInput={styleInput}
                                                        error={_.get(
                                                            errors,
                                                            `budget_lines.${index}.budget_amount`,
                                                            ''
                                                        )}
                                                        defaultValue={row?.budget_amount}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <NumericInputField
                                                        isNoLabel
                                                        title={t('gia_tri_tam_ung')}
                                                        requireSignal
                                                        control={control}
                                                        type="number"
                                                        readOnly={
                                                            !isBudgetAdvance || (!isDisabled && id)
                                                        }
                                                        handleOnChange={(event, newValue) =>
                                                            handleChangeFilterProfile(
                                                                'advance_amount',
                                                                {
                                                                    item: newValue,
                                                                    position: index,
                                                                }
                                                            )
                                                        }
                                                        name={`budget_lines.${index}.advance_amount`}
                                                        isInteger
                                                        decimalPlaces={0}
                                                        styleInput={styleInput}
                                                        error={_.get(
                                                            errors,
                                                            `budget_lines.${index}.advance_amount`,
                                                            ''
                                                        )}
                                                        idError="advance_amount"
                                                        defaultValue={row?.advance_amount}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <NumericInputField
                                                        isNoLabel
                                                        control={control}
                                                        type="number"
                                                        readOnly={true}
                                                        name={`budget_lines.${index}.related_amount_fund`}
                                                        isInteger
                                                        decimalPlaces={0}
                                                        styleInput={styleInput}
                                                        defaultValue={row?.related_amount_fund}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <NumericInputField
                                                        isNoLabel
                                                        title={t(
                                                            'gia_tri_tam_ung_cua_ho_so_lien_quan'
                                                        )}
                                                        control={control}
                                                        type="number"
                                                        readOnly={true}
                                                        name={`budget_lines.${index}.related_amount_advance`}
                                                        isInteger
                                                        decimalPlaces={0}
                                                        styleInput={styleInput}
                                                        defaultValue={row?.related_amount_advance}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    {!isDisabled && (
                                                        <Checkbox
                                                            disabled={isDisable}
                                                            checked={row?.isChecked ? true : false}
                                                            icon={
                                                                <img src={borderCheckBox} alt="" />
                                                            }
                                                            onChange={(event) =>
                                                                handleChangeFilterProfile(
                                                                    'checked',
                                                                    {
                                                                        item: event,
                                                                        position: index,
                                                                    }
                                                                )
                                                            }
                                                            checkedIcon={
                                                                <img src={iconChecked} alt="" />
                                                            }
                                                        />
                                                    )}
                                                    {isDisabled && row?.isChecked && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {t('trong_ngan_sach')}
                                                        </Typography>
                                                    )}
                                                    {isDisabled && !row?.isChecked && (
                                                        <Typography style={{ fontSize: 14 }}>
                                                            {t('ngoai_ngan_sach')}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                {dataCreateProfile.budget_lines.length > 0 &&
                                                isShowAction &&
                                                !row?.is_fund_related ? (
                                                    <TableCell align="center">
                                                        <img
                                                            src={icons.iconCarbonDelete}
                                                            alt=""
                                                            onClick={() =>
                                                                handleChangeFilterProfile(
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
                                            idError="budget_amount"
                                            isNoLabel
                                            requireSignal
                                            title={t('gia_tri_ngan_sach')}
                                            control={control}
                                            readOnly={isDisabled}
                                            type="number"
                                            handleOnChange={(event, newValue) => {
                                                const item = { ...newRow, budget_amount: newValue };
                                                setNewRow(item);
                                            }}
                                            name={`budget_amount`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            defaultValue={newRow?.budget_amount}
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
                                                    advance_amount: newValue,
                                                };
                                                setNewRow(item);
                                            }}
                                            name={`advance_amount`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            idError="advance_amount"
                                            defaultValue={newRow?.advance_amount}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <NumericInputField
                                            isNoLabel
                                            control={control}
                                            type="number"
                                            readOnly={true}
                                            name={`related_amount_fund`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            defaultValue={newRow?.related_amount_fund}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <NumericInputField
                                            isNoLabel
                                            title={t('gia_tri_tam_ung_cua_ho_so_lien_quan')}
                                            control={control}
                                            type="number"
                                            readOnly={true}
                                            name={`related_amount_advance`}
                                            isInteger
                                            decimalPlaces={0}
                                            styleInput={styleInput}
                                            defaultValue={newRow?.related_amount_advance}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Checkbox
                                            disabled={isDisabled}
                                            checked={newRow?.isChecked ? true : false}
                                            icon={<img src={borderCheckBox} alt="" />}
                                            onChange={({ target: { checked } }) => {
                                                const item = { ...newRow, isChecked: checked };
                                                setNewRow(item);
                                            }}
                                            checkedIcon={<img src={iconChecked} alt="" />}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {newRow.commitment_group_id &&
                                        newRow.fund_center_id &&
                                        newRow.budget_amount ? (
                                            <ButtonContainer
                                                style={{
                                                    backgroundColor: '#D8D8D8',
                                                    borderRadius: 10,
                                                    width: 61,
                                                }}
                                                title={t('them')}
                                                onClick={() => {
                                                    handleChangeFilterProfile('newFileds', newRow);
                                                    setNewRow(defaultNewRow);
                                                }}
                                            />
                                        ) : null}
                                    </TableCell>
                                </TableRow>
                            )}
                            <TableRow style={{ background: '#FCEBD9' }}>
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
                            {dataCreateProfile && dataCreateProfile?.related_fund_id && (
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
                                                <div style={styleParseBold}>
                                                    {parseMoney(totalBudgetFund)}
                                                </div>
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
                                                <div style={styleParseBold}>
                                                    {parseMoney(totalBudgetFundOut)}
                                                </div>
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
