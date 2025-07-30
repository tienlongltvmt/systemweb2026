// create by vandao 10/05/2022
import React from 'react';
import { Box } from '@material-ui/core';
import useStyles from './styles';
import * as _ from 'lodash';
import { images } from '@assets/index';
import { getAvatarUrl } from '@constants/shared';
import ButtonBase from '@components/MasterData/ButtonBase';

const StaffForm = (props) => {
    const classes = useStyles();

    const { avatar, name, user_department_id, positionName, id, handleChooseUser, selectUser } = props;

    return (
        <Box className={classes.staffInfo}>
            <Box display="flex">
                <img className={classes.imgAvatar} src={avatar ? getAvatarUrl(props) : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {user_department_id?.name && `${user_department_id?.name}` + `${_.isEmpty(positionName) ? '' : ` - ${positionName}`}`}
                    </Box>
                </div>
            </Box>
            {/* <ButtonBase title={selectUser.includes(String(id)) ? 'Gắn thẻ' : 'Bỏ gắn thẻ'} onClick={() => handleChooseUser(id)} /> */}
        </Box>
    );
};

export default StaffForm;
