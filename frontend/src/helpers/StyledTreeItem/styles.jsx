import { colors } from '@constants/colors';
import  { makeStyles } from '@material-ui/core/styles';
export default makeStyles((theme)=>({
    root: {
        // color: '#007FFF',
        // '&:hover > $content': {
        //     backgroundColor: '#007FFF',
        // },
        // '&:focus > $content, &$selected > $content': {
        //     backgroundColor: '#007FFF',
        //     color: '#007FFF',
        // },
        // '&:focus > $content $label, &:hover > $content $label, &$selected > $content $label': {
        //     backgroundColor: '#007FFF',
        // },
        '&: focus > &content &label':{
            backgroundColor: '#007FFF',
        },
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
    expanded: {
      
    },
    selected: {},
    label: {
        fontWeight: 'inherit',
        // color: 'inherit',
    },
    baseLine:{
        left: 0,
        width: 1,
        backgroundColor: 'rgba(255,255, 255, 0.4)'
    },
    baseLinePer2 :{
        left: 0,
        width: 1,
        height: 'auto',
        backgroundColor: 'rgba(255,255, 255, 0.4)',
        '&:after' : {
            content: '\'\'',
            position: 'absolute',
            width: '1px',
            height: '50%',
            backgroundColor: '#545355',
            bottom: 0
        }
    },
    labelRoot: {
        display: 'flex',
        // alignItems: 'center',
        // padding: theme.spacing(0.5, 0),
        paddingleft: 14,
    },
    labelIcon: {
        marginRight: theme.spacing(1),
    },
    labelText: {
        fontWeight: 'inherit',
        flexGrow: 1,
    },
    treeStyle:{
        paddingLeft: 14,
        // backgroundColor:'black',
        '& .MuiTreeItem-content':{
            display:'inline !important'
        }
    },
    linkButton:{
        color: '#262626',
        textDecoration: 'none',
        width: '100%',
        '& :hover': {
            color: '#007FFF' 
        },
        "& .MuiTypography-root":{
            fontSize: "14px !important",
        }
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
        color: 'rgba(255, 255, 255, 0.5);',
        textDecoration: 'none',
        display:'flex',
        justifyContent: 'center',
        // borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // marginLeft: '10px',
        paddingTop: 6,
        paddingBottom: 6,
    },
    listItemChild2:{
        color: 'rgba(255, 255, 255, 0.5);',
        textDecoration: 'none',
        display:'flex',
        justifyContent: 'center',
        // borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // marginLeft: '10px',
        paddingTop: 6,
        paddingBottom: 6,
        paddingLeft:0
    },
    horizontalBorder: {
        width: '6%',
        position: 'absolute',
        borderTop: '1px solid rgba(255,255, 255, 0.4)',
        left: '0',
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
    baseLinePer2Help :{
        left: 0,
        width: 1,
        height: 'auto',
        backgroundColor: 'rgba(255,255, 255, 0.4)',
        '&:after' : {
            content: '\'\'',
            position: 'absolute',
            width: '1px',
            height: '60%',
            backgroundColor: '#414042',
            bottom: 0
        }
    },
    baseLinePer1Help :{
        left: 0,
        width: 1,
        height: 'auto',
        backgroundColor: 'rgba(255,255, 255, 0.4)',
        '&:after' : {
            content: '\'\'',
            position: 'absolute',
            width: '1px',
            height: '60%',
            backgroundColor: '#414042',
            top: 0
        }
    },
    horizontalBorderHelp: {
        width: '0',
        position: 'absolute',
        borderTop: '1px solid rgba(255,255, 255, 0.4)',
        left: '0',
        '&::after': {
            content: '\'\'',
            position: 'absolute',
            width: '5px',
            height: '5px',
            background: 'rgba(255,255, 255, 0.4)',
            border: '1px solid rgba(255,255, 255, 0.4)',
            // transform: 'rotate(45deg)',
            borderRadius:'50%',
            right: '-2px',
            top: '-3px'
        }
    },
    horizontalBorderActive: {
        width: '0',
        position: 'absolute',
        borderTop: '1px solid rgba(255,255, 255, 0.4)',
        left: '0',
        '&::after': {
            content: '\'\'',
            position: 'absolute',
            width: '5px',
            height: '5px',
            background: '#FFB300',
            border: '1px solid rgba(255,255, 255, 0.4)',
            // transform: 'rotate(45deg)',
            borderRadius:'50%',
            right: '-2px',
            top: '-3px'
        }
    },
    activeText:{
        "& .MuiTypography-root":{
            color:colors.checkedColor,
            fontSize: "14px !important",
        }
    }
}));