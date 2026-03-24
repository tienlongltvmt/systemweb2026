import React from 'react';
import { Box,Typography } from '@material-ui/core';
import useStyles from './styles';
import moment from 'moment';
import { checkTypeFile,handleShowTypeFile } from '@constants/shared';
import * as _ from 'lodash';


const ItemFileError = (props) => {
    const classes = useStyles();

    const { data = [], deleteFileError, userInfo } = props;

    return (
        <div style={{ 
            display:'flex',
            flexWrap:'wrap',
            gap:24,
            }}
        >
            {data.map((item, index) => {
                const type = checkTypeFile(item?.name);
                return (
                    <Box className={classes.rootError}>
                        <Box className={classes.rootFileUploadError}>
                            <Box className={classes.Icon}>
                                <div>
                                    <img
                                        src={handleShowTypeFile(type)}
                                        className={classes.iconFile}
                                    />
                                </div>
                            </Box>
                            <div className={classes.groupName}>
                                <Box className={classes.groupName}>
                                    <Typography className={classes.titleFileNameError}>
                                        {item?.name ? item?.name : ''}
                                    </Typography>
                                    <Box className={classes.groupInfo}>
                                        <Typography className={classes.name}>
                                            {userInfo.name}
                                        </Typography>
                                        <Typography className={classes.time}>
                                            {moment(Date.now()).format('DD/MM/YYYY hh:mm')}
                                        </Typography>
                                    </Box>
                                </Box>
                            </div>
                            <Box className={classes.GroupAction}>
                                <Typography
                                    className={classes.titleDelete}
                                    onClick={() => deleteFileError(item, data)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    Xóa file
                                </Typography>
                            </Box>
                        </Box>
                        <Box className={classes.groupNameErrorText}>
                            <Typography className={classes.textErr}>
                            Dung lượng file vượt quá 100 Mb hoặc không đúng định dạng file
                            </Typography>
                        </Box>
                    </Box>
                );
            })}
        </div>
    );
};

export default ItemFileError;
