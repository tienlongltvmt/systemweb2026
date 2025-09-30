import { colors } from '@constants/colors';
import  { makeStyles } from '@material-ui/core/styles';
const flexCenter = {
    display:'flex',
    justifyContent:'center',
    alignItems:'center',
};
export default makeStyles((theme)=>({
    root: {
        '&: focus > &content &label':{
            backgroundColor: colors.brandC1,
        }
    },
    content: {
        '& .MuiTypography-root MuiTreeItem-label MuiTypography-body1':{
            backgroundColor: 'black'
        }
    },
    group: {
        marginLeft: 0,
        '& $content': {
            paddingLeft: theme.spacing(2),
        },
    },
    expanded: {},
    selected: {},
    label: {
        fontWeight: 'inherit',
        // color: 'inherit',
    },
    labelRoot: {
        display: 'flex',
        alignItems: 'center',
        padding: theme.spacing(0.5, 0),
    },
    labelIcon: {
        marginRight: theme.spacing(1),
    },
    labelText: {
        fontWeight: 'inherit',
        flexGrow: 1,
    },
    treeStyle:{
        // backgroundColor:'black',
        position: 'relative',
        '& .MuiTreeItem-content':{
            display:'inline !important'
        },
        // '& ul:after':{
        //     content: '\'\'',
        //     position: 'absolute',
        //     top: '27%',
        //     left: '35px',
        //     height: '60%',
        //     borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // },
    },
    ButtonHeader:{
        marginLeft: 16,
    },
    ButtonHeaderHelper:{
        marginLeft:4
    },
    linkButton:{
        color: '#262626',
        textDecoration: 'none',
        width: '100%',
    },
    labelInfoStyles:{
        display:'flex',
        width: '24px',
        height: '24px',
        background: 'red',
        borderRadius: '50%',  
        justifyContent:'center',
        alignItems:'center',
        textAlign:'center',
        verticalAlign: 'middle',
        color:'white'
    },
    textMenu:{
        color:'white'
    },
    listItemChild:{
        color: colors.brandC1,
        textDecoration: 'none',
        fontWeight: 500,
        display:'flex',
        justifyContent: 'center',
        // borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // marginLeft: '10px',
    },
    horizontalBorder: {
        width: '6%',
        position: 'absolute',
        borderTop: '1px solid rgba(255,255, 255, 0.4)',
        left: '14px',
        '&::after': {
            content: '\'\'',
            position: 'absolute',
            width: '5px',
            height: '5px',
            background: 'rgba(255,255, 255, 0.4)',
            border: '1px solid rgba(255,255, 255, 0.4)',
            transform: 'rotate(45deg)',
            right: '-6px',
            top: '-3px'
        }
    },
    itemChildText:{
        marginLeft: 25,
    },
    buttonText:{
        textDecoration: 'none',
        display:'flex',
        justifyContent: 'center',
        borderRadius: 5,
    },
    buttonTextLight:{
        color: 'white',
        textDecoration: 'none',
        fontWeight: 500,
        display:'flex',
        justifyContent: 'center',
        position:'relative',
    },
    listItemStyles: {
      width: '90%',
      backgroundColor: 'transparent',
      height: 54,
      borderBottom: '1px dashed transparent',
      borderImage: `repeating-linear-gradient(
        to right,
        ${colors.brandMainC800} 0,
        ${colors.brandMainC800} 8px,
        transparent 8px,
        transparent 16px
      ) 1`,
       paddingRight: 0,
    },
    '&:focus': {
        listItemStyles:{
            width: '90%',
            borderRadius: '4px',
            backgroundColor: 'yellow',
            paddingLeft: '-10px',
        },
    },
    listItemClose:{
        width: 40,
        height: 54,
        position:'relative',
        zIndex:1,
        ...flexCenter,
       paddingLeft: 0,
    },
    listItemCloseActive:{
        width: 40,
        height: 54,
        position:'relative',
    },
    divImgActive:{
        position:'relative',
        paddingRight: 20,
        '&::before': {
          height: 32,
          width: 32,
          content: '""',
          display: 'block',
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: ' translate(-50%, -50%)',
          borderRadius: 100,
          zIndex: 2,
          background: colors.white,
          opacity: 0.6
      },
    },
    imgActive:{
        position:'absolute',
        zIndex:10,
        top: '50%',
        left: '50%',
        transform:' translate(-50%, -50%)'
    },
    imgActiveOpen:{
        marginLeft:'0 !important'
    },
    listItemCloseHelp:{
        width:'100% !important',
        marginLeft: 8,
    },
    divImgActiveHelp:{
        display:'none'
    }
}));