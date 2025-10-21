// create by vandao 10/05/2022
import React, { useState } from 'react';
import { Box, RadioGroup, Radio, FormControlLabel, Typography } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';
import * as _ from 'lodash';
import { images } from '@assets/index';
import { getAvatarUrl } from '@constants/shared';
import Checkbox from '@newCommon/Checkbox';
import clx from 'clsx';

const StaffForm = (props) => {
    const classes = useStyles();

    const { avatar, name, user_department, position, id, handleChooseUser, selectUser, active } = props;

    const handleSelectWrapper = () => {
        if (active) {
            handleChooseUser(String(id));
        }
    };

    return (
        <Box
            className={clx(classes.staffInfo, {
                [classes.activeBoxStyle]: selectUser.includes(String(id)),
            })}
            onClick={handleSelectWrapper}
            style={{ cursor: active ? 'pointer' : 'default', gap: '5px' }}
        >
            <Box display='flex' flex={1}>
                <img className={classes.imgAvatar} src={avatar ? getAvatarUrl(props) : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={active ? classes.txtNameStaff : classes.disabledText}>{name}</Box>
                    <Box className={classes.txtDepartmentName} >
                        {`${user_department?.name}`}
                        {
                            position?.name ?
                                <span
                                    style={{ paddingLeft: 8, marginLeft: 8, borderLeft: '1px solid #E3E3E3' }}>
                                    {position?.name}
                                </span>
                                : null
                        }
                    </Box>
                </div>
            </Box>
            {
                active ?
                    <RadioGroup aria-label="gender" name="gender1" >
                        <FormControlLabel
                            className={classes.checkedCustom}
                            onClick={(val) => handleChooseUser(val.target.value)}
                            checked={selectUser.includes(String(id))}
                            control={
                                <Radio
                                    icon={<img className={classes.checkCircleIcon} src={icons?.uncheckedIconRadio} />}
                                    checkedIcon={
                                        <img className={classes.checkCircleIcon}
                                            src={icons?.checkedIconRadio} />
                                    }
                                    value={id}
                                />
                            }
                        />
                    </RadioGroup> :
                    <div style={{width: '40px'}}><Typography className={classes.disabledText}>Đã mời</Typography></div>
            }


        </Box>
    );
};

export default StaffForm