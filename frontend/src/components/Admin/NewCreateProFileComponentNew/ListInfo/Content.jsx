import React, { memo, useEffect } from 'react';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import useStyles from './styles';
import * as _ from 'lodash';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';

const Content = (props) => {
  const classes = useStyles();
  const { control,errors,handleOnChangeText,getValues,isDisabled,clearErrors,setValue, data} = props;
  // const dataContentProfile = useSelector((state)=> state.work.dataContent);
  // const dataDetail = useSelector((state => state.scheduleRequest.detailSchedule));
  // const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  // const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};

  const { id } = useParams()


  return (
    <>
      <Box className={classes.boxSecond}>
        <Grid item container className={classes.listInfomation}>
          {/* {
            !id &&  <Grid md={12} xs={12}>
            <Box className={classes.boxMargin}>
              <TextFieldDefault
                isNoLabel={false}
                title="Tiêu đề"
                placeholder="Tiêu đề"
                control={control}
                name="name_request"
                error={_.get(errors, 'name_request', '')}
                require
                requireSignal
                disabled={!!isDisabled && id}
                isCountLength={true}
                textDefault = {getValues().name_request}
                maxLength={100}
                handleOnChange={handleOnChange}
              />
            </Box>
          </Grid>
          }
          */}
          <Grid md={12} xs={12} >
            <Box className={classes.boxMargin}>
              <TinyMCEFieldCustom
                handleOnChange={handleOnChangeText}
                require
                title="Mô tả công việc"
                isNoLabel={id ? true : false}
                idError="request_text"
                placeholder="Mô tả công việc"
                control={control}
                multiline
                rows={3}
                name="request_text"
                error={_.get(errors, 'request_text', '')}
                defaultValue ={data || ""}
                disabled={!!isDisabled && id}
                maxLength = {8000}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default memo(Content);
