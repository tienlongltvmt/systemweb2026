import React,{useState,useEffect,useRef, useLayoutEffect} from 'react';
import useStyles from './styles';
import BreadCumbHelper from '@helpers/BreadCumb';
import {Box, Typography, Grid, Button, Tooltip} from '@material-ui/core';
import {colors} from '@constants/colors';
import {ButtonActions,ProcessLoading} from '@helpers/index';
import {icons} from '@assets/index';
import { renderButton} from '@commons/utils';
import {getUserInfoAruze} from '@commons/storage';
import {useSelector} from 'react-redux';
import * as _ from 'lodash';
import { useParams } from 'react-router';
import DOMPurify from 'dompurify';

const GeneralInformation =(props)=>{
    const {processWork,handleActionsWork,statusWork} = props;
    const [listActions,setListActions] = useState([]);
    const [extendText,setExtendText] = useState(false);
    
    const classes = useStyles();
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isWorkDetailContent = useSelector(state=> state?.work?.status?.isWorkDetailContent);
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    const isCalling  = useSelector(state=>state?.work?.status?.isCalling);
    const { id } = useParams();
    const dataDetailWork = useSelector(state=>state?.work?.dataWorkDetailContent);
    const dataDetailApprovedInfo = useSelector((state) => state?.work?.dataWorkDetailV2);
  
    useEffect(() => {
        if(processWork){
            const userInfo = getUserInfoAruze();
            const dataTmp = renderButton({...processWork,userLogged:userInfo?.uid});
            setListActions(dataTmp);
        }
    }, [processWork]);

    const concatStringByTags = (string,tags)=>{
        const tagLowCase = tags.toLowerCase()
        switch (tagLowCase) {
            case 'p':
            case 'strong':
            case 'em':
            case 'li':
            case 'ul':
            case 'p':
            case 'pre':
                return `${string}</${tagLowCase}>`
        
            default:
                return string;
        }
    }
    const createMarkup=(string)=> {
        if(string && typeof string === 'string' && string.length>200 && !extendText){
            let stringTmp = string.toString().slice(0,200) + '...'
            var temp = document.createElement("div");
            temp.innerHTML = stringTmp;
            let all = temp.getElementsByTagName("*");
            let tags = [];
            for (var i = 0, max = all.length; i < max; i++) {       
                let tagName = all[i].tagName;
                const indexTags =tags.findIndex(item=>item?.tags==tagName)
                if (indexTags == -1) {
                    tags.unshift({
                    tags:tagName,
                    count:1
                    });
                }else{
                    tags[indexTags].count +=1 
                }
            }
            tags && tags.length>0 && 
            tags.map(item=>{
            if(Math.floor(item?.count%2)!==0){
               return stringTmp= concatStringByTags(stringTmp,item?.tags)
            }
            })
            return {
                __html: stringTmp   
         };
        }
        return {
               __html: string    
        };
     };

    return(
        <React.Fragment>
            {!isGetWorkDetail && !isWorkDetailContent &&
        <Box className={classes?.container}>
            <Box style={{display:'flex',width:'100%'}}>
                <Tooltip title={statusWork?.urgency?.label}>
                    <img style={{width:20,height:18,marginRight:10}} src={icons[statusWork?.urgency?.icon]}/>
                </Tooltip>
                <Tooltip title={statusWork?.impact?.label}>
                <img style={{width:20,height:18,marginRight:10}} src={icons[statusWork?.impact?.icon]}/>
                 </Tooltip>
                <img style={{width:20,height:18,marginRight:10}} src={icons?.fileIconNew}/>
                {
                    Array.isArray(dataDetailApprovedInfo?.breadcrumb) && dataDetailApprovedInfo?.breadcrumb?.length > 0 &&  dataDetailApprovedInfo?.breadcrumb.map((i,k)=>{
                        return(
                            <BreadCumbHelper id={i.id} name={i.name} length = {dataDetailApprovedInfo?.breadcrumb.length} key={k} k={k} flag={false}/>
                        )
                    })
                }
            </Box>
            <Typography className={classes?.txtRequestName}>
                {processWork?.name_request}
            </Typography>
            <div 
                className={classes?.txtRequestText}
                dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(processWork?.request_text_html))}
            />
            <div >
                { processWork?.request_text && processWork?.request_text.length>200 &&
                <span className={classes?.txtExtend} 
                    onClick={()=>setExtendText(!extendText)}>
                    {extendText ?  'Rút gọn' : 'Xem thêm'}
                </span>
                }
            </div>
            
            <Grid item container
                className={classes?.containerGrid}
                style={{display:'flex',flexWrap:'wrap'}}>
                <Grid md={9} xs={9} style={{display:'flex',flexWrap:'wrap'}}>
                    {
                        listActions && listActions.map((item,index)=>
                        {
                            return(
                            <ButtonCustom 
                                titleButton={item?.title}
                                styleButton={{
                                    ...styles?.buttonGray,
                                    backgroundColor:item?.isDisable ? colors?.borderGray : colors?.lightYellow,
                                    marginLeft:0,marginRight:10,
                                    // opacity:isCalling?0.4 :1
                                }}
                                isDisable={item?.isDisable||isCalling}
                                onClick={()=>handleActionsWork(item?.key)}
                            />
                        )})
                    }
                </Grid>
                <ButtonActions
                    style={styles?.buttonActions}
                    iconSvg={icons?.iconDuplicate}
                    title="Lưu bản mẫu"
                    iconStyle={styles?.iconBtn}
                    titleStyles={styles?.titleBtnAct}
                    onClick={()=>handleActionsWork('cloneWork')}
                />
            </Grid>
        </Box>
            }
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                }}>
                <ProcessLoading
                    isLoading={isGetWorkDetail||isWorkDetailContent}
                />
            </Box>
        </React.Fragment>
    );
};
export default GeneralInformation;

const styles = {
    buttonGray:{
        marginLeft:10,marginTop:10,
        height:32, borderRadius:5,
        backgroundColor: colors?.borderGray,
        padding:'0px 15px 0px 15px'
    },
    buttonYellow:{
        marginLeft:10,
        height:32, borderRadius:5,
        backgroundColor: colors?.lightYellow,
        padding:'0px 15px 0px 15px'
    },
    titleButton:{
        fontSize:14,fontWeight:'400',color:colors?.white
    },
    buttonActions:{
        width:134, height:32,
        marginTop:10,borderRadius:5,
        backgroundColor:colors?.lightWhite,
        display:'flex',alignItems: 'center',
    },
    iconBtn:{
        width:10,height:11  
    },
    titleBtnAct:{
        fontSize:14,fontWeight:'400',
        color:colors?.black
    }
};
const ButtonCustom=(props)=>{
    const { titleButton,styleButton,onClick,isDisable} =props;
    
    return (
        <Button
            disabled={isDisable} 
            onClick={onClick}
            style={styleButton}>
            <Box style={styles?.titleButton}>
                {titleButton}
            </Box>
        </Button>
    );
};