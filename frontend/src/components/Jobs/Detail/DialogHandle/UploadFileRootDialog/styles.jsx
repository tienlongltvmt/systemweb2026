import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

const text = {
    fontSize:14,
    lineHeight:'20px',
    fontWeight:400,
    fontFamily:'Roboto'
}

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
    heading:{
        fontFamily: 'Roboto',
        fontWeight: 700,
        fontSize: 14,
        lineHeight:"20px",
        color:"#343434",
        textTransform:'uppercase',
        margin:'16px 0 ',
    },
    rootUpload:{
        maxHeight:400,
        overflow:'auto',
        overflowX:'hidden',
        paddingRight: 8,
    }
}));