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
        width:400,
        alignItems:'center',
        padding:8,
    },
    textDialog:{
        fontWeight: 400,
        fontSize: 14,
        lineHeight: "20px",
        textAlign:" center",
        color: "#7E7E7E",
    }
}));