import React, { memo, useEffect, useState } from 'react';
import { Box, Checkbox, FormControlLabel, Grid, Typography } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import TableCustomDynamic from './TableCustom';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useParams } from 'react-router';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import { toastFail } from '@commons/utils';
import { getListFundReason } from '@services/apis/work';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertObjectValue } from '@constants/shared';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { useTranslation } from 'react-i18next';

const BudgetInfomation = (props) => {
    const classes = useStyles();
    const {
        errors,
        control,
        onChangeSearch,
        isSearching,
        setValue,
        isDisabled,
        data,
        dataForEdit,
        setDataForEdit,
    } = props;
    const { id } = useParams();
    const { t } = useTranslation();
    const [isBudgetAdvance, setIsBudgetAdvance] = useState(false);
    const [listReason, setListReason] = useState([]);
    const login = getUserInfoAruze()?.login;

    const handleClickBudgetAdvance = (event) => {
        const {
            target: { checked },
        } = event;
        setIsBudgetAdvance(checked);
        setValue('isAdvance', checked);
        handleSetDataForEdit('has_fund_advance', checked);
        if (!checked) {
            handleSetDataForEdit('refreshAdvance');
        }
    };

    useEffect(() => {
        if (data && id) {
            setIsBudgetAdvance(data?.has_fund_advance);
        }
    }, [data]);

    useEffect(() => {
        getListFundReasonBudget();
    }, []);
    const getListFundReasonBudget = () => {
        getListFundReason({
            filter_condition: {},
            limit: 100,
            login,
            page: 1,
        })
            .then((response) => {
                const { DATA = [], RESULT = '', MESSAGE = '' } = response?.data?.result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(DATA);
                    setListReason(newData);
                } else {
                    toastFail(
                        MESSAGE
                            ? MESSAGE
                            : t('da_co_loi_xay_ra_khi_lay_danh_sach_ly_do_trinh_ngan_sach')
                    );
                }
            })
            .catch((e) => {
                toastFail(t('da_co_loi_xay_ra_khi_lay_danh_sach_ly_do_trinh_ngan_sach'));
                console.error('error --->', e);
            });
    };
    const handleOnChange = () => {};

    const handleSetDataForEdit = (key, value) => {
        const currentData = { ...dataForEdit };

        //handle edit for fun tab
        if (key === 'newFileds') {
            const R = currentData?.fund_lines || [];
            R.push(value);
            setDataForEdit({ ...currentData, fund_lines: R });
            setValue(`amount_fund`, '');
            setValue(`amount_advance`, '');
            return;
        }
        if (key === 'deleteFileds') {
            currentData.fund_lines.splice(value, 1);
            setDataForEdit({ ...currentData });
            return;
        }

        if (
            [
                'fund_center_id',
                'commitment_group_id',
                'amount_fund',
                'amount_advance',
                'excluded',
            ].indexOf(key) !== -1
        ) {
            const { position, item } = value;
            currentData.fund_lines[position][key] = item;
            setDataForEdit(currentData);
            return;
        }
        if (key === 'refreshAdvance') {
            currentData.fund_lines =
                currentData?.fund_lines?.length > 0
                    ? currentData?.fund_lines.map((bud, index) => {
                          let amount_advance = '';
                          setValue(`fund_lines.${index}.amount_advance`, '');
                          if (bud?.is_fund_related) {
                              amount_advance = bud?.amount_related_advance;
                          }
                          return { ...bud, amount_advance };
                      })
                    : [];
            setDataForEdit({ ...currentData });
        }
    };
    return (
        <Box className={classes.root}>
            <Box className={classes.rootInfomation}>
                <Box display="flex" justifyContent="space-between">
                    <Typography style={{ fontSize: 14, fontWeight: 500, color: '#343434' }}>
                        BỔ SUNG NGÂN SÁCH
                    </Typography>
                    <FormControlLabel
                        name="isAdvance"
                        style={{ fontSize: 14 }}
                        control={
                            <Checkbox
                                color="primary"
                                control={control}
                                onClick={handleClickBudgetAdvance}
                                checked={isBudgetAdvance}
                                disabled={isDisabled}
                                icon={<img src={borderCheckBox} alt="" />}
                                checkedIcon={<img src={iconChecked} alt="" />}
                            />
                        }
                        label={t('co_tam_ung')}
                    />
                </Box>
                <Grid item container className={classes.listInfomationAdditional}>
                    <Grid md={7} xs={12}>
                        <Box className={classes.boxSelect}>
                            <TextFieldDefault
                                requireSignal
                                isNoLabel={false}
                                title={t('noi_dung_trinh')}
                                placeholder={t('noi_dung_trinh_50_ky_tu_dong_bo_sap')}
                                control={control}
                                handleOnChange={handleOnChange}
                                name="short_name"
                                // name="name_request"
                                error={_.get(errors, 'short_name', '')}
                                // require
                                disabled={isDisabled}
                                isCountLength={true}
                                maxLength={50}
                                textDefault={data?.short_name}
                                idError="short_name"
                            />
                        </Box>
                    </Grid>
                    <Grid md={5} xs={12} className={classes.gridSelect}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldSearch
                                isNoLabel={false}
                                label={t('ly_do_trinh_ngan_sach')}
                                placeholder={t('chon_ly_do_trinh_ngan_sach')}
                                control={control}
                                name="fund_reason_id"
                                handleChange={(event) => {
                                    handleSetDataForEdit('fund_reason_id', event);
                                }}
                                dataOption={listReason}
                                isDisable={isDisabled}
                                error={_.get(errors, 'fund_reason_id', '')}
                                id="fund_reason_id"
                                value={convertObjectValue(data?.fund_reason_id)}
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            <TableCustomDynamic
                control={control}
                handleSetDataForEdit={handleSetDataForEdit}
                isBudgetAdvance={isBudgetAdvance}
                isDisabled={isDisabled}
                onChangeSearch={onChangeSearch}
                isSearching={isSearching}
                errors={errors}
                dataForEdit={dataForEdit}
            />
        </Box>
    );
};

export default memo(BudgetInfomation);

const styleAdvance = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};
