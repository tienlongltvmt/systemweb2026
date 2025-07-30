import React,{useState,useEffect} from 'react';
import useStyles from './styles';

import {Box, Typography,Grid,Button} from '@material-ui/core';
import {colors} from '@constants/colors';
import {icons} from '@assets/index';
import {useSelector} from 'react-redux';
import {ProcessLoading} from '@helpers';
import {
    showIconImpact,showIconUrgency,
} from '@commons/utils';
import { useParams } from 'react-router';
import BreadCumbHelper from '@helpers/BreadCumb';
import * as _ from 'lodash';
import DOMPurify from 'dompurify';

const GeneralInformation =(props)=>{
    const {processWork,statusWork} = props;
    const [listIcons,setListIcons] = useState([]);
    const [extendText,setExtendText] = useState(false);
    const classes = useStyles();
    const dataDetailApprovedInfo = useSelector(state=>state?.work?.dataDetailApprovedInfo);
    const  dataWorkDetailContent = useSelector(state=>state?.work?. dataWorkDetailContent);
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isLoading = useSelector(state=> state?.work?.status?.isLoading);
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    const { id } = useParams();
    const dataDetail = useSelector((state) => state?.work?.dataWorkDetailV2);

    useEffect(()=>{
        if(dataWorkDetailContent?.general_info){
            const {impact_id,urgency_id,} = dataWorkDetailContent?.general_info;
            setListIcons({
                urgency:showIconUrgency(urgency_id),
                impact:showIconImpact(impact_id),
            }); 
        }
    },[dataWorkDetailContent]);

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
            {!isGetWorkDetail && !isLoading &&
        <Box className={classes?.container}>
            <Box style={{display:'flex',width:'100%'}}>
                <img style={{width:20,height:18,marginRight:10}} src={icons[listIcons?.urgency?.icon]}/>
                <img style={{width:20,height:18,marginRight:10}} src={icons[listIcons?.impact?.icon]}/>
                <img style={{width:20,height:18,marginRight:10}} src={icons?.fileIconNew}/>
                {
                    Array.isArray(dataDetail.breadcrumb) && dataDetail.breadcrumb?.length > 0 &&  dataDetail.breadcrumb.map((i,k)=>{
                        return(
                            <BreadCumbHelper id={i.id} name={i.name} length = {dataDetail?.breadcrumb?.length} key={k} k={k} flag={false}/>
                        )
                    })
                }
            </Box>
            <Typography className={classes?.txtRequestName}>
                {dataDetailApprovedInfo?.name_request}
            </Typography>
                {/* fix bug xss */}
            <div 
                className={classes?.txtRequestText}
                dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(dataDetailApprovedInfo?.request_text_html))}
            />
            <div>
                { dataDetailApprovedInfo?.request_text && dataDetailApprovedInfo?.request_text.length>200 &&
                <span className={classes?.txtExtend} 
                    onClick={()=>setExtendText(!extendText)}>
                    {extendText ?  'Rút gọn' : 'Xem thêm'}
                </span>
                }
            </div>
        </Box>
            }
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={isGetWorkDetail||isLoading}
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