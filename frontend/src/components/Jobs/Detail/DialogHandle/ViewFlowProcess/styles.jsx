import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    rootTrees: {
      '& .MuiTreeItem-content': {
        flexDirection: 'row-reverse'
      },
      '& .MuiTreeItem-content .MuiTypography-root': {
        fontWeight: 600
      }
    },
    styleTrees:{
        background: '#F6F6F6',
        padding: '16px 20px',
        borderRadius: '12px',
        marginBottom: '16px',
        width: '729px',
    },
    headerGroup:{
        display:'flex',
        justifyContent:'space-between',
        alignItems:'flex-start',
        width: '100%'
    },
    collapseIcon:{
      width: 10,
      height: 6,
      marginRight: 11,
      transform: 'rotate(180deg)',
    },
    expandIcon:{
      width: 10,
      height: 6,
      marginRight: 11,
      transform: 'rotate(0deg)',
    },
    rootElementTree:{
        display:'flex',
        flexDirection:'column',
        gap:16,
        background: "#FFFFFF",
        borderRadius: "16px",
        position:'relative',
        padding: '4px 20px',
    },
    rootElementChidlrenTree: {
      display:'flex',
      flexDirection:'column',
      gap:16,
      background: "#FFFFFF",
      borderRadius: "16px",
      position:'relative',
      padding: '4px 20px',
      width: '100%',
      marginBottom: '16px'
    },
    rootHeaderTree:{
        display:'flex',
        borderRadius: "8px 0px 0px 0px",
        minHeight: 23,
        padding:"4px 5px",
        justifyContent: "space-between",
        paddingTop: `12px`,
        alignItems:'center'
    },
    content:{
        display:'flex',
        justifyContent:'space-between',
    },
    contentChidren: {
      rootElementTree: {
        marginLeft: 32,
    }
    },
    root: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      "& .MuiCollapse-root":{
          marginTop:0,
      },
      "& .MuiTreeItem-root":{
          marginBottom: "8px",
      },
      "& .MuiTreeItem-label":{
          backgroundColor: 'unset !important',
      },
      "& .Mui-selected":{
          backgroundColor:'unset',
      },
      "& .MuiDialogContent-root":{
          padding:20,
          width: '100%',
          maxHeight: 632,
      }
    },
    avatarStyle:{
      width:44, height:44, borderRadius:'50%',
      marginRight:5
    },
    boxIconValue:{
      display:'flex',
      paddingRight: '8px',
    },
    styleSLA:{
      display:'flex',
      paddingRight: '8px',
      alignItems: 'center',
    },
    iconClock:{
      width: 24, height: 24,cursor:'pointer'
    },
    txtClock:{
      fontSize:14,
      fontWeight:'400',
      color: '#7C8694',
      lineHeight: '150%',
    },
    roundch:{
        background: "#7E7E7E",
        width: "2px",
        borderRadius: "50%",
        height: "2px",
        transform: "translate(-50%, -50%)",
        margin: '8px 8px 0 8px',
    },
    txtClockSLA:{
      fontSize:14,fontWeight:'500',
      color:colors?.rareGray,
      paddingLeft: 5,
    },
    categoryName:{
      fontSize:12,fontWeight:'400',
      color:colors?.rareGray,
    },
    txtUsername:{
      fontSize:14,fontWeight:'600',
      color: '#151515',
    },
    divUser:{
      display:'flex',
      flexDirection:'column',
    },
}));
