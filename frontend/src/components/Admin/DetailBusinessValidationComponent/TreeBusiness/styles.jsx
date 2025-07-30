import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  content:{
    display:'flex',
    justifyContent:'space-between',
    borderBottom: "1px dashed #E6E8EC",
  },
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    "& .MuiCollapse-root":{
        marginTop:24,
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
  rootTree:{
    '& .MuiTypography-root': {
        fontWeight: 500,
        fontSize: 16,
        lineHeight: '150%',
        color: '#292D32',
        marginLeft:14,
      },
  },
  contentTree:{
      maxWidth:'80%',
      paddingLeft:24,
      display:'flex',
      gap:19,
      padding:'10px 0',
      flexDirection: "column"
  },
  groupItem:{
      display:'flex',
      paddingBottom:'16px'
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
    justifyContent:'flex-end',
    alignItem:'center',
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
    fontSize:"10px !important",
    color:`${colors?.white} !important`,
    fontWeight:'400 !important',
    marginLeft:"0 !important"
},
richText:{
    marginLeft: "16px",
},
groupBox:{
  display:'flex',gap:4,alignItems:'flex-start'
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
}
}));
