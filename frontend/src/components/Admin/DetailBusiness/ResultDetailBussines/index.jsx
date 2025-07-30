import React from 'react';


import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import iconTickBlue from '@assets/icon/iconTickBlue.svg';
import useStyles from './styles';
import { Box, Button, Grid, LinearProgress, TextField, Typography } from '@material-ui/core';
import {CollapseTaskComponent,ButtonActions,ProcessLoading
} from '@helpers/index';
import {icons} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';

function ResultDetailBussines(props) {
    const {dataDeliverables,handleActionsWork,
        getDataDeliverable,handleDownloadFile} = props;
    const classes = useStyles();
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);

    const handleClick = (item) => {
        getDataDeliverable(item);
        handleActionsWork('updateResult');
    };
    return (
        <CollapseTaskComponent
            title="Kết quả"
            defaultShow={true}
        >
            {!isGetWorkDetail&&
                dataDeliverables && Array.isArray(dataDeliverables)
                &&dataDeliverables.length>0 &&
                dataDeliverables.map(item=>(
                    <Box className={classes?.boxContainerItem}>
                        <Box className={classes?.boxUpon}>
                            <Box className={classes.groupFlex}>
                                <img className={classes?.iconFile}
                                    src={
                                        item?.completed ? 
                                            icons?.checkedCircleNew : 
                                            icons?.checkCircleNew}
                                    alt='' />
                                <Typography className={classes?.txtTitle}>
                                    {item?.name}
                                </Typography>
                                {
                                    item?.require_complete && 
                                            <Box className={classes?.boxRequire}>
                                                <Typography className={classes?.txtRequire}>
                                            Bắt buộc
                                                </Typography>
                                            </Box>
                                }
                            </Box>
                            <ButtonActions
                                style={styles?.buttonActions}
                                iconStyle={styles?.iconActions}
                                titleStyles={styles?.titleActions}
                                title="Cập nhật"
                                iconSvg={icons?.iconEditNew}
                                onClick={()=>handleClick(item) }
                            />
                        </Box>
                        <Typography className={classes?.txtResult}>
                            {item?.result}
                        </Typography>
                        <Box className={classes?.boxWrap}>
                            {
                                item?.list_attachment_url && item?.list_attachment_url.map(file=>(
                                    <Box className={classes?.boxFileAttach}>
                                        <img className={classes?.iconAttach} src={icons?.fileIcon} alt='' />
                                        <Typography className={classes?.txtFileName}
                                            onClick={()=>handleDownloadFile(file?.attachment_id)}>
                                            {file?.file_name}
                                        </Typography>
                                    </Box>
                                ))
                            }
                        </Box>
                    </Box>
                ))
            }
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={isGetWorkDetail}
                />
            </Box>
        </CollapseTaskComponent>

    );
}
export default ResultDetailBussines;

const styles={
    buttonActions:{
        float:'right',
        width:110,height:32,borderRadius:5,
        backgroundColor:colors?.lightWhite,
        display:'flex',justifyContent:'flex-start',
        textAlign:'center',alignItems:'baseline'
    },
    iconActions:{
        width:15,height:15,marginLeft:5,marginRight:6
    },
    titleActions:{
        fontSize:14,fontWeight:'400',
        color:colors?.black ,margin:0,paddingBottom:5  
    }
};