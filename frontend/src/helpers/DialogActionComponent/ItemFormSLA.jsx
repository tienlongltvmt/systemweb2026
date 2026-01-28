import React, {useState} from 'react';
import useStyles from './styles';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import { DatePickerHelper } from '@helpers/';
import * as moment from 'moment';
import { getUserInfoAruze } from '@commons/storage';
import { useTranslation } from 'react-i18next';

const ItemFormSLA = (props) => {
  const { control, errors, setValue, openDialog, deadlineDate , minDatePicker } = props;
  const classes = useStyles();
  const {t} = useTranslation();
  const handleOnChangeText = (fielName, content, contentLengt,editor) => {
    setValue("editor",editor.getContent())
    const textContent = editor.getContent({ format: 'text' }).trim();
    setValue('reason_validate', textContent)
  }

  const changeDate = (date) => {
    setValue("picker_SLA", date)
  }
  const userInfo = getUserInfoAruze() || {};

  const {format_lang = {}} = userInfo;

  const {datetime_format ="DD/MM/YYYY HH:mm"} = format_lang;
  const onFocus = () => {
  const domCaculate =  document.getElementsByClassName('rmdp-wrapper')[0]
    if(domCaculate){
      domCaculate.style.display = 'none'
    }
  }
  const onOpen = () => {
  const domCaculate =  document.getElementsByClassName('rmdp-wrapper')[0]
    if(domCaculate){
      domCaculate.style.display = 'block'
    }
  }
  return (
    <>
        <Grid item container className={classes.reAssignment} spacing={1}>
          <Grid md={6} xs={12} item>
            <Box className={classes.boxMargin}>
               <DatePickerHelper
                    control={control}
                    placeholder={deadlineDate}
                    require
                    title={t('thoi_gian_hoan_thanh_cu')}
                    isNoLabel={false}
                    requireSignal
                    disabled={true}
                    name="date_complete_sla"
                    selectTimeStamp
                  />
            </Box>
          </Grid>
          <Grid md={6} xs={12} item>
            <Box className={classes.boxMargin} onClick={onOpen}>
                <DatePickerHelper
                    control={control}
                    placeholder={t('chon_thoi_gian_dieu_chinh_moi')}
                    require
                    title={t('thoi_gian_dieu_chinh_moi')}
                    isNoLabel={false}
                    requireSignal
                    name='picker_SLA'
                    error={_.get(errors, 'picker_SLA', '')}
                    handleChangeDate={(e) =>changeDate(e)}
                    selectTimeStamp
                    minDate={minDatePicker || new Date()}
                 />
            </Box>
          </Grid>
        </Grid>
      <TinyMCEFieldCustom
        title={t('ly_do_de_xuat_thay_doi')}
        placeholder={t('them_mo_ta')}
        control={control}
        handleOnChange={handleOnChangeText}
        multiline
        rows={3}
        name="reason_validate"
        error={_.get(errors, 'reason_validate', '')}
        require
        requireSignal
        value={!openDialog ? '' : false}
        maxLength={5000}
        isCountLength={true}
        minHeight={200}
        typeShow="dialog"
        onFocus={onFocus}
      />
    </>
  );
};

export default ItemFormSLA;
