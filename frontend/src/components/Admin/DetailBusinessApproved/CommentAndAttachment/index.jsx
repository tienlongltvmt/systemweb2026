import React,{useState,useEffect} from 'react';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import useStyles from './styles';
import { Box, Divider, Grid, LinearProgress, TextField, Typography } from '@material-ui/core';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import {
    convertDatetimeToDateMinutes,showImageFile,
    replaceEnter,checkIsImageFile
} from '@commons/utils';
import {icons,images} from '@assets/index';
import {colors} from '@constants/colors';
import {useSelector } from 'react-redux';
import DOMPurify from 'dompurify';

const CommentAndAttachComponent = (props) => {
    const { 
        dataComment
    } = props;
    const classes = useStyles();
    const [valueTab, setValueTab] = useState(0);
    const [dataAttachFile,setDataAttachFile] = useState([]);
    const dataDetailApprovedInfo = useSelector(state=>state?.work?.dataDetailApprovedInfo);

    useEffect(() => {
        if(dataDetailApprovedInfo?.history){
            handleFileAttach();
        }
    }, [dataDetailApprovedInfo]);

    const handleFileAttach =()=>{
        let listFileTmp = [];
        if(dataDetailApprovedInfo?.history&&dataDetailApprovedInfo?.history.length>0){
            dataDetailApprovedInfo?.history.map(item=>{
                if(item?.list_comment_attachment && item?.list_comment_attachment.length>0){
                    listFileTmp=[...listFileTmp,...item?.list_comment_attachment];
                }
            });
        }
        return setDataAttachFile(listFileTmp);
    };

    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };
    return (
        <React.Fragment>
            <Box className={classes?.boxComment}>
                <Box className={classes.tabStyles}>
                    <Tabs
                        value={valueTab}
                        onChange={handleChangeTab}
                        className={classes.TabsStyles}
                    >
                        <Tab label="nội dung trao đổi" className={classes.buttonTabStyles} />
                        <Tab label="tệp đính kèm" className={classes.buttonTabStyles} />
                    </Tabs>
                </Box>
                {
                    valueTab === 1 ?
                        <React.Fragment>
                            {dataAttachFile &&dataAttachFile.length>0 &&
                             dataAttachFile.map(item=>(
                                 <Box className={classes?.boxItemAttach}>
                                     <img
                                         style={
                                             !checkIsImageFile(item?.file_name) ? 
                                                 {width:25,height:25}
                                                 :
                                                 {width:50,height:50}}
                                         src={
                                             !checkIsImageFile(item?.file_name) ? 
                                                 icons[showImageFile(item?.file_name)]
                                                 : 
                                                 `data:image/jpeg;base64,${item?.b64_file}`    
                                         } alt='' />
                                     <Box className={classes.boxRight}>
                                         <Box className={classes.groupFlex}>
                                             <Typography className={classes.titleFile}>
                                                 {item?.file_name}
                                             </Typography>
                                             <a download={item?.file_name}
                                                 href={`data:application/octet-stream;base64,${item?.b64_file}`}>
                                                 <img src={iconDownloadFile} alt='' 
                                                     style={{cursor:'pointer'}}
                                                 />
                                             </a>
                                         </Box>
                                         <Box style={{width:'100%', marginTop: 4, display: 'flex' }}>
                                             <Grid item container>
                                                 <Typography className={classes.timeFile}>
                                                     {convertDatetimeToDateMinutes(item?.write_date)}
                                                 </Typography>
                                                 <Box className={classes.groupFlexValue}>
                                                     <img src={iconAccount} alt='' />
                                                     <Typography className={classes.nameAccount}>
                                                         {item?.user_name}
                                                     </Typography>
                                                 </Box>
                                             </Grid>
                                         </Box>
                                     </Box>
                                 </Box>
                             ))}
                        </React.Fragment>
                        :
                        <React.Fragment>
                            {
                                dataDetailApprovedInfo?.history && dataDetailApprovedInfo?.history.map(item=>(
                                    <Box className={classes?.boxContainerComment}>
                                        {/* fix bug xss */}
                                        <Box className={classes.groupFlex}>
                                            <img className={classes.iconAccount}
                                                src={item?.avatar_url ? `data:image/jpeg;base64,${item?.avatar_url}`
                                                    :
                                                    images?.avatarDefault}/>
                                            <Box style={{ 
                                                paddingLeft:12
                                            }}>
                                                <Box className={classes.groupFlex}>
                                                    <Typography className={classes?.txtUserComment}>
                                                        {item?.write_user}
                                                    </Typography>
                                                    <Typography className={classes?.txtWriteDate}>
                                                        {convertDatetimeToDateMinutes(item?.write_date)}
                                                    </Typography>
                                                </Box>
                                                <Typography className={classes?.txtComment}>
                                                    <div dangerouslySetInnerHTML={{__html: replaceEnter(DOMPurify.sanitize(item?.comment))}}></div>
                                                </Typography>
                                                <Typography className={classes?.txtStatus}>
                                                    {item?.tracking_value && Array.isArray(item?.tracking_value)
                                                            &&item?.tracking_value.length>0 
                                                        &&
                                                        `${item?.tracking_value[0]?.field_desc}: ${item?.tracking_value[0]?.old_val} -> ${item?.tracking_value[0]?.new_val}`
                                                    }
                                                    {item?.action_name && !item?.comment &&
                                                    item?.tracking_value&&item?.tracking_value.length==0 &&
                                                    item?.action_name}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        {
                                            item?.list_comment_attachment && item?.list_comment_attachment.length > 0
                                            &&
                                            <Box className={classes?.boxFileAttach}>
                                                <Box>
                                                    <img src={iconAttachActive} alt='' />
                                                </Box>
                                                <Typography className={classes?.txtFileName}>
                                                    {item?.list_comment_attachment[0]?.file_name}
                                                </Typography>
                                            </Box>
                                        }
                                    </Box>  
                                ))
                            }
                        </React.Fragment>
                }
            </Box>
        </React.Fragment>
    );
};

export default CommentAndAttachComponent;