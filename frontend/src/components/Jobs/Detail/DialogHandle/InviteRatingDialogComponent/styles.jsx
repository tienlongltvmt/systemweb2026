import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

const text = {
    fontSize:14,
    lineHeight:'20px',
    fontWeight:400,
    fontFamily:'Roboto'
}

export default makeStyles((theme) => ({
    rootInvite:{
        display:'flex',
        flexDirection:'column',
        width:"100%",
        "& .MuiFormControlLabel-root":{
            margin:0
        }
    },
    boxMargin:{
        display:'flex',
        maxWidth:'498px',
        alignSelf:'center',
        width:'100%',
        "& .MuiInputBase-root":{
            maxWidth:498,
            height:'37px !important',
        }
    },
    listStaff: {
        margin: "48px 0",
        display:"flex",
        flexDirection:'column',
        gap:12,
    },
    staffInfo: {
        width: "100%",
        height: 60,
        display: "flex",
        alignItems: "center",
        borderRadius: 5,
        justifyContent: "space-between",
    },
    checkCircleIcon: {
        width:36,height:36
    },
    txtNameStaff: {
        fontSize:18,
        fontWeight:'500',
        lineHeight: "20px",
        color: "#292D32"
    },
    disabledText:{
        fontSize:18,
        fontWeight:'500',
        lineHeight: "20px",
        color: "#8D9298"
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        color: "#888888"
    },
    formInfoStaff: {
        paddingLeft: 14,
        display:'flex',
        flexDirection:'column',
        gap:8
    },
    inputField: {
        borderRadius: 20,
        height: 46,
        width: '100%',
        display: 'flex',
        alignContent: 'center',
        paddingLeft: 15
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        margin: 0,
    },
    imgAvatar: {
        width: 64, height: 64, borderRadius: "50%",
        resize:'center'
    },
    listStaffSearch:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',

        fontSize:20,
        lineHeight:'24px',
        marginTop: 48,
    },
    boxUserChoose:{
        display:'flex',
        gap:10,
        padding: "20px 0",
        borderBottom: "1px solid #ECECEC",
    },
    textLeft:{
        ...text,
        color:'#646464',
    },
    textRight:{
        ...text,
        color: "#000000",
    }
}));