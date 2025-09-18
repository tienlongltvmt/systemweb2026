// create by vandao 10/05/2022
import React, { useState } from 'react';
import { Box, RadioGroup, Radio, FormControlLabel, Typography } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';
import * as _ from 'lodash';
import { images } from '@assets/index';
import { getAvatarUrl } from '@constants/shared';
import Checkbox from '@newCommon/Checkbox';

const StaffForm = (props) => {
    const classes = useStyles();

    const { avatar, name, user_department_id, positionName, id, handleChooseUser, selectUser } = props;


    return (
        <Box className={classes.staffInfo} style={selectUser.includes(String(id))
            ? { backgroundColor: '#F2F6FA', borderRadius: 16 }
            : null}>
            <Box display='flex' style={{ alignItems: 'center' }}>
                <img className={classes.imgAvatar} src={avatar ? getAvatarUrl(props) : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                </div>
            </Box>
            <RadioGroup aria-label="gender" name="gender1">
                {/* <FormControlLabel
                    className={classes.checkedCustom}
                    onClick={(val) => handleChooseUser(val.target.value)}
                    checked={selectUser.includes(String(id))}
                    control={
                        <Radio
                            icon={<img className={classes.checkCircleIcon} src={icons?.UnCheckedCircle} />}
                            checkedIcon={
                                <img className={classes.checkCircleIcon}
                                    src={icons?.CheckCircleInvite} />
                            }
                            value={id}
                        />
                    }
                /> */}
                <Checkbox
                    value={id}
                    checked={selectUser.includes(String(id))}
                    onChange={(val) => handleChooseUser(val.target.value)}
                />
            </RadioGroup>
        </Box>
    );
};

export default StaffForm