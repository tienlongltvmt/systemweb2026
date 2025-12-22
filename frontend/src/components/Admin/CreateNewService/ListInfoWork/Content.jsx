import React, { memo } from 'react';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import useStyles from './styles';
import * as _ from 'lodash';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';

const Content = (props) => {
  const classes = useStyles();
  const { control, errors, handleOnChangeText, getValues, isDisabled, setValue, clearErrors, handleChangeFilterProfile } = props;
  const { t } = useTranslation();
  const dataContentProfile = useSelector((state) => state.work.dataContent);

  const { id } = useParams();

  const handleOnChange = () => {};
  return (
    <>
      <Box className={classes.boxSecond}>
        <Grid item container className={classes.listInfomation}>
          <Grid md={12} xs={12}>
            <Box className={classes.boxMargin}>
              <TextFieldDefault
                isNoLabel={false}
                title={t('tieu_de')}
                placeholder={t('nhap_tieu_de')}
                control={control}
                textDefault={getValues('name_request')}
                name="name_request"
                error={_.get(errors, 'name_request', '')}
                require
                requireSignal
                isCountLength={true}
                maxLength={150}
                handleOnChange={handleOnChangeText}
                disabled={!isDisabled && id}
              />
            </Box>
          </Grid>
          <Grid md={12} xs={12}>
            <Box className={classes.boxMargin}>
              <TextFieldDefault
                isNoLabel={false}
                title='Kết quả cần đạt được'
                placeholder='Nhập kết quả cần đạt được'
                control={control}
                name='expect_work_result'
                error={_.get(errors, 'expect_work_result', '')}
                require
                requireSignal
                disabled={!isDisabled && id}
                isCountLength={true}
                textDefault={getValues().expect_work_result}
                maxLength={100}
              />
            </Box>
          </Grid>
          <Grid md={12} xs={12} >
            <Box className={`request-text-validate ${classes.boxMargin}`}>
              {/* <TinyMCEFieldCustom
                idError="request_text"
                handleOnChange={handleOnChangeText}
                placeholder={t('them_mo_ta')}
                control={control}
                multiline
                rows={3}
                name="request_text_validate"
                error={_.get(errors, 'request_text_validate', '')}
                defaultValue={dataContentProfile}
                disabled={!isDisabled && id}
                maxLength={35000}
                minHeight={300}
              /> */}

              <TinyMCEFieldCustom
                title="Nội dung"
                require
                idError="request_text"
                handleOnChange={handleOnChangeText}
                placeholder={t("them_mo_ta")}
                name="request_text_validate"
                control={control}
                defaultValue={dataContentProfile || getValues('request_text')}
                maxLength={35000}
                minHeight={300}
                isCountLength
                error={_.get(errors, "request_text_validate", "")}
                disabled={!isDisabled && id}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default Content
