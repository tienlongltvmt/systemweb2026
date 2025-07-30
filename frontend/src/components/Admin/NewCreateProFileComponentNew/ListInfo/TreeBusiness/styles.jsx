import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';
import { icons } from '@assets';

export default makeStyles((theme) => ({
  rootTrees:{
    paddingLeft:12,
  },
  headerGroup:{
    display:'flex',
    justifyContent:'space-between',
    alignItems:'center',
  },
  rootElementTree:{
    display:'flex',
    flexDirection:'column',
    gap:16,
    border: "1px solid #E7E7E7",
    background: "#FFFFFF",
    borderRadius: "8px",
    position:'relative',
  },
  rootHeaderTree:{
    display:'flex',
    background: "#EDF3FF",
    borderRadius: "8px 0px 0px 0px",
    minHeight: 23,
    padding:"4px 5px",
    justifyContent: "space-between",
    paddingLeft:24,
    alignItems:'center'
  },
  content:{
    display:'flex',
    justifyContent:'space-between',
  },
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    "& .MuiCollapse-root":{
        marginTop:0,
    },
    "& .MuiTreeItem-root":{
      marginBottom: "16px"
    },
    "& .MuiTreeItem-label":{
      fontWeight:"bold",
    },
    "& .Mui-selected":{
      backgroundColor:'unset',
    }
  },
  subTitle:{
    fontWeight: 500,
    fontSize: 18,
    lineHeight: '24px',
    color: '#292D32',
  },
  subText:{
    display: '-webkit-box',
    boxOrient: 'vertical',
    lineClamp: 1,
    wordBreak: 'break-word',
    overflow: 'hidden',
  },
  contentTree:{
      maxWidth:'100%',
      width: "100%",
      padding: "9px 0px 10px 24px",
      display:'flex',
      gap:12,
      flexDirection: "column"
  },
  groupItem:{
      display:'flex',
  },
  boxStage:{
    fontSize: "14px",
    lineHeight: "21px",
    display:'flex',
    justifyContent:'center',
    alignItems:'center',

    padding:'4px 13px',
    borderRadius:'20px',
    background: "rgba(255, 194, 14, 0.16)",
    color:'#EEB52F',
  },
  departmentName:{
    color: "#4F4F4F",
  }, 
  subText:{
    fontWeight: 500,
    fontSize: 14,
    lineHeight: '21px',
    color: "#4F4F4F"
  },
  oneMore:{
    paddingLeft:4,
    fontSize: 14,
    lineHeight: '21px',
    color: "#4C8AFF",
    cursor:'pointer'
  },
  boxStatus:{
    justifyContent:'flex-start',
    alignItems:'center',
    display:"flex",
    width: "125px",
  },
  boxStatusWork:{
    height:20,
    paddingLeft:7,paddingRight:7,
    backgroundColor:colors?.lightGreen,
    borderRadius:5,
    justifyContent: 'center',
    display:'flex',alignItems: 'center',
  },
  titleStatus:{
    fontSize:"10px !important",
    color:`${colors?.white} !important`,
    fontWeight:'400 !important',
    marginLeft:"0 !important"
},
groupBox:{
  display:'flex',gap:4,alignItems:'center'
},
uploadFileImage: {
  height: 24,
  width: 24,
},
textFile: {
  color: 'rgb(74, 144, 226) !important',
  textDecoration: 'underline',
  cursor: 'pointer',
},
listFileModal: {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  width: '100%',
},
textFileModal: {
  color: '#4A90E2',
},
iconFile: {
  width: 20,
  height: 20,
},
list: {
  display: 'flex ',
  justifyContent: 'space-between',
  width: '100%',
},
groupList:{
  display:'flex',
  alignItems:'center',
  gap:4
},
avatarStyle:{
  width:20, height:20, borderRadius:'50%',
  marginRight:5
},
boxUser:{
  display:'flex',
  alignItems:'center',
},
boxRightAction:{
  display:'flex',
  width:'100%'
},
iconFolder:{
  width:15,height:14,
},
titleButton:{
  fontSize: 14,
  fontWeight: '400',
  color:colors?.black,
  paddingRight:10
},
description:{
  marginTop: 4,
},
titleLeft:{
  padding:0,
  paddingLeft: 5,
  color: colors?.rareGray,
  fontWeight: 400,
  fontSize: 14,textAlign:'center'
},
boxProcessSecond:{
  width:'100%',
  backgroundColor: '#FFFFFF',
  display:'flex',
  flexDirection:'column',
  paddingTop: 15,
  paddingBottom: 15,
  marginTop:-20,
},
boxStatus:{
  justifyContent:'flex-end',
  alignItems:'center',
  display:"flex",
  maxWidth: "96px",

},
boxStatusWork:{
  height:20,
  paddingLeft:7,paddingRight:7,
  backgroundColor:colors?.lightGreen,
  borderRadius:5,
  justifyContent: 'center',
  display:'flex',alignItems: 'center',
},
titleStatus:{
  fontSize:10,color:colors?.white,
  fontWeight:'400',
},
container: {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflowX: 'auto',
},
boxProcess:{
  backgroundColor:colors?.white,
  border: `1px solid ${colors?.borderGray}`,
  borderRadius: 5,
  display: 'flex',
  alignItems: 'center',
  marginBottom: 10,
  padding:'15px 20px 15px 20px',
  flexWrap: 'wrap',
  flexGrow: 1,
  width: '100%'
},
boxRightProcess: {
  width: '100%',
  display: 'flex',
  flexWrap: 'wrap',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingLeft: 30,
  alignContents: 'flex-end'
},
iconsTree: {
  width:15,height:15
},
txtTree:{
  paddingLeft:4,
  fontSize:14,fontWeight:'700'
},
boxTree:{
  width:58,height:27,
  borderRadius:5,display:'flex',
  alignItems:'center',justifyContent:'center',
  backgroundColor:colors?.lightWhite,
  paddingLeft:10, paddingRight:10
},
boxSpaceRow:{
  display:'flex', justifyContent:'space-between'
},
boxColumn:{
  display:'flex',flexDirection:'column'
},
boxAlignCenRow:{
  width:'100%' , display:'flex'
  ,alignItems:'center'
},
boxIconValue:{
  display:'flex',alignItems:'center',
},
boxIconFirst:{
  display:'flex',alignItems:'center',
},
subTitle:{
  fontWeight:'400',
  fontSize: 16,
  color: colors?.black,
  paddingBottom:5,
  textOverflow:'ellipsis',
  overflow: 'hidden',
  whiteSpace:'nowrap',
  width:'90%',
  cursor:'pointer'
},
subTitleTooltips:{
  fontWeight:'400',
  fontSize: 16,
  color: colors?.black,
  paddingBottom:5,
},
tooltipsTitle:{
  fontWeight:'400',
  fontSize: 14,
  color: colors?.black,
},
iconTooltips:{
  width:15,height:15,marginRight:8
},
boxTooltips:{
  display:'flex', flexDirection:'column',
  justifyContent:'center',padding:'10px 15px 10px 15px'
},
boxPhone:{
  display:'flex',alignItems: 'center',
  marginBottom:6
},
boxLoading:{
  width:'100%',display:'flex',
  alignItems:'center',justifyContent:'center',
  paddingTop:20
},
iconClock:{
  width: 14, height: 14,cursor:'pointer'
},
avatarStyle:{
  width:20, height:20, borderRadius:'50%',
  marginRight:5
},
txtClock:{
  paddingLeft:4,
  fontSize:14,fontWeight:'400',
  color:colors?.rareGray
},
txtUsername:{
  fontSize:14,fontWeight:'400',
},
iconArrow:{
  width:9, height:14,
  marginLeft:10,marginRight:10
},
iconNodata:{
  alignSelf:'center',
  width:84,height:75,marginTop:20 
},
flexCol:{
  display:'flex',justifyContent:'center',
  alignItems:'center' 
},
boxIcon:{
  display:'flex',
  justifyContent: 'center',
  alignItems: 'baseline',
},
rootButton:{
  marginBottom: "24px",
  display:'flex',
  gap:8,
  "& .MuiButton-root":{
      width:"162px !important",
      height:"36px !important",
      padding:" 8px 10px"
  }
},
ButtonHighLevel:{
  display:'flex',
  justifyContent:'center',
  alignItems:'center',
  height:36,
  width:112,
  border:'1px solid #4C8BFF',
  color:'#4C8BFF'
},
labelTree:{
  padding:0,
  margin:0,
},
statusWork:{
  position:'absolute',
  right:0,
  bottom:0,
  minWidth: 104,
  fontSize: "10px",
  lineHeight: "12px",
  padding:'5px 20px',
  borderRadius: "8px 0px",
  color:'#fff',
  display:'flex',
  alginItems:'center',
  justifyContent:'center',
},
headingNameRequest:{
  borderRadius: "20px",
  display: 'flex',
  alignItems: 'center',
  justifyContent:'center',
  padding:'4px 8px',
  height:25,
  minWidth:149,
  fontSize: "14px",
  lineHeight: "16px",
  background: "rgba(160, 160, 160, 0.16)",
  color: "#292D32",
  fontWeight:'bold',
  cursor:'pointer'
},
opinionUser:{
  position:'relative',
  fontWeight: "bold",
  '&::before': {
    top: "50%",
    left: "-10px",
    color: "#000",
    background: "#000",
    content: '""',
    display: "block",
    position: "absolute",
    width: "4px",
    borderRadius: "50%",
    height: "4px",
    transform: "translate(-50%, -50%)",
  }
  },
  titleRootTree:{
    fontSize:'14px',
    lineHeight:'16px',
    fontWeight:'bold',
    color:'#000000',
    marginBottom:24,
  },
  divUser:{
    display:'flex',
    alignItems:'center',
    gap:4
  },
  iconStatus: {
    WebkitMaskImage: `url(${icons.iconCircleAlert})`,
    width:20,
    height: 20,
    WebkitMaskSize:'contain'
  }
}));
