import  { makeStyles } from '@material-ui/core/styles';
const flexCenter = {
    display:'flex',
    justifyContent:'center',
    alignItems:'center',
}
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
        color: 'rgba(255, 255, 255, 0.5);',
        textDecoration: 'none',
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
        color: 'rgba(255, 255, 255, 0.5);',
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
        '&::before': {
            height:44,
            width:4,
            content: '""',
            display: 'block',
            background: "#007FFF",
            borderRadius: "0 10px 10px 0",
            zIndex:2,
            position:'absolute',
            top: "50%",
            transform: "translate(-50%, -50%)",
            left: "-2px",
        }
    },
    listItemStyles:{
        width: '90%',
        borderRadius: '4px',
        backgroundColor: 'transparent',
        paddingLeft: '-10px',
        height:54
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
        width: 54,
        height: 54,
        position:"relative",
        zIndex:1,
        ...flexCenter,
    },
    listItemCloseActive:{
        width: 54,
        height: 54,
        position:"relative",
        '&::before': {
            height:44,
            content: '""',
            display: 'block',
            position: 'absolute',
            top: "50%",
            left: "50%",
            transform:" translate(-50%, -50%)",
            width:'80%',
            background: "rgba(242, 245, 247, 0.2)",
            borderRadius: 10,
            zIndex:2,
            background:"#646466"
        }
    },
    divImgActive:{
        position:'relative',
        paddingRight: 24,
        '&::before': {
            height:44,
            width:44,
            content: '""',
            display: 'block',
            position: 'absolute',
            top: "50%",
            left: "50%",
            transform:" translate(-50%, -50%)",
            background: "rgba(242, 245, 247, 0.2)",
            borderRadius: 10,
            zIndex:2,
            background:"#646466"
        }
    },
    imgActive:{
        position:'absolute',
        zIndex:10,
        top: "50%",
        left: "50%",
        transform:" translate(-50%, -50%)",
    },
    imgActiveOpen:{
        marginLeft:"0 !important"
    },
    listItemCloseHelp:{
        width:'100% !important',
        marginLeft: 8,
    },
    divImgActiveHelp:{
        display:'none'
    }
}));