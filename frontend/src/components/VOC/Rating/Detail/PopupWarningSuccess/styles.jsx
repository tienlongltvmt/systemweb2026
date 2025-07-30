import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    checkCircleIcon: {
        width:16,height:16
    },
    txtNameStaff: {
        fontSize:14,
        fontWeight:'400',
        lineHeight: "20px",
        color: "#222222"
    },
    checked:{
        "& .MuiTypography-root":{
            fontFamily: 'Roboto',
            fontWeight: 400,
            fontSize: 14,
            lineHeight: "20px",
            color: "#343434"
        }
    },
    boxDialog:{
        display:'flex',
        flexDirection:'column',
        gap:10,
        maxWidth:800,
        minwidth:400,
        padding:8,
    },
    textDialog:{
        fontWeight: 400,
        fontSize: 14,
        lineHeight: "20px",
        color: "#7E7E7E",
    },
    text:{
        fontWeight: 400,
        fontSize: 14,
        lineHeight: "20px",
        color: "#7E7E7E",
        paddingLeft:16,
        position:'relative',
        '&::before': {
            content: '""',
            position: 'absolute',
            zIndex: 10,
            left:"5px",
            width:8,
            height:2,
            background:'#7E7E7E',
            top: "10px",
            transform: "translate(-50%, -50%)",
        }
    },
    list:{
        display:'flex',
        flexDirection:'column',
        gap:4,
        overflow:'auto',
        overflowX:'hidden',
        maxHeight:400,
        width:"100%"
    }
}));