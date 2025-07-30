// created by vandao on 20/04/2022;
import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    heading:{
        fontWeight: 'bold',
        color: "rgb(0, 0, 0)",
        fontSize:24,
        lineHeight:'30px',
        padding:'0 16px',
    },
    contentSearch:{
        display:'flex',
        alignContent:'center',
    },
    groupFiled:{
        "& .MuiTypography-root":{
            marginBottom:0
        },
    },
    gridItem:{
        marginRight: 8
    },
    divSearch:{
        display: "flex",
        paddingTop: 8,
    },
    groupFiled:{
        width:'80%'
    }
}));
