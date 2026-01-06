// create by vandao 10/05/2022
import React, { useState } from 'react';
import { Box, RadioGroup, Radio, FormControlLabel, Typography } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';
import * as _ from 'lodash';
import { images } from '@assets/index';
import { getAvatarUrl } from '@constants/shared';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';

const StaffForm = (props) => {
  const classes = useStyles();

  const {
    avatar,
    name,
    main_department,
    job,
    email,
    id,
    handleChooseUser,
    selectUser,
    access,
  } = props;

  const { t } = useTranslation();
  return (
    <Box className={classes.staffInfo}>
      <Box display="flex" style={{ alignItems: 'center' }}>
        <img
          className={classes.imgAvatar}
          src={avatar ? getAvatarUrl(props) : images?.avatarDefault}
        />
        <div className={classes.formInfoStaff}>
          <Box className={classes.txtNameStaff}>{name}</Box>
          <Box style={{ display: 'flex', alignItems: 'center' }}>
            <Box className={classes.txtDepartmentName}>
              {job?.name || ''}
            </Box>
            <>
              {job?.name && (
                  <Box
                      style={{
                        width: '21px',
                        height: '0px',
                        border: '1px solid #E3E3E3',
                        transform: 'rotate(90deg)',
                        margin: '0 12px',
                      }}
                  />
              )}

              <Box className={classes.txtDepartmentName}>
                {email}
              </Box>
            </>
          </Box>
        </div>
      </Box>
      {access && (
        <Button
          className={classes.buttonContainer}
          onClick={() => handleChooseUser(id)}
          variant='outline'
          size='medium'
        >
          <Typography className={classes.title}>
            {selectUser.includes(String(id)) ? t('theo_doi') : t('bo_theo_doi')}
          </Typography>
        </Button>
      )}
    </Box>
  );
};

export default StaffForm;
