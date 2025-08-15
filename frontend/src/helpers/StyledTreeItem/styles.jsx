import { colors } from '@constants/colors';
import  { makeStyles } from '@material-ui/core/styles';
export default makeStyles((theme)=>({
    root: {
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
        // backgroundColor:'black',
        '& .MuiTreeItem-content':{
            display:'inline !important'
        }
    },
    linkButton:{
        color: `${colors.white} !important`,
        textDecoration: 'none',
        width: '100%',
        height: 44,
        '& :hover': {
            color: `${colors.white} !important`
        },
        '& .MuiTypography-root':{
            fontSize: '14px !important',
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
        color: colors.brandC1,
        textDecoration: 'none',
        display:'flex',
        justifyContent: 'center',
        // borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // marginLeft: '10px',
        paddingTop: 6,
        paddingBottom: 6,
        fontWeight: 500,
        height: 44,
    },
    listItemChild2:{
        height: 44,
        color: colors.brandC1,
        textDecoration: 'none',
        display:'flex',
        justifyContent: 'center',
        // borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // marginLeft: '10px',
        paddingTop: 6,
        paddingBottom: 6,
        paddingLeft:0,
        fontWeight: 500,
    },
    horizontalBorder: {
        position: 'absolute',
        left: '0',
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
        left: '0',
    },
    activeText:{
        '& .MuiTypography-root':{
            color:colors.white,
            fontSize: '14px !important',
        }
    }
}));