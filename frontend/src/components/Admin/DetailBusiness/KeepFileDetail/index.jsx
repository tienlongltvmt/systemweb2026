import React, { useRef, useState } from 'react';


import useStyles from './styles';
import { Box, Typography } from '@material-ui/core';
import {Grid} from '@material-ui/core';
import {images,icons} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {ProcessLoading} from '@helpers/index';
import {convertDateTimeByTimezone} from '@commons/utils';

const KeepFileDetail = (props) => {
    const classes = useStyles();
    const {listFile,handleDownloadFile }=props;
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    // eslint-disable-next-line no-undef
    const {innerWidth}= window;
    return (
        <React.Fragment>
            <Typography className={classes.titleBox}>
                        File đính kèm
            </Typography>
            <Box className={classes.listAccount}>
                {!isGetWorkDetail&&
                    listFile && listFile.map(item=>(
                    <Box className={classes?.boxContainerItem}>
                        <Box className={classes?.boxAlignRowCenter}>
                            <img
                                className={classes.iconFile} 
                                src={icons?.fileIcon}/>
                            <Typography className={classes?.txtFileName}
                                onClick={()=>handleDownloadFile(item?.attachment_id)}>
                                {item?.file_name}
                            </Typography>
                        </Box>
                        <Grid item container>
                            <Box 
                                style={{
                                    display:'flex',alignItems:'center',paddingLeft:20,
                                    flexDirection:innerWidth<1200 ? 'column' :'row'
                                }}>
                                <Box className={classes?.boxAlignRowCenter}>
                                    <div className={classes?.dotGray}/>
                                    <Typography className={classes?.txtValue}>
                                        {convertDateTimeByTimezone(item?.write_date)}
                                    </Typography>
                                </Box>
                                <Box className={classes?.boxAlignRowCenter}>
                                    <div style={{ marginLeft:innerWidth<1200 ? 0 :10,}}
                                        className={classes?.divRight}/>
                                    <Typography className={classes?.txtValue}>
                                        {item?.user_name}
                                    </Typography>
                                </Box>
                            </Box>
                        </Grid>
                    </Box>
                ))
                }
                {
                    !isGetWorkDetail && listFile && listFile.length==0 &&
                <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <Typography style={{
                        fontSize:12,fontWeight:'500',
                        color:colors?.skyGray
                    }}>Không có tệp đính kèm</Typography>
                </Box>
                }
                <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <ProcessLoading
                        isLoading={isGetWorkDetail}
                    />
                </Box>
            </Box>
        </React.Fragment>
    );
};

export default KeepFileDetail;