import React from 'react';

import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconUploadFileActive from '@assets/icon/iconUploadFileActive.svg';
import useStyles from './styles';
import { Box, Divider, Grid, LinearProgress, TextField, Typography } from '@material-ui/core';
import {icons} from '../../assets/index';
import { convertDatetimeToDateMinutes,showImageFile} from '../../commons/utils';

function KeepFileDetail(props) {
    const {listAttach} =props;
    const classes = useStyles();
    return (
        <React.Fragment>
            <Box style={{ boxShadow: '0px 0px 4px rgba(38, 32, 12, 0.15)',
                height: 230, borderRadius: 4, marginTop: 54 }}>
                <Box style={{ padding: '23px 16px 30px 12px' }}>
                    <Box >
                        <Box style={{
                            float: 'left', fontSize: 14, fontWeight: 500, textTransform: 'uppercase',
                            color: '#333333'
                        }}>
              Tệp tin đính kèm
                        </Box>
                        <Box className={classes.titleBoxRight}>
                            <Box className={classes.groupButtonTitleRight}>
                                <Box>
                                    <img src={iconUploadFileActive} alt='' />
                                </Box>
                                <Box style={{
                                    fontWeight: 400, fontSize: 12, marginLeft: 10,
                                    color: '#007FFF'
                                }}>
                  Thêm tệp
                                </Box>
                            </Box>

                        </Box>
                    </Box>
                    <Grid item container style={{ marginTop: 44 }}>
                        {
                            listAttach && listAttach.map(item=>(
                                <Grid md={6}>
                                    <Box style={{ width: '100%', height: 32, display: 'flex' }}>
                                        <Box>
                                            <img src={icons[showImageFile(item?.file_name)]} alt='' />
                                        </Box>
                                        <Box className={classes.boxRight}>
                                            <Box className={classes.groupFlex}>
                                                <Box className={classes.titleFile}>
                                                    {item?.file_name}
                                                </Box>
                                                <Box>
                                                    <img src={iconDownloadFile} alt='' />
                                                </Box>
                                            </Box>
                                            <Box style={{ marginTop: 4, display: 'flex' }}>
                                                <Grid item container>
                                                    <Grid md={6}>
                                                        <Box className={classes.timeFile}>
                                                            {convertDatetimeToDateMinutes(item?.write_date)}
                                                        </Box>
    
                                                    </Grid>
                                                    <Grid md={6}>
                                                        <Box className={classes.groupFlex}>
                                                            <Box>
                                                                <img src={iconAccount} alt='' />
                                                            </Box>
                                                            <Box className={classes.nameAccount}>
                                                                {item?.user_name}
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Grid>
                            ))
                        }
                    </Grid>
                </Box>
            </Box>
        </React.Fragment>
    );
}
export default KeepFileDetail;