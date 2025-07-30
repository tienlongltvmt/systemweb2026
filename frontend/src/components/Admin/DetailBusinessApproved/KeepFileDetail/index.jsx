import React, { useRef, useState } from 'react';


import iconGroupChat from '@assets/icon/iconGroupChat.svg';
import useStyles from './styles';
import { Box, Typography } from '@material-ui/core';
import CreateGroupChatHelpers from '@helpers/CommonDialog/CreateGroupChat';
import {Grid} from '@material-ui/core';
import {images,icons} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {ProcessLoading} from '@helpers/index';

const KeepFileDetail = (props) => {
    const classes = useStyles();
    const {listFile }=props;
    const isLoading = useSelector(state=> state?.work?.status?.isLoading);
    
    const dataDetailApprovedInfo = useSelector(state=>state?.work?.dataDetailApprovedInfo);
    // eslint-disable-next-line no-undef
    const {innerWidth}= window;
    return (
        <React.Fragment>
            <Typography className={classes.titleBox}>
                        File đính kèm
            </Typography>
            <Box className={classes.listAccount}>
                {!isLoading&&
                    dataDetailApprovedInfo?.list_attachment_url &&
                     dataDetailApprovedInfo?.list_attachment_url.map(item=>(
                         <Box className={classes?.boxContainerItem}>
                             <Box className={classes?.boxAlignRowCenter}>
                                 <img
                                     className={classes.iconFile} 
                                     src={icons?.fileIcon}/>
                                <a  download={item?.file_name}
                                href={`data:application/octet-stream;base64,${item?.b64_file}`}
                                style={{ textDecoration: 'none' }}
                            >
                                 <Typography className={classes?.txtFileName}>
                                     {item?.file_name}
                                 </Typography>
                                 </a>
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
                                             {item?.write_date}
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
                    <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <ProcessLoading
                        isLoading={isLoading}
                    />
                </Box>
            </Box>
        </React.Fragment>
    );
};

export default KeepFileDetail;