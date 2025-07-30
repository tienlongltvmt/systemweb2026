import React, { memo } from 'react';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import useStyles from './styles';
import * as _ from 'lodash';

const Content = (props) => {
  const classes = useStyles();
  const { control,errors,handleOnChangeText,dataContent} = props;
  
  return (
    <>
      <Box className={classes.boxSecond}>
        <Grid item container className={classes.listInfomation}>
          <Grid md={12} xs={12}>
            <Box className={classes.boxMargin}>
              <TextFieldDefault
                isNoLabel={false}
                title="Ý kiến thẩm định"
                control={control}
                name="name_request"
                error={_.get(errors, 'name_request', '')}
                require
                requireSignal
              />
            </Box>
          </Grid>
          <Grid md={12} xs={12}>
            <Box className={classes.boxMargin}>
              <TinyMCEFieldCustom
                handleOnChange={handleOnChangeText}
                require
                title="Ý kiến"
                control={control}
                defaultValue={dataContent}
                multiline
                rows={3}
                name="request_text"
                error={_.get(errors, 'request_text', '')}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default memo(Content);
